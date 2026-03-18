import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GqlAuthGuard } from 'src/common/guard/gql-auth.guard';
import { CompanyModel } from 'src/DB/models/company.model';
import { UserModel } from 'src/DB/models/user.model';
import { AuthModule } from '../auth/auth.module';
import { AdminController } from './admin.controller';
import { AdminResolver } from './admin.resolver';
import { AdminService } from './admin.service';

@Module({
  imports: [UserModel, CompanyModel, AuthModule, ConfigModule],
  controllers: [AdminController],
  providers: [AdminService, AdminResolver, GqlAuthGuard],
})
export class AdminModule {}
