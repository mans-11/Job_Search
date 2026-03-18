import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { GenderEnum, ProviderEnum, RoleEnum } from 'src/common/enums/user.enum';
import { encrypt, decrypt } from 'src/common/utils/hashing/encryption';
import { hash } from 'src/common/utils/hashing/hash';

export class OtpEntry {
  code: string;
  type: string;
  expiresIn: Date;
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function (doc: any, ret: any) {
      if (ret.mobileNumber) ret.mobileNumber = decrypt(ret.mobileNumber);
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: function (doc: any, ret: any) {
      if (ret.mobileNumber) ret.mobileNumber = decrypt(ret.mobileNumber);
      return ret;
    },
  },
})
export class User {
  @Prop({ type: String, min: 2, max: 50, trim: true })
  firstName: string;

  @Prop({ type: String, min: 2, max: 50, trim: true })
  lastName: string;

  @Virtual({
    get: function () { return `${this.firstName} ${this.lastName}`; },
    set: function (value: string) {
      const [firstName, lastName = ''] = value.split(' ');
      this.set({ firstName, lastName });
    },
  })
  username: string;

  @Prop({ type: String, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({
    type: String,
    required: function (this: any) { return this.provider === ProviderEnum.system; },
  })
  password: string;

  @Prop({
    type: String,
    enum: { values: Object.values(ProviderEnum), message: 'invalid provider value' },
    default: ProviderEnum.system,
  })
  provider: ProviderEnum;

  @Prop({
    type: String,
    enum: { values: Object.values(GenderEnum), message: 'invalid gender value' },
  })
  gender: GenderEnum;

  @Prop({
    type: Date,
    validate: {
      validator: function (dob: Date) {
        if (!dob) return true;
        const now = new Date();
        if (dob >= now) return false;
        const age = now.getFullYear() - dob.getFullYear();
        const monthDiff = now.getMonth() - dob.getMonth();
        const dayDiff = now.getDate() - dob.getDate();
        const exactAge = age - (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? 1 : 0);
        return exactAge >= 18;
      },
      message: 'DOB must be a past date and user must be at least 18 years old',
    },
  })
  DOB: Date;

  @Prop({ type: String })
  mobileNumber: string;

  @Prop({
    type: String,
    enum: { values: Object.values(RoleEnum), message: 'invalid role value' },
    default: RoleEnum.USER,
  })
  role: RoleEnum;

  @Prop({ type: Boolean, default: false })
  isConfirmed: boolean;

  @Prop({ type: Date, default: null })
  deletedAt: Date;

  @Prop({ type: Date, default: null })
  bannedAt: Date;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date })
  changeCredentialTime: Date;

  @Prop({ type: Object })
  profilePic: { secure_url: string; public_id: string };

  @Prop({ type: Object })
  coverPic: { secure_url: string; public_id: string };

  @Prop({
    type: [
      {
        code: { type: String },
        type: { type: String },
        expiresIn: { type: Date },
      },
    ],
    default: [],
  })
  OTP: OtpEntry[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('save', async function (this: HUserDocument) {
  if (this.isModified('password') && this.password) {
    this.password = await hash(this.password);
  }
  if (this.isModified('mobileNumber') && this.mobileNumber) {
    this.mobileNumber = encrypt(this.mobileNumber);
  }
});

UserSchema.virtual('otp', {
  ref: 'Otp',
  localField: '_id',
  foreignField: 'createdBy',
});

export type HUserDocument = HydratedDocument<User>;

export const UserModel = MongooseModule.forFeature([
  { name: User.name, schema: UserSchema },
]);
