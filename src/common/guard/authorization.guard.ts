import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RoleEnum } from '../enums/user.enum';
import { TokenTypeEnum } from '../services/jwt/jwt.enum';
import { AuthGuard } from './auth.guard';

export const AUTH_OPTIONS_KEY = 'authOptions';

export interface AuthOptions {
  tokenType?: TokenTypeEnum;
  accessRoles?: RoleEnum[];
}

export const Authentication = (options: AuthOptions = {}) =>
  applyDecorators(SetMetadata(AUTH_OPTIONS_KEY, options), UseGuards(AuthGuard));
