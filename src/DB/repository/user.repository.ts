import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HUserDocument, User } from '../models/user.model';
import { DatabaseRepository } from './main-repository';

@Injectable()
export class UserRepository extends DatabaseRepository<HUserDocument> {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<HUserDocument>,
  ) {
    super(userModel);
  }
}
