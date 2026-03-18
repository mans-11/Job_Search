import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  JwtPayload,
  Secret,
  SignOptions,
  decode,
  sign,
  verify,
} from 'jsonwebtoken';
import { Types } from 'mongoose';
import { HUserDocument } from 'src/DB/models/user.model';
import { TokenRepository } from 'src/DB/repository/token-repository';
import { UserRepository } from 'src/DB/repository/user.repository';
import { v4 as uuid } from 'uuid';
import { RoleEnum } from '../../enums/user.enum';
import { SignatureLevelEnum, TokenTypeEnum } from './jwt.enum';

interface AppJwtPayload extends JwtPayload {
  _id: string;
  role: RoleEnum;
  jti: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtServiceCustom {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: TokenRepository,
  ) { }

  async generateToken({
    payload,
    secret,
    options,
  }: {
    payload: object;
    secret: Secret;
    options: SignOptions;
  }): Promise<string> {
    return sign(payload, secret, options);
  }

  async verifyToken({
    token,
    secret,
  }: {
    token: string;
    secret: Secret;
  }): Promise<AppJwtPayload> {
    try {
      return verify(token, secret) as AppJwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async getSignatureLevel(role: RoleEnum = RoleEnum.USER) {
    let signatureLevel: SignatureLevelEnum = SignatureLevelEnum.USER;

    switch (role) {
      case RoleEnum.ADMIN:
        signatureLevel = SignatureLevelEnum.ADMIN;
        break;

      case RoleEnum.USER:
      default:
        signatureLevel = SignatureLevelEnum.USER;
        break;
    }

    return signatureLevel;
  }

  async getSignature(
    signatureLevel: SignatureLevelEnum = SignatureLevelEnum.USER,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const signatures = {
      access_token: '',
      refresh_token: '',
    };

    switch (signatureLevel) {
      case SignatureLevelEnum.ADMIN:
        signatures.access_token = process.env
          .ACCESS_ADMIN_TOKEN_SECRET as string;
        signatures.refresh_token = process.env
          .REFRESH_ADMIN_TOKEN_SECRET as string;
        break;

      case SignatureLevelEnum.USER:
      default:
        signatures.access_token = process.env
          .ACCESS_USER_TOKEN_SECRET as string;
        signatures.refresh_token = process.env
          .REFRESH_USER_TOKEN_SECRET as string;
        break;
    }

    return signatures;
  }

  async createLoginCredentials(user: HUserDocument) {
    const signatureLevel = await this.getSignatureLevel(user.role);
    const signatures = await this.getSignature(signatureLevel);
    const jwtid = uuid();

    const payload = {
      _id: user._id,
      role: user.role,
    };

    const access_token = await this.generateToken({
      payload,
      secret: signatures.access_token,
      options: {
        expiresIn: Number(process.env.ACCESS_EXPIRES_IN),
        jwtid,
      },
    });

    const refresh_token = await this.generateToken({
      payload,
      secret: signatures.refresh_token,
      options: {
        expiresIn: Number(process.env.REFRESH_EXPIRES_IN),
        jwtid,
      },
    });

    const decodedRefresh = await this.verifyToken({
      token: refresh_token,
      secret: signatures.refresh_token,
    });

    // Persist the refresh token in the DB so it can be revoked later
    await this.tokenRepository.create({
      data: [
        {
          jti: jwtid,
          userId: user._id,
          token: refresh_token,
          role: user.role,
          expiresIn: new Date(decodedRefresh.exp * 1000),
          isValid: true,
        },
      ],
    });

    return {
      access_token,
      refresh_token,
      jti: jwtid,
      role: user.role,
      expiresIn: decodedRefresh.exp,
    };
  }

  async decodedToken({
    authorization,
    tokenType = TokenTypeEnum.ACCESS,
  }: {
    authorization: string;
    tokenType?: TokenTypeEnum;
  }) {
    const [rolePrefix, ...tokenParts] = authorization.trim().split(' ');
    const token = tokenParts.join(' ').trim();

    if (!rolePrefix || !token) {
      throw new UnauthorizedException('Invalid authorization format');
    }

    if (![RoleEnum.USER, RoleEnum.ADMIN].includes(rolePrefix as RoleEnum)) {
      throw new UnauthorizedException('Invalid role prefix');
    }

    const untrustedDecoded = decode(token) as AppJwtPayload | null;

    if (!untrustedDecoded?._id || !untrustedDecoded?.role) {
      throw new UnauthorizedException('Invalid token payload');
    }

    if (untrustedDecoded.role !== rolePrefix) {
      throw new UnauthorizedException('Token role mismatch');
    }

    const signatureLevel = await this.getSignatureLevel(untrustedDecoded.role);
    const signatures = await this.getSignature(signatureLevel);

    const decoded = await this.verifyToken({
      token,
      secret:
        tokenType === TokenTypeEnum.REFRESH
          ? signatures.refresh_token
          : signatures.access_token,
    });

    if (!decoded?._id || !decoded?.iat || !decoded?.jti || !decoded?.role) {
      throw new UnauthorizedException('Invalid token payload');
    }

    if (decoded.role !== rolePrefix) {
      throw new UnauthorizedException('Verified token role mismatch');
    }

    const tokenRecord = await this.tokenRepository.findOne({
      filter: { jti: decoded.jti },
    });

    if (tokenRecord && tokenRecord.isValid === false) {
      throw new UnauthorizedException('Invalid or old login credentials');
    }

    if (
      !tokenRecord &&
      tokenType === TokenTypeEnum.REFRESH
    ) {
      throw new UnauthorizedException('Refresh token not found or already used');
    }

    const user = await this.userRepository.findOne({
      filter: { _id: decoded._id },
    });

    if (!user) {
      throw new NotFoundException('User Not Found');
    }

    if (user.role !== decoded.role) {
      throw new UnauthorizedException('Token role mismatch');
    }

    if ((user.changeCredentialTime?.getTime() || 0) > decoded.iat * 1000) {
      throw new UnauthorizedException('Logged out from all devices');
    }

    return { user, decoded };
  }

  async createRevokeToken(decoded: AppJwtPayload, rawToken?: string) {

    const existing = await this.tokenRepository.findOne({
      filter: { jti: decoded.jti },
    });

    if (existing) {

      existing.isValid = false;
      await existing.save();
      return existing;
    }

    const created = await this.tokenRepository.create({
      data: [
        {
          jti: decoded.jti,
          expiresIn: new Date(decoded.exp * 1000),
          userId: new Types.ObjectId(decoded._id),
          ...(rawToken ? { token: rawToken } : {}),
          role: decoded.role,
          isValid: false,
        },
      ],
    });

    const [result] = created || [];

    if (!result) {
      throw new BadRequestException('Fail to revoke token');
    }

    return result;
  }
}
