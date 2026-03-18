import { IsNotEmpty, IsString } from 'class-validator';

export class StartChatDto {
  @IsNotEmpty()
  @IsString()
  receiverId: string;
}

export class SendMessageDto {
  @IsNotEmpty()
  @IsString()
  message: string;
}
