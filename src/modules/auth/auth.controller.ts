import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';

import { authentication } from 'src/common/decorators/authentication.decorator';
import { TokenTypeEnum } from 'src/common/services/jwt/jwt.enum';
import { AuthService } from './auth.service';
import { ConfirmEmailOtpDto } from './dto/confirm-email-otp.dto';
import { CreateAuthDto } from './dto/create-auth.dto';
import { ForgetPasswordDto } from './dto/forget-password.dto';

import { RoleEnum } from 'src/common/enums/user.enum';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignInDto } from './dto/sigin-in.dto';
import { Types } from 'mongoose';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post()
  create(@Body() body: CreateAuthDto) {
    return this.authService.create(body);
  }

  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.authService.findOne(id);
  }

  @Post('confirm-otp')
  @HttpCode(HttpStatus.OK)
  async confirmOtp(@Body() confirmEmailOtp: ConfirmEmailOtpDto) {
    return this.authService.confirmEmailOtp(confirmEmailOtp);
  }
  @Post('/resend-otp')
  async resendOtp(@Body() resendOtp: any) {
    return await this.authService.resendOtp(resendOtp);
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() signInDto: SignInDto) {
    return this.authService.signIn(signInDto);
  }

  @Post('social-signup')
  async signupWithGoogle(@Headers('authorization') authHeader: string) {
    if (!authHeader) throw new UnauthorizedException('Missing authorization header');
    const parts = authHeader.trim().split(' ');
    const roleString = parts[0];
    const idToken = parts.pop() || '';
    return this.authService.signupWithGoogle(idToken, roleString);
  }

  @Post('social-login')
  @HttpCode(HttpStatus.OK)
  async loginWithGoogle(@Headers('authorization') authHeader: string) {
    if (!authHeader) throw new UnauthorizedException('Missing authorization header');
    const parts = authHeader.trim().split(' ');
    const roleString = parts[0];
    const idToken = parts.pop() || '';
    return this.authService.loginWithGoogle(idToken, roleString);
  }

  @Post('forget-password')
  @HttpCode(HttpStatus.OK)
  async forgetPassword(@Body() forgetPasswordDto: ForgetPasswordDto) {
    return this.authService.forgetPassword(forgetPasswordDto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @authentication({
    tokenType: TokenTypeEnum.REFRESH,
    accessRoles: [RoleEnum.USER, RoleEnum.ADMIN],
  })
  async refreshToken(@Req() req: any) {
    const rawToken: string = req.headers?.refreshtoken ?? '';
    return this.authService.refreshToken(req.user, req.decoded, rawToken);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(id);
  }
}
