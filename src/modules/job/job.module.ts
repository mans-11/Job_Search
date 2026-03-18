import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ApplicationModel } from 'src/DB/models/application.model';
import { CompanyModel } from 'src/DB/models/company.model';
import { JobModel } from 'src/DB/models/job.model';
import { UserModel } from 'src/DB/models/user.model';
import { AuthModule } from '../auth/auth.module';
import { JobController } from './job.controller';
import { JobGateway } from './job.gateway';
import { JobService } from './job.service';

@Module({
  imports: [JobModel, ApplicationModel, CompanyModel, UserModel, AuthModule, ConfigModule],
  controllers: [JobController],
  providers: [JobService, JobGateway],
  exports: [ApplicationModel],
})
export class JobModule {}
