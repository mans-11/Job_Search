import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { RoleEnum } from 'src/common/enums/user.enum';
import { CloudinaryService } from 'src/common/services/cloudinary/cloudinary.service';
import { CompanyRepository } from 'src/DB/repository/company.repository';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompanyService {
  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly cloudinaryService: CloudinaryService,
  ) { }

  async addCompany(userId: Types.ObjectId, dto: CreateCompanyDto) {
    const emailLower = dto.companyEmail.toLowerCase();
    const escapedName = dto.companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const exists = await this.companyRepository.findOne({
      filter: {
        deletedAt: null,
        $or: [
          { companyEmail: emailLower },
          { companyName: { $regex: `^${escapedName}$`, $options: 'i' } },
        ],
      },
    });

    if (exists) {
      throw new BadRequestException(
        'A company with this email or name already exists',
      );
    }

    const company = await this.companyRepository.create({
      data: [
        {
          ...dto,
          companyEmail: emailLower,
          createdBy: userId,
        } as any,
      ],
    });

    return { message: 'Company created successfully', company: company?.[0] };
  }

  async updateCompany(
    companyId: string,
    userId: Types.ObjectId,
    dto: UpdateCompanyDto,
  ) {
    const company = await this.findCompanyById(companyId);

    if (company.createdBy.toString() !== userId.toString()) {
      throw new ForbiddenException(
        'Only the company owner can update company data',
      );
    }

    const updateData: Record<string, any> = { ...dto };
    if (updateData.companyEmail) {
      updateData.companyEmail = updateData.companyEmail.toLowerCase();
    }

    const updated = await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $set: updateData },
    });

    return { message: 'Company updated successfully', company: updated };
  }

  async softDeleteCompany(
    companyId: string,
    userId: Types.ObjectId,
    userRole: RoleEnum,
  ) {
    const company = await this.findCompanyById(companyId);

    const isOwner = company.createdBy.toString() === userId.toString();
    const isAdmin = userRole === RoleEnum.ADMIN;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException(
        'Only the company owner or an admin can delete this company',
      );
    }

    await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $set: { deletedAt: new Date() } },
    });

    return { message: 'Company soft-deleted successfully' };
  }

  async getCompanyWithJobs(companyId: string) {
    const company = await this.findCompanyById(companyId, {
      populate: { path: 'jobs' },
    });
    return { company };
  }

  async searchByName(name: string) {
    if (!name?.trim()) {
      return { companies: [] };
    }
    const companies = await this.companyRepository.find({
      filter: {
        companyName: { $regex: name.trim(), $options: 'i' },
        deletedAt: null,
        bannedAt: null,
      },
    });
    return { companies };
  }

  async uploadLogo(
    companyId: string,
    userId: Types.ObjectId,
    file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');

    const company = await this.findOwnedCompany(companyId, userId);

    if (company.logo?.public_id) {
      await this.cloudinaryService.deleteImage(company.logo.public_id);
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      `job_search/company_logos/${companyId}`,
    );

    const updated = await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $set: { logo: result } },
    });

    return { message: 'Logo uploaded successfully', logo: updated?.logo };
  }

  async uploadCoverPic(
    companyId: string,
    userId: Types.ObjectId,
    file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');

    const company = await this.findOwnedCompany(companyId, userId);

    if (company.coverPic?.public_id) {
      await this.cloudinaryService.deleteImage(company.coverPic.public_id);
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      `job_search/company_covers/${companyId}`,
    );

    const updated = await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $set: { coverPic: result } },
    });

    return {
      message: 'Cover picture uploaded successfully',
      coverPic: updated?.coverPic,
    };
  }

  async deleteLogo(companyId: string, userId: Types.ObjectId) {
    const company = await this.findOwnedCompanyWithImage(companyId, userId, 'logo');
    await this.cloudinaryService.deleteImage(company.logo.public_id);
    await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $unset: { logo: '' } },
    });
    return { message: 'Logo deleted successfully' };
  }

  async deleteCoverPic(companyId: string, userId: Types.ObjectId) {
    const company = await this.findOwnedCompanyWithImage(companyId, userId, 'coverPic');
    await this.cloudinaryService.deleteImage(company.coverPic.public_id);
    await this.companyRepository.findOneAndUpdate({
      filter: { _id: companyId },
      update: { $unset: { coverPic: '' } },
    });
    return { message: 'Cover picture deleted successfully' };
  }

  private async findOwnedCompany(companyId: string, userId: Types.ObjectId) {
    const company = await this.findCompanyById(companyId);
    if (company.createdBy.toString() !== userId.toString()) {
      throw new ForbiddenException(
        'Only the company owner can perform this action',
      );
    }
    return company;
  }

  private async findOwnedCompanyWithImage(
    companyId: string,
    userId: Types.ObjectId,
    imageField: 'logo' | 'coverPic',
  ) {
    const company = await this.findOwnedCompany(companyId, userId);
    if (!company[imageField]?.public_id) {
      throw new BadRequestException(
        `No ${imageField === 'logo' ? 'logo' : 'cover picture'} to delete`,
      );
    }
    return company;
  }

  private async findCompanyById(companyId: string, options?: any) {
    const company = await this.companyRepository.findOne({
      filter: { _id: companyId, deletedAt: null },
      options,
    });
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }
}
