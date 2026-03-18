import { IsMongoId, IsNotEmpty, IsObject, IsOptional, IsString, IsUrl, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class UserCVDto {
  @IsUrl()
  secure_url: string;

  @IsString()
  public_id: string;
}

export class ApplyJobDto {
  @IsMongoId()
  @IsNotEmpty()
  jobId: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => UserCVDto)
  userCV?: { secure_url: string; public_id: string };
}

