import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Chat, HChatDocument } from '../models/chat.model';
import { DatabaseRepository } from './main-repository';

@Injectable()
export class ChatRepository extends DatabaseRepository<HChatDocument> {
  constructor(
    @InjectModel(Chat.name)
    private readonly chatModel: Model<HChatDocument>,
  ) {
    super(chatModel);
  }
}
