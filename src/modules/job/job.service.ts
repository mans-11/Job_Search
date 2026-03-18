import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  acceptanceTemplate,
  rejectionTemplate,
} from 'src/common/utils/email/application.email.template';
import { sendEmail } from 'src/common/utils/email/send.email';
import {
  Application,
  ApplicationStatusEnum,
  HApplicationDocument,
} from 'src/DB/models/application.model';
import { Company, HCompanyDocument } from 'src/DB/models/company.model';
import { HJobDocument, Job } from 'src/DB/models/job.model';
import { HUserDocument, User } from 'src/DB/models/user.model';
import { JobGateway } from './job.gateway';
import { ApplyJobDto } from './dto/apply-job.dto';
import { CreateJobDto } from './dto/create-job.dto';
import { JobDecisionDto } from './dto/job-decision.dto';
import { JobQueryDto } from './dto/job-query.dto';
import { UpdateJobDto } from './dto/update-job.dto';

@Injectable()
export class JobService {
  constructor(
    @InjectModel(Job.name) private readonly jobModel: Model<HJobDocument>,
    @InjectModel(Company.name) private readonly companyModel: Model<HCompanyDocument>,
    @InjectModel(Application.name) private readonly applicationModel: Model<HApplicationDocument>,
    @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
    private readonly jobGateway: JobGateway,
  ) { }


  private async assertCompanyAccess(companyId: string | Types.ObjectId, userId: Types.ObjectId) {
    const company = await this.companyModel.findOne({
      _id: companyId,
      deletedAt: null,
      bannedAt: null,
    });
    if (!company) throw new NotFoundException('Company not found or is unavailable');

    const isOwner = company.createdBy.toString() === userId.toString();
    const isHR = company.HRs.some((hr) => hr.toString() === userId.toString());

    if (!isOwner && !isHR)
      throw new ForbiddenException('Only the company owner or HR can perform this action');

    return company;
  }


  async addJob(userId: Types.ObjectId, createJobDto: CreateJobDto) {
    await this.assertCompanyAccess(createJobDto.companyId, userId);

    const job = await this.jobModel.create({
      ...createJobDto,
      companyId: new Types.ObjectId(createJobDto.companyId),
      addedBy: userId,
    });

    return { message: 'Job created successfully', job };
  }

  async updateJob(jobId: string, userId: Types.ObjectId, updateJobDto: UpdateJobDto) {
    const job = await this.checkJobAccess(jobId);

    if (job.addedBy.toString() !== userId.toString())
      throw new ForbiddenException('Only the job owner or hr can update it');

    Object.assign(job, { ...updateJobDto, updatedBy: userId });
    await job.save();

    return { message: 'Job updated successfully', job };
  }

  async deleteJob(jobId: string, userId: Types.ObjectId) {
    const job = await this.checkJobAccess(jobId);

    await this.assertCompanyAccess(job.companyId, userId);

    job.deletedAt = new Date();
    await job.save();

    return { message: 'Job deleted successfully' };
  }


  async getJobsForCompany(companyId: string, jobId: string | undefined, query: JobQueryDto) {
    const { skip = 0, limit = 10, sort = '-createdAt', companyName } = query;

    let resolvedCompanyId = companyId;
    if (companyName) {
      const company = await this.companyModel.findOne({
        companyName: { $regex: companyName, $options: 'i' },
      });
      if (!company) return { total: 0, jobs: [] };
      resolvedCompanyId = (company._id as any).toString();
    }

    const filter: any = { companyId: resolvedCompanyId, deletedAt: null };
    if (jobId) filter._id = jobId;

    const [total, jobs] = await Promise.all([
      this.jobModel.countDocuments(filter),
      this.jobModel.find(filter).sort(sort as any).skip(Number(skip)).limit(Number(limit)),
    ]);

    return { total, jobs };
  }

