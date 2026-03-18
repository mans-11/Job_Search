import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { RoleEnum } from 'src/common/enums/user.enum';
import { User } from './user.model';

export interface IToken {
  jti: string;
  expiresIn: Date;
  userId: Types.ObjectId;
  token?: string;
  role?: RoleEnum;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Token {
  @Prop({ required: true, type: Types.ObjectId, ref: User.name })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  jti: string;

  /** The signed refresh-token string (stored so it can be invalidated later) */
  @Prop({ required: false })
  token: string;

  @Prop({ required: false, enum: RoleEnum })
  role: RoleEnum;

  @Prop({ required: true, type: Date, index: { expires: 0 } })
  expiresIn: Date;

  @Prop({ default: true })
  isValid: boolean;
}
export const TokenSchema = SchemaFactory.createForClass(Token);
export type HTokenDocument = HydratedDocument<Token>;
export const TokenModel = MongooseModule.forFeature([
  {
    name: Token.name,
    schema: TokenSchema,
  },
]);
