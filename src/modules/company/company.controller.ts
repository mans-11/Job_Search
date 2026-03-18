import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { authentication } from 'src/common/decorators/authentication.decorator';
import { RoleEnum } from 'src/common/enums/user.enum';
import { multerOptions } from 'src/common/utils/multer/multer.config';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) { }

  @Post()
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  addCompany(@Req() req: any, @Body() dto: CreateCompanyDto) {
    return this.companyService.addCompany(req.user._id, dto);
  }

  @Patch(':id')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  updateCompany(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.companyService.updateCompany(id, req.user._id, dto);
  }

  @Delete(':id')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  softDeleteCompany(@Param('id') id: string, @Req() req: any) {
    return this.companyService.softDeleteCompany(id, req.user._id, req.user.role);
  }

  @Get('search')
  searchByName(@Query('name') name: string) {
    return this.companyService.searchByName(name || '');
  }

  @Get(':id')
  getCompanyWithJobs(@Param('id') id: string) {
    return this.companyService.getCompanyWithJobs(id);
  }

  @Patch(':id/logo')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadLogo(
    @Param('id') id: string,
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.companyService.uploadLogo(id, req.user._id, file);
  }

  @Patch(':id/cover-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadCoverPic(
    @Param('id') id: string,
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.companyService.uploadCoverPic(id, req.user._id, file);
  }

  @Delete(':id/logo')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  deleteLogo(@Param('id') id: string, @Req() req: any) {
    return this.companyService.deleteLogo(id, req.user._id);
  }

  @Delete(':id/cover-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  deleteCoverPic(@Param('id') id: string, @Req() req: any) {
    return this.companyService.deleteCoverPic(id, req.user._id);
  }
}
