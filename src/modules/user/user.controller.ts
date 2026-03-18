import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { authentication } from 'src/common/decorators/authentication.decorator';
import { RoleEnum } from 'src/common/enums/user.enum';
import { PasswordMatchPipe } from 'src/common/pipes/password.match.pipe';
import { multerOptions } from 'src/common/utils/multer/multer.config';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';


@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch('update')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  updateAccount(@Req() req: any, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.updateAccount(req.user._id, updateUserDto);
  }

  @Get('profile')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  getLoginUserData(@Req() req: any) {
    return this.userService.getLoginUserData(req.user._id);
  }

  @Get('profile/:id')
  getProfileData(@Param('id') id: string) {
    return this.userService.getProfileData(id);
  }

  @Patch('update-password')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  updatePassword(
    @Req() req: any,
    @Body(PasswordMatchPipe) updatePasswordDto: UpdatePasswordDto,
  ) {
    return this.userService.updatePassword(req.user._id, updatePasswordDto);
  }

  @Patch('profile-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadProfilePic(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.userService.uploadProfilePic(req.user._id, file);
  }

  @Patch('cover-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadCoverPic(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.userService.uploadCoverPic(req.user._id, file);
  }

  @Delete('profile-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  deleteProfilePic(@Req() req: any) {
    return this.userService.deleteProfilePic(req.user._id);
  }

  @Delete('cover-pic')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  deleteCoverPic(@Req() req: any) {
    return this.userService.deleteCoverPic(req.user._id);
  }

  @Delete('soft-delete')
  @authentication({ accessRoles: [RoleEnum.USER, RoleEnum.ADMIN] })
  softDeleteAccount(@Req() req: any) {
    return this.userService.softDeleteAccount(req.user._id);
  }
}
