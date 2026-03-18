import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { JobLocationEnum, WorkingTimeEnum, SeniorLevelEnum } from 'src/DB/models/job.model';

export class CreateJobDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  jobTitle: string;

  @IsOptional()
  @IsString()
  jobDescription?: string;

  @IsOptional()
  @IsEnum(JobLocationEnum)
  jobLocation?: JobLocationEnum;

  @IsOptional()
  @IsEnum(WorkingTimeEnum)
  workingTime?: WorkingTimeEnum;

  @IsOptional()
  @IsEnum(SeniorLevelEnum)
  seniorityLevel?: SeniorLevelEnum;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  technicalSkills?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  softSkills?: string[];

  @IsMongoId()
  @IsNotEmpty()
  companyId: string;
}

