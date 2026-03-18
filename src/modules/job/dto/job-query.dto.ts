import { IsEnum, IsOptional, IsNumber, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { JobLocationEnum, WorkingTimeEnum, SeniorLevelEnum } from 'src/DB/models/job.model';

export class JobQueryDto {
  @IsOptional()
  @IsEnum(WorkingTimeEnum)
  workingTime?: WorkingTimeEnum;

  @IsOptional()
  @IsEnum(JobLocationEnum)
  jobLocation?: JobLocationEnum;

  @IsOptional()
  @IsEnum(SeniorLevelEnum)
  seniorityLevel?: SeniorLevelEnum;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsString()
  technicalSkills?: string;

  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  skip?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sort?: string = '-createdAt';
}
