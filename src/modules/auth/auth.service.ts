import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { Model, Types } from 'mongoose';
import { OTPEnum, ProviderEnum, RoleEnum } from 'src/common/enums/user.enum';
import { JwtServiceCustom } from 'src/common/services/jwt/jwt.service';
import { compare } from 'src/common/utils/hashing/hash';
import { generateOtp } from 'src/common/utils/token/otp.utils';
import { HOtpDocument, Otp } from 'src/DB/models/otp.model';
import { HTokenDocument, Token } from 'src/DB/models/token.model';
import { HUserDocument, User } from 'src/DB/models/user.model';
import { TokenRepository } from 'src/DB/repository/token-repository';
import { ConfirmEmailOtpDto } from './dto/confirm-email-otp.dto';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ForgetPasswordDto } from './dto/forget-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignInDto } from './dto/sigin-in.dto';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
    @InjectModel(Otp.name) private readonly otpModel: Model<HOtpDocument>,
    @InjectModel(Token.name) private readonly tokenmodel: Model<HTokenDocument>,
    private readonly jwtServiceCustom: JwtServiceCustom,
    private readonly configService: ConfigService,
    private tokenRepository: TokenRepository,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
    );
  }
  async createOtp(userId: Types.ObjectId, email: string, type: OTPEnum) {
    await this.otpModel.create({
      createdBy: userId,
      code: generateOtp(),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      type,
    });
  }

  async create(body: CreateAuthDto) {
    const { firstName, lastName, email, password, mobileNumber, provider } =
      body;

    await this.checkUserExists({ email });

    const user = await this.userModel.create({
      firstName,
      lastName,
      email,
      password,
      mobileNumber,
      provider,
    });

    await this.createOtp(user._id, email, OTPEnum.CONFIRM_EMAIL);
    return { message: 'User Created Successfully', user };
  }

  async confirmEmailOtp(confirmEmailOtp: ConfirmEmailOtpDto) {
    const { email, otp } = confirmEmailOtp;
    const user = await this.checkUserAccess({ email });

    const userOtp = await this.otpModel
      .findOne({ createdBy: user?._id })
      .sort({ createdAt: -1 });

    if (!userOtp) {
      throw new BadRequestException('OTP Not Found. Please Request a New One.');
    }

    if (userOtp.expiresAt < new Date()) {
      throw new BadRequestException(
        'OTP has expired!!!! Please request a new one ',
      );
    }

    if (userOtp.type !== OTPEnum.CONFIRM_EMAIL) {
      throw new BadRequestException('Invalid OTP type for email confirmation.');
    }
    await this.verifyHash(otp, userOtp.code, 'Invalid OTP');

    await this.userModel.updateOne({ _id: user?._id }, { isConfirmed: true });

    await this.otpModel.deleteOne({ _id: userOtp._id });

    return { message: 'Email confirmed successfully.' };
  }

  async resendOtp(resnedOtp: any) {
    const { email } = resnedOtp;
    const checkUser = await this.userModel
      .findOne({
        email,
        confirmEmail: { $exists: false },
      })
      .populate([{ path: 'otp', match: { type: OTPEnum.CONFIRM_EMAIL } }]);

    if (!checkUser) {
      throw new ConflictException('User Not Found');
    }
    if (checkUser.OTP?.length)
      throw new ConflictException('OTP Already Exists');

    await this.createOtp(checkUser._id, email, OTPEnum.FORGET_PASSWORD);

    return { message: 'otp sent Successfully', checkUser };
  }

  async signIn(signinDto: SignInDto) {
    const { email, password } = signinDto;

    const user = await this.checkUserAccess({ email });

    if (user.provider !== ProviderEnum.system)
      throw new UnauthorizedException('Please use Google login');

    await this.verifyHash(password, user.password, 'Invalid email or password');

    if (!user.isConfirmed)
      throw new UnauthorizedException(
        'Please confirm your email before signing in',
      );

    const credentials =
      await this.jwtServiceCustom.createLoginCredentials(user);

    return {
      message: 'User logged in successfully',
      access_token: credentials.access_token,
      refresh_token: credentials.refresh_token,
    };
  }
  async signupWithGoogle(idToken: string, role?: string) {
    const payload = await this.verifyGoogleAccount(idToken);
    const { email, name, sub: googleId } = payload;

    await this.checkUserExists({ email });

    const userRole = Object.values(RoleEnum).includes(role as RoleEnum) ? role as RoleEnum : RoleEnum.USER;

    const user = await this.userModel.create({
      username: name,
      email,
      provider: ProviderEnum.google,
      isConfirmed: true,
      role: userRole,
    });

    const credentials =
      await this.jwtServiceCustom.createLoginCredentials(user);
    return { message: 'Google sign-up successful', credentials };
  }

  async loginWithGoogle(idToken: string, role?: string) {
    const payload = await this.verifyGoogleAccount(idToken);
    const { email } = payload;

    const user = await this.checkUserAccess({ email });

    if (user.provider !== ProviderEnum.google)
      throw new BadRequestException('Please use system login');

    if (role && user.role !== role) {
      throw new UnauthorizedException('Role mismatch. User does not have the specified role.');
    }

    const credentials =
      await this.jwtServiceCustom.createLoginCredentials(user);
    return { message: 'Google login successful', credentials };
  }

  async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
    const { email } = forgetPasswordDto;

    const user = await this.checkUserAccess({ email });

    if (user.provider !== ProviderEnum.system)
      throw new BadRequestException(
        'Password reset is only available for system accounts',
      );

    await this.createOtp(user._id as any, email, OTPEnum.FORGET_PASSWORD);

    return { message: 'OTP sent to your email ' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { email, otp, newPassword } = resetPasswordDto;

    const user = await this.checkUserAccess({ email });

    const IsExistsOtp = await this.otpModel
      .findOne({ createdBy: user?._id })
      .sort({ createdAt: -1 });

    if (!IsExistsOtp)
      throw new BadRequestException('No OTP found. Please request a new one.');

    if (IsExistsOtp.expiresAt < new Date())
      throw new BadRequestException(
        'OTP has expired. Please request a new one.',
      );

    if (IsExistsOtp.type !== OTPEnum.FORGET_PASSWORD)
      throw new BadRequestException('Invalid OTP type for password reset.');

    await this.verifyHash(otp, IsExistsOtp.code, 'Invalid OTP.');

    user.password = newPassword;
    user.changeCredentialTime = new Date();
    await user.save();

    await this.otpModel.deleteOne({ _id: IsExistsOtp._id });
    return { message: 'Password reset successfully.' };
  }

  async refreshToken(user: HUserDocument, decoded: any, rawToken?: string) {
    if (
      user.changeCredentialTime &&
      new Date(user.changeCredentialTime).getTime() >
      (decoded.iat ?? 0) * 1000
    ) {
      throw new UnauthorizedException('Credentials changed, please log in again');
    }

    await this.jwtServiceCustom.createRevokeToken(decoded, rawToken);

    const tokens = await this.jwtServiceCustom.createLoginCredentials(user);

    return {
      message: 'Token refreshed successfully',
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiresIn: tokens.expiresIn,
    };
  }

  async findAll() {
    const users = await this.userModel.find();
    return { message: 'Users', users };
  }

  async findOne(id: string) {
    const user = await this.checkUserAccess({ userId: new Types.ObjectId(id) });
    return user;
  }

  async remove(id: string) {
    const user = await this.checkUserAccess({ userId: new Types.ObjectId(id) });
    user.deletedAt = new Date();
    await user.save();
    return { message: 'User Deleted Successfully', user };
  }

  async verifyGoogleAccount(idToken: string): Promise<TokenPayload> {
    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
    });

    const payload = ticket.getPayload();
    if (!payload) throw new UnauthorizedException('Invalid Google Token');

    return payload;
  }

  private async checkUserAccess(options: {
    userId?: Types.ObjectId;
    email?: string;
  }) {
    const { userId, email } = options;
    let user: HUserDocument | null = null;

    if (userId) {
      user = await this.userModel.findById(userId);
    } else if (email) {
      user = await this.userModel.findOne({ email });
    }

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async checkUserExists(options: {
    userId?: Types.ObjectId;
    email?: string;
  }) {
    const { userId, email } = options;
    let user: HUserDocument | null = null;

    if (userId) {
      user = await this.userModel.findById(userId);
    } else if (email) {
      user = await this.userModel.findOne({ email });
    }

    if (user) throw new ConflictException('User already exists');
  }

  private async verifyHash(
    plain: string,
    hashed: string,
    errorMessage: string,
  ) {
    const isMatch = await compare(plain, hashed);
    if (!isMatch) throw new BadRequestException(errorMessage);
  }
}
