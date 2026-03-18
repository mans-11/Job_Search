
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RoleEnum } from 'src/common/enums/user.enum';
import { Chat, HChatDocument } from 'src/DB/models/chat.model';
import { Company, HCompanyDocument } from 'src/DB/models/company.model';
import { HUserDocument, User } from 'src/DB/models/user.model';
import { ChatRepository } from 'src/DB/repository/chat.repository';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private readonly chatModel: Model<HChatDocument>,
    @InjectModel(Company.name)
    private readonly companyModel: Model<HCompanyDocument>,
    @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
    private readonly chatRepository: ChatRepository,
    @Inject(forwardRef(() => ChatGateway))
    private readonly chatGateway: ChatGateway,
  ) { }

  private async assertCanInitiateChat(userId: Types.ObjectId) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    if (user.role === RoleEnum.ADMIN) return true;

    const company = await this.companyModel.findOne({ $or: [{ createdBy: userId }, { HRs: userId }] });

    if (!company) throw new ForbiddenException('Only HR or company owners can initiate chats');

    return true;
  }

  private async assertCanParticipateInChat(
    chatId: string,
    userId: Types.ObjectId,
  ) {
    const chat = await this.chatModel.findById(chatId);
    if (!chat) throw new NotFoundException('Chat not found');

    const isSender = chat.senderId.toString() === userId.toString();
    const isReceiver = chat.receiverId.toString() === userId.toString();

    if (!isSender && !isReceiver) throw new ForbiddenException('You are not part of this chat');

    return chat;
  }

  async startChat(senderId: Types.ObjectId, receiverId: Types.ObjectId) {
    await this.assertCanInitiateChat(senderId);

    const receiver = await this.userModel.findById(receiverId);
    if (!receiver) throw new NotFoundException('Receiver not found');
    const existingChat = await this.chatModel.findOne({
      senderId,
      receiverId,
    });

    if (existingChat) throw new BadRequestException('Chat already exists between these users');

    const chat = await this.chatModel.create({
      senderId,
      receiverId,
      messages: [],
    });

    return { message: 'Chat started successfully', chat };
  }

  async sendMessage(chatId: string, senderId: Types.ObjectId, message: string) {
    const chat = await this.assertCanParticipateInChat(chatId, senderId);

    chat.messages.push({
      message,
      senderId,
    });

    await chat.save();

    return {
      message: 'Message sent successfully',
      chatMessage: chat.messages[chat.messages.length - 1],
    };
  }

  async getChatHistory(chatId: string, userId: Types.ObjectId) {
    const chat = await this.assertCanParticipateInChat(chatId, userId);

    await chat.populate([
      { path: 'senderId', select: 'firstName lastName email' },
      { path: 'receiverId', select: 'firstName lastName email' },
      { path: 'messages.senderId', select: 'firstName lastName' },
    ]);

    return chat;
  }

  async getUserChats(userId: Types.ObjectId) {
    const chats = await this.chatModel
      .find({
        $or: [{ senderId: userId }, { receiverId: userId }],
      })
      .populate([
        { path: 'senderId', select: 'firstName lastName email' },
        { path: 'receiverId', select: 'firstName lastName email' },
      ])
      .sort({ updatedAt: -1 });

    return chats;
  }
}
