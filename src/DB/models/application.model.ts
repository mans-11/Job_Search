import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { Company } from './company.model';
import { User } from './user.model';
import { Job } from './job.model';

export enum ApplicationStatusEnum {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  VIEWED = 'viewed',
  IN_CONSIDERATION = 'in consideration',
  REJECTED = 'rejected',
}

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Application {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Job.name, required: true })
  jobId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true })
  userId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: Company.name })
  companyId: Types.ObjectId;

  @Prop({ type: Object })
  userCV: { secure_url: string; public_id: string };

  @Prop({
    type: String,
    enum: Object.values(ApplicationStatusEnum),
    default: ApplicationStatusEnum.PENDING,
  })
  status: ApplicationStatusEnum;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
export type HApplicationDocument = HydratedDocument<Application>;

export const ApplicationModel = MongooseModule.forFeature([
  { name: Application.name, schema: ApplicationSchema },
]);
