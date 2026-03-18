import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Application, HApplicationDocument } from '../models/application.model';
import { DatabaseRepository } from './main-repository';

@Injectable()
export class ApplicationRepository extends DatabaseRepository<HApplicationDocument> {
  constructor(
    @InjectModel(Application.name)
    private readonly applicationModel: Model<HApplicationDocument>,
  ) {
    super(applicationModel);
  }
}
