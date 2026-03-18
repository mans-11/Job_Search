import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model';

export class ChatMessage {
  message: string;
  senderId: Types.ObjectId;
}

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Chat {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true })
  senderId: Types.ObjectId;
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true })
  receiverId: Types.ObjectId;

  @Prop({
    type: [
      {
        message: { type: String, required: true },
        senderId: { type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true },
      },
    ],
    default: [],
  })
  messages: ChatMessage[];
}

export const ChatSchema = SchemaFactory.createForClass(Chat);
export type HChatDocument = HydratedDocument<Chat>;

export const ChatModel = MongooseModule.forFeature([
  { name: Chat.name, schema: ChatSchema },
]);
