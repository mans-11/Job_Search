import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { forwardRef, Inject } from '@nestjs/common';
import { Types } from 'mongoose';
import { Server, Socket } from 'socket.io';
import { JwtServiceCustom } from 'src/common/services/jwt/jwt.service';
import { ChatService } from './chat.service';

interface SendMessageDto {
  chatId: string;
  message: string;
}

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/chat' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    @Inject(forwardRef(() => ChatService))
    private readonly chatService: ChatService,
    private readonly jwtServiceCustom: JwtServiceCustom,
  ) { }

  private async getUserIdFromSocket(client: Socket): Promise<string | null> {
    try {
      const authorization = client.handshake.headers.authorization as string;
      if (!authorization) return null;
      const { user } = await this.jwtServiceCustom.decodedToken({ authorization });
      return user._id.toString();
    } catch {
      return null;
    }
  }

  async handleConnection(client: Socket) {
    const userId = await this.getUserIdFromSocket(client);
    if (userId) {

      client.join(`user-${userId}`);

      try {

        const chats = await this.chatService.getUserChats(
          new Types.ObjectId(userId),
        );
        chats.forEach((chat) => {
          client.join(`chat-${chat._id}`);
        });
      } catch (error) {
        console.error('Error joining chat rooms:', error);
      }
    }
  }

  handleDisconnect(client: Socket) {
    client.disconnect();
  }

  @SubscribeMessage('send-message')
  async handleSendMessage(
    @MessageBody() data: SendMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = await this.getUserIdFromSocket(client);
      if (!userId) {
        client.emit('error', { message: 'Unauthorized' });
        return;
      }

      const result = await this.chatService.sendMessage(
        data.chatId,
        new Types.ObjectId(userId),
        data.message,
      );

      this.server.to(`chat-${data.chatId}`).emit('new-message', {
        chatId: data.chatId,
        message: result.chatMessage,
      });

      client.emit('message-sent', result);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('join-chat')
  async handleJoinChat(
    @MessageBody() data: { chatId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = await this.getUserIdFromSocket(client);
      if (!userId) {
        client.emit('error', { message: 'Unauthorized' });
        return;
      }

      await this.chatService.getChatHistory(
        data.chatId,
        new Types.ObjectId(userId),
      );

      client.join(`chat-${data.chatId}`);

      client.emit('joined-chat', { chatId: data.chatId });
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  notifyNewChat(chatId: string, participants: Types.ObjectId[]) {
    participants.forEach((userId) => {
      this.server.to(`user-${userId}`).emit('new-chat', { chatId });
    });
  }
}
