import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { Types } from 'mongoose';
import { authentication } from 'src/common/decorators/authentication.decorator';
import { RoleEnum } from 'src/common/enums/user.enum';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { StartChatDto } from './dto/start-chat.dto';

@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway,
  ) { }

  @Post('start')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  async startChat(@Req() req: any, @Body() startChatDto: StartChatDto) {
    const result = await this.chatService.startChat(
      req.user._id,
      new Types.ObjectId(startChatDto.receiverId),
    );

    this.chatGateway.notifyNewChat(result.chat._id.toString(), [
      result.chat.senderId,
      result.chat.receiverId,
    ]);

    return result;
  }

  @Get(':chatId')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  getChatHistory(@Param('chatId') chatId: string, @Req() req: any) {
    return this.chatService.getChatHistory(chatId, req.user._id);
  }

  @Get()
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  getUserChats(@Req() req: any) {
    return this.chatService.getUserChats(req.user._id);
  }
}
