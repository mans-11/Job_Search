import {
  Controller,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import { authentication } from 'src/common/decorators/authentication.decorator';
import { RoleEnum } from 'src/common/enums/user.enum';
import { AdminService } from './admin.service';

@Controller('admin')
@authentication({ accessRoles: [RoleEnum.ADMIN] })
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Get()
  getAllData() {
    return this.adminService.getAllData();
  }

  @Patch('user/:id/ban')
  banUser(@Param('id') id: string) {
    return this.adminService.banUser(id);
  }

  @Patch('user/:id/unban')
  unbanUser(@Param('id') id: string) {
    return this.adminService.unbanUser(id);
  }

  @Patch('company/:id/ban')
  banCompany(@Param('id') id: string) {
    return this.adminService.banCompany(id);
  }

  @Patch('company/:id/unban')
  unbanCompany(@Param('id') id: string) {
    return this.adminService.unbanCompany(id);
  }

  @Patch('company/:id/approve')
  approveCompany(@Param('id') id: string) {
    return this.adminService.approveCompany(id);
  }
}

