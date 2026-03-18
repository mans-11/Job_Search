import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model';
import { Company } from './company.model';

export enum JobLocationEnum {
  ONSITE = 'onsite',
  REMOTELY = 'remotely',
  HYBRID = 'hybrid',
}

export enum WorkingTimeEnum {
  PART_TIME = 'part-time',
  FULL_TIME = 'full-time',
}

export enum SeniorLevelEnum {
  FRESH = 'fresh',
  JUNIOR = 'Junior',
  MID_LEVEL = 'Mid-Level',
  SENIOR = 'Senior',
  TEAM_LEAD = 'Team-Lead',
  CTO = 'CTO',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})
export class Job {
  @Prop({
    type: String,
    required: true,
    trim: true
  })
  jobTitle: string;

  @Prop({
    type: String,
    trim: true
  })
  jobDescription: string;

  @Prop({
    type: String,
    enum: Object.values(JobLocationEnum),
    default: JobLocationEnum.ONSITE,
  })
  jobLocation: JobLocationEnum;

  @Prop({
    type: String,
    enum: Object.values(WorkingTimeEnum),
    default: WorkingTimeEnum.FULL_TIME,
  })
  workingTime: WorkingTimeEnum;

  @Prop({
    type: String,
    enum: Object.values(SeniorLevelEnum),
  })
  seniorityLevel: SeniorLevelEnum;

  @Prop({ type: [String], default: [] })
  technicalSkills: string[];

  @Prop({ type: [String], default: [] })
  softSkills: string[];

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name, required: true
  })
  addedBy: Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name
  })
  updatedBy: Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Company.name, required: true
  })
  companyId: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  closed: boolean;

  @Prop({ type: Date, default: null })
  deletedAt: Date;
}

export const JobSchema = SchemaFactory.createForClass(Job);

JobSchema.virtual('applications', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'jobId',
  justOne: false,
});

export type HJobDocument = HydratedDocument<Job>;

export const JobModel = MongooseModule.forFeature([
  { name: Job.name, schema: JobSchema },
]);
