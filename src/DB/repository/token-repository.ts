import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HTokenDocument, Token } from '../models/token.model';
import { DatabaseRepository } from './main-repository';

@Injectable()
export class TokenRepository extends DatabaseRepository<HTokenDocument> {
  constructor(
    @InjectModel(Token.name)
    private readonly tokenModel: Model<HTokenDocument>,
  ) {
    super(tokenModel);
  }
}
