import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RoleEnum } from '../enums/user.enum';
import { AuthGuard } from '../guard/auth.guard';
import { TokenTypeEnum } from '../services/jwt/jwt.enum';

export const AUTHENTICATION_KEY = 'authenticationOptions';

export interface AuthenticationOptions {
  tokenType?: TokenTypeEnum;
  accessRoles?: RoleEnum[];
}

export const authentication = (options: AuthenticationOptions = {}) =>
  applyDecorators(
    SetMetadata(AUTHENTICATION_KEY, options),
    UseGuards(AuthGuard),
  );
