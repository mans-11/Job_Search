import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AUTHENTICATION_KEY,
  AuthenticationOptions,
} from '../decorators/authentication.decorator';
import { TokenTypeEnum } from '../services/jwt/jwt.enum';
import { JwtServiceCustom } from '../services/jwt/jwt.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtServiceCustom: JwtServiceCustom,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authOptions = this.reflector.getAllAndOverride<AuthenticationOptions>(
      AUTHENTICATION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!authOptions) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const tokenHeader =
      authOptions?.tokenType === TokenTypeEnum.REFRESH
        ? request.headers.refreshtoken
        : request.headers.authorization;

    if (!tokenHeader) {
      throw new UnauthorizedException(
        authOptions?.tokenType === TokenTypeEnum.REFRESH
          ? 'Missing refreshtoken header'
          : 'Missing authorization header',
      );
    }

    try {
      const { user, decoded } = await this.jwtServiceCustom.decodedToken({
        authorization: tokenHeader,
        tokenType: authOptions?.tokenType,
      });

      if (authOptions?.accessRoles?.length) {
        if (!authOptions.accessRoles.includes(user.role)) {
          throw new UnauthorizedException('Forbidden: Insufficient privileges');
        }
      }

      request.user = user;
      request.decoded = decoded;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