  async getAllJobsFiltered(query: JobQueryDto) {
    const { skip = 0, limit = 10, sort = '-createdAt',
      workingTime, jobLocation, seniorityLevel, jobTitle, technicalSkills } = query;

    const filter: any = { deletedAt: null, closed: false };
    if (workingTime) filter.workingTime = workingTime;
    if (jobLocation) filter.jobLocation = jobLocation;
    if (seniorityLevel) filter.seniorityLevel = seniorityLevel;
    if (jobTitle) filter.jobTitle = { $regex: jobTitle, $options: 'i' };

    if (technicalSkills) {
      const skills = technicalSkills.split(',').map((s) => s.trim());
      filter.technicalSkills = { $in: skills };
    }

    const [total, jobs] = await Promise.all([
      this.jobModel.countDocuments(filter),
      this.jobModel.find(filter).sort(sort as any).skip(Number(skip)).limit(Number(limit))
        .populate('companyId', 'companyName companyEmail'),
    ]);

    return { total, jobs };
  }


  async getJobApplications(jobId: string, userId: Types.ObjectId, query: JobQueryDto) {
    const job = await this.checkJobAccess(jobId);

    await this.assertCompanyAccess(job.companyId, userId);

    const { skip = 0, limit = 10, sort = '-createdAt' } = query;
    const filter = { jobId };

    const [total, applications] = await Promise.all([
      this.applicationModel.countDocuments(filter),
      this.applicationModel
        .find(filter)
        .sort(sort as any)
        .skip(Number(skip))
        .limit(Number(limit))
        .populate('userId', 'firstName lastName email mobileNumber profilePic'),
    ]);

    return { total, applications };
  }

  async applyToJob(userId: Types.ObjectId, applyJobDto: ApplyJobDto) {
    const job = await this.checkJobAccess(applyJobDto.jobId, { checkAvailability: true });

    const existing = await this.applicationModel.findOne({
      jobId: new Types.ObjectId(applyJobDto.jobId),
      userId,
    });
    if (existing) throw new BadRequestException('You have already applied to this job');

    const application = await this.applicationModel.create({
      jobId: new Types.ObjectId(applyJobDto.jobId),
      userId,
      companyId: job.companyId,
      userCV: applyJobDto.userCV,
    });

    const applicant = await this.userModel.findById(userId).lean();
    const applicantName = `${applicant?.firstName ?? ''} ${applicant?.lastName ?? ''}`.trim();

    this.jobGateway.notifyHR(job.addedBy.toString(), {
      jobId: applyJobDto.jobId,
      applicantName,
      jobTitle: job.jobTitle,
    });

    return { message: 'Application submitted successfully', application };
  }


  async acceptOrReject(applicationId: string, jobDecisionDto: JobDecisionDto, hrId: Types.ObjectId) {
    const application = await this.applicationModel
      .findById(applicationId)
      .populate<{ userId: HUserDocument }>('userId', 'firstName lastName email')
      .populate<{ jobId: HJobDocument }>('jobId', 'jobTitle companyId');

    if (!application) throw new NotFoundException('Application not found');

    const jobData = application.jobId as unknown as HJobDocument;
    await this.assertCompanyAccess((jobData as any).companyId, hrId);

    application.status = jobDecisionDto.status;
    await application.save();

    const user = application.userId as unknown as HUserDocument;
    const name = `${user.firstName} ${user.lastName}`;
    const jobTitle = (jobData as any).jobTitle;

    const apllicationStatus =
      jobDecisionDto.status === ApplicationStatusEnum.ACCEPTED
        ? acceptanceTemplate(name, jobTitle)
        : rejectionTemplate(name, jobTitle);

    await sendEmail({
      to: user.email,
      subject: `Application ${jobDecisionDto.status}`,
      html: apllicationStatus
    });

    return { message: `Application ${jobDecisionDto.status} successfully` };
  }

  private async checkJobAccess(jobId: string, options?: { checkAvailability?: boolean }) {
    const job = await this.jobModel.findById(jobId);
    if (!job) throw new NotFoundException('Job not found');

    if (options?.checkAvailability &&
      (job.deletedAt || job.closed))
      throw new BadRequestException('This job is not available');

    return job;
  }
}
