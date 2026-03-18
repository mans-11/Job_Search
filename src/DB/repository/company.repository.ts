import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, HCompanyDocument } from '../models/company.model';
import { DatabaseRepository } from './main-repository';

@Injectable()
export class CompanyRepository extends DatabaseRepository<HCompanyDocument> {
  constructor(
    @InjectModel(Company.name)
    private readonly companyModel: Model<HCompanyDocument>,
  ) {
    super(companyModel);
  }
}
