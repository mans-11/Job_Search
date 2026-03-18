import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { RoleEnum } from 'src/common/enums/user.enum';
import { GqlAuthGuard, GQL_ROLES_KEY } from 'src/common/guard/gql-auth.guard';

export const GqlAuthentication = (roles: RoleEnum[] = []) =>
  applyDecorators(
    SetMetadata(GQL_ROLES_KEY, roles),
    UseGuards(GqlAuthGuard),
  );
