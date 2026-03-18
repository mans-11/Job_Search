import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { JwtServiceCustom } from 'src/common/services/jwt/jwt.service';

import { ConfigModule } from '@nestjs/config';
import { OtpModel } from 'src/DB/models/otp.model';
import { TokenModel } from 'src/DB/models/token.model';
import { UserModel } from 'src/DB/models/user.model';
import { TokenRepository } from 'src/DB/repository/token-repository';
import { UserRepository } from 'src/DB/repository/user.repository';

@Module({
  imports: [UserModel, OtpModel, TokenModel, ConfigModule],
  providers: [AuthService, JwtServiceCustom, UserRepository, TokenRepository],
  controllers: [AuthController],
  exports: [JwtServiceCustom, TokenRepository],
})
export class AuthModule {}
