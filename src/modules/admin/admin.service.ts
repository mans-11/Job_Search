import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, HCompanyDocument } from 'src/DB/models/company.model';
import { HUserDocument, User } from 'src/DB/models/user.model';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<HUserDocument>,
    @InjectModel(Company.name)
    private readonly companyModel: Model<HCompanyDocument>,
  ) { }

  async getAllData() {
    const [users, companies] = await Promise.all([
      this.userModel.find().lean(),
      this.companyModel.find().lean(),
    ]);
    return { users, companies };
  }


  async banUser(id: string) {
    const user = await this.userIsExist(id);
    if (user.bannedAt) throw new BadRequestException('User is already banned');

    user.bannedAt = new Date();
    await user.save();
    return { message: 'User banned successfully', user };
  }

  async unbanUser(id: string) {
    const user = await this.userIsExist(id);
    if (!user.bannedAt) throw new BadRequestException('User is not banned');

    user.bannedAt = null as any;
    await user.save();
    return { message: 'User unbanned successfully', user };
  }


  async banCompany(id: string) {
    const company = await this.companyIsExist(id);
    if (company.bannedAt) throw new BadRequestException('Company is already banned');

    company.bannedAt = new Date();
    await company.save();
    return { message: 'Company banned successfully', company };
  }

  async unbanCompany(id: string) {
    const company = await this.companyIsExist(id);
    if (!company.bannedAt) throw new BadRequestException('Company is not banned');

    company.bannedAt = null as any;
    await company.save();
    return { message: 'Company unbanned successfully', company };
  }



  async approveCompany(id: string) {
    const company = await this.companyIsExist(id);
    if (company.approvedByAdmin) throw new BadRequestException('Company is already approved');

    company.approvedByAdmin = true;
    await company.save();
    return { message: 'Company approved successfully', company };
  }


  private async userIsExist(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    if (user.bannedAt) throw new BadRequestException('User is already banned');
    return user;
  }

  private async companyIsExist(id: string) {
    const company = await this.companyModel.findById(id);
    if (!company) throw new NotFoundException('Company not found');
    if (company.bannedAt) throw new BadRequestException('Company is already banned');
    return company;
  }
}
