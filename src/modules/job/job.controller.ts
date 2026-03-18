import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { authentication } from 'src/common/decorators/authentication.decorator';
import { RoleEnum } from 'src/common/enums/user.enum';
import { ApplyJobDto } from './dto/apply-job.dto';
import { CreateJobDto } from './dto/create-job.dto';
import { JobDecisionDto } from './dto/job-decision.dto';
import { JobQueryDto } from './dto/job-query.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { JobService } from './job.service';


@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) { }


  @Post()
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  addJob(@Req() req: any, @Body() createJobDto: CreateJobDto) {
    return this.jobService.addJob(req.user._id, createJobDto);
  }


  @Patch(':jobId')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  updateJob(
    @Param('jobId') jobId: string,
    @Req() req: any,
    @Body() updateJobDto: UpdateJobDto,
  ) {
    return this.jobService.updateJob(jobId, req.user._id, updateJobDto);
  }

  @Delete(':jobId')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  deleteJob(@Param('jobId') jobId: string, @Req() req: any) {
    return this.jobService.deleteJob(jobId, req.user._id);
  }


  @Get()
  getAllJobsFiltered(@Query() query: JobQueryDto) {
    return this.jobService.getAllJobsFiltered(query);
  }

  @Post('apply')
  @authentication({ accessRoles: [RoleEnum.USER] })
  applyToJob(@Req() req: any, @Body() applyJobDto: ApplyJobDto) {
    return this.jobService.applyToJob(req.user._id, applyJobDto);
  }

  @Patch('application/:applicationId/decision')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  acceptOrReject(
    @Param('applicationId') applicationId: string,
    @Req() req: any,
    @Body() jobDecisionDto: JobDecisionDto,
  ) {
    return this.jobService.acceptOrReject(applicationId, jobDecisionDto, req.user._id);
  }

  @Get(':jobId/applications')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  getJobApplications(
    @Param('jobId') jobId: string,
    @Req() req: any,
    @Query() query: JobQueryDto,
  ) {
    return this.jobService.getJobApplications(jobId, req.user._id, query);
  }

  @Get('company/:companyId')
  getJobsForCompany(
    @Param('companyId') companyId: string,
    @Query() query: JobQueryDto,
  ) {
    return this.jobService.getJobsForCompany(companyId, undefined, query);
  }

  @Get('company/:companyId/:jobId')
  getSpecificJobForCompany(
    @Param('companyId') companyId: string,
    @Param('jobId') jobId: string,
    @Query() query: JobQueryDto,
  ) {
    return this.jobService.getJobsForCompany(companyId, jobId, query);
  }
}
