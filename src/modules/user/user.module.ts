import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CloudinaryService } from 'src/common/services/cloudinary/cloudinary.service';
import { TokenModel } from 'src/DB/models/token.model';
import { UserModel } from 'src/DB/models/user.model';
import { TokenRepository } from 'src/DB/repository/token-repository';
import { UserRepository } from 'src/DB/repository/user.repository';
import { AuthModule } from '../auth/auth.module';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [UserModel, TokenModel, AuthModule, ConfigModule],
  controllers: [UserController],
  providers: [UserService, UserRepository, TokenRepository, CloudinaryService],
})
export class UserModule {}
