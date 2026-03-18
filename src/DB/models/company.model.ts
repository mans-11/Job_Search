import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model';

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Company {
  @Prop({ type: String, required: true, unique: true, trim: true })
  companyName: string;

  @Prop({ type: String, trim: true })
  description: string;

  @Prop({ type: String, trim: true })
  industry: string;

  @Prop({ type: String, trim: true })
  address: string;


  @Prop({ type: String, trim: true })
  numberOfEmployees: string;

  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  companyEmail: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Object })
  logo: { secure_url: string; public_id: string };

  @Prop({ type: Object })
  coverPic: { secure_url: string; public_id: string };

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: User.name }], default: [] })
  HRs: Types.ObjectId[];

  @Prop({ type: Date, default: null })
  bannedAt: Date;

  @Prop({ type: Date, default: null })
  deletedAt: Date;

  @Prop({ type: Object })
  legalAttachment: { secure_url: string; public_id: string };

  @Prop({ type: Boolean, default: false })
  approvedByAdmin: boolean;

  jobs?: any[];
}

export const CompanySchema = SchemaFactory.createForClass(Company);

CompanySchema.virtual('jobs', {
  ref: 'Job',
  localField: '_id',
  foreignField: 'companyId',
  justOne: false,
});

export type HCompanyDocument = HydratedDocument<Company>;

export const CompanyModel = MongooseModule.forFeature([
  { name: Company.name, schema: CompanySchema },
]);
