import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class PasswordMatchPipe implements PipeTransform {
  constructor() { }
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'body') {

      const { password, newPassword, confirmPassword } = value;
      const target = newPassword ?? password;
      if (target !== undefined && target !== confirmPassword) {
        throw new BadRequestException('Passwords do not match');
      }
    }
    return value;
  }
}
