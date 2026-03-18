import { Types } from 'mongoose';
import { ICreateUser } from './create-user.interface';

export interface IUser extends ICreateUser {
  updatedBy: Types.ObjectId;
  isConfirmed: boolean;
  DOB: Date;
  deletedAt: Date;
  bannedAt: Date;
  changeCredentialTime: Date;
  profilePic: { secure_url: string; public_id: string };
  coverPic: { secure_url: string; public_id: string };
  OTP: { code: string; type: string; expiresIn: Date }[];
}
