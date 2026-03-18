import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CloudinaryService } from 'src/common/services/cloudinary/cloudinary.service';
import { CompanyModel } from 'src/DB/models/company.model';
import { JobModel } from 'src/DB/models/job.model';
import { CompanyRepository } from 'src/DB/repository/company.repository';
import { AuthModule } from '../auth/auth.module';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';

@Module({
  imports: [CompanyModel, JobModel, AuthModule, ConfigModule],
  controllers: [CompanyController],
  providers: [CompanyService, CompanyRepository, CloudinaryService],
  exports: [CompanyModel, JobModel],
})
export class CompanyModule {}
