import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { CloudinaryService } from 'src/common/services/cloudinary/cloudinary.service';
import { compare } from 'src/common/utils/hashing/hash';
import { HTokenDocument } from 'src/DB/models/token.model';
import { TokenRepository } from 'src/DB/repository/token-repository';
import { UserRepository } from 'src/DB/repository/user.repository';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly cloudinaryService: CloudinaryService,
    private readonly tokenRepository: TokenRepository,
  ) { }

  async updateAccount(userId: Types.ObjectId, updateUserDto: UpdateUserDto) {
    const user = await this.checkUserAccess(userId);

    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.gender) user.gender = updateUserDto.gender;
    if (updateUserDto.DOB) user.DOB = updateUserDto.DOB;
    if (updateUserDto.mobileNumber) user.mobileNumber = updateUserDto.mobileNumber;

    await user.save();
    return { message: 'Account updated successfully', user };
  }

  async getLoginUserData(userId: Types.ObjectId) {
    const user = await this.checkUserAccess(userId);
    return { user: JSON.parse(JSON.stringify(user)) };
  }

  async getProfileData(profileId: string) {
    const user = await this.checkUserAccess(new Types.ObjectId(profileId));
    const decryptedUser = JSON.parse(JSON.stringify(user));
    return {
      userName: decryptedUser.username || `${decryptedUser.firstName} ${decryptedUser.lastName}`,
      mobileNumber: decryptedUser.mobileNumber,
      profilePic: decryptedUser.profilePic,
      coverPic: decryptedUser.coverPic,
    };
  }

  async updatePassword(userId: Types.ObjectId, updatePasswordDto: UpdatePasswordDto) {
    const { oldPassword, newPassword } = updatePasswordDto;
    const user = await this.checkUserAccess(userId);

    if (user.provider !== 'system') {
      throw new BadRequestException('Password update is only available for system accounts');
    }

    const isMatch = await compare(oldPassword, user.password);
    if (!isMatch) throw new BadRequestException('Incorrect old password');

    user.password = newPassword;
    user.changeCredentialTime = new Date();
    await user.save();

    await this.revokeAllUserTokens(userId);

    return { message: 'Password updated successfully' };
  }

  async uploadProfilePic(userId: Types.ObjectId, file: Express.Multer.File) {
    const user = await this.checkUserAccess(userId);

    if (user.profilePic?.public_id) {
      await this.cloudinaryService.deleteImage(user.profilePic.public_id);
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      `job_search/users/${userId}/profile_pics`,
    );

    user.profilePic = result;
    await user.save();
    return { message: 'Profile picture uploaded successfully', profilePic: user.profilePic };
  }

  async uploadCoverPic(userId: Types.ObjectId, file: Express.Multer.File) {
    const user = await this.checkUserAccess(userId);

    if (user.coverPic?.public_id) {
      await this.cloudinaryService.deleteImage(user.coverPic.public_id);
    }

    const result = await this.cloudinaryService.uploadImage(
      file,
      `job_search/users/${userId}/cover_pics`,
    );
    user.coverPic = result;
    await user.save();

    return { message: 'Cover picture uploaded successfully', coverPic: user.coverPic };
  }

  async deleteProfilePic(userId: Types.ObjectId) {
    const user = await this.checkUserAccess(userId);
    if (!user.profilePic?.public_id) throw new BadRequestException('Profile image not found');
    await this.cloudinaryService.deleteImage(user.profilePic.public_id);
    (user.profilePic as any) = undefined;
    await user.save();
    return { message: 'Profile picture deleted successfully' };
  }

  async deleteCoverPic(userId: Types.ObjectId) {
    const user = await this.checkUserAccess(userId);
    if (!user.coverPic?.public_id) throw new BadRequestException('No cover picture to delete');
    await this.cloudinaryService.deleteImage(user.coverPic.public_id);
    (user.coverPic as any) = undefined;
    await user.save();
    return { message: 'Cover picture deleted successfully' };
  }

  async softDeleteAccount(userId: Types.ObjectId) {
    const user = await this.checkUserAccess(userId);
    user.deletedAt = new Date();
    await user.save();

    await this.revokeAllUserTokens(userId);

    return { message: 'Account soft deleted successfully' };
  }

  private async checkUserAccess(userId: Types.ObjectId) {
    const user = await this.userRepository.findOne({
      filter: { _id: userId, deletedAt: null },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async revokeAllUserTokens(userId: Types.ObjectId): Promise<void> {
    const tokens: HTokenDocument[] = await this.tokenRepository.find({
      filter: { userId, isValid: true },
    }) as HTokenDocument[];

    if (!tokens?.length) return;

    await Promise.all(
      tokens.map((t) => {
        t.isValid = false;
        return t.save();
      }),
    );
  }
}
