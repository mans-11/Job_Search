import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';
import { ICreateUser } from 'lib/user/create-user.interface';
import { GenderEnum, ProviderEnum, RoleEnum } from 'src/common/enums/user.enum';

export class CreateAuthDto implements ICreateUser {
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsOptional()
  @IsString()
  mobileNumber?: string;
  @IsNotEmpty()
  @IsEnum(RoleEnum)
  role: RoleEnum;

  @IsNotEmpty()
  @IsEnum(GenderEnum)
  gender: GenderEnum;
  @IsNotEmpty()
  @IsEnum(ProviderEnum)
  provider: ProviderEnum;
}
