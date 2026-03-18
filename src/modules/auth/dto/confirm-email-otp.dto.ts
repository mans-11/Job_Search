import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ConfirmEmailOtpDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  otp: string;
}
