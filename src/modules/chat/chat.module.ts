import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ChatModel } from 'src/DB/models/chat.model';
import { CompanyModel } from 'src/DB/models/company.model';
import { UserModel } from 'src/DB/models/user.model';
import { ChatRepository } from 'src/DB/repository/chat.repository';
import { AuthModule } from '../auth/auth.module';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

@Module({
  imports: [ChatModel, UserModel, CompanyModel, AuthModule, ConfigModule],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway, ChatRepository],
  exports: [ChatService],
})
export class ChatModule {}
