import { Query, Resolver } from '@nestjs/graphql';
import { RoleEnum } from 'src/common/enums/user.enum';
import { AdminService } from './admin.service';
import { GqlAuthentication } from './decorators/gql-authentication.decorator';
import { AllDataType } from './types/admin.types';


@Resolver()
export class AdminResolver {
  constructor(private readonly adminService: AdminService) {}

  @Query(() => AllDataType, { description: 'Get all users and companies (ADMIN only)' })
  @GqlAuthentication([RoleEnum.ADMIN])
  async getAllData(): Promise<AllDataType> {
    return this.adminService.getAllData() as any;
  }
}
