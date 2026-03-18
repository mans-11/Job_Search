import { Injectable } from '@nestjs/common';
import {
  CreateOptions,
  HydratedDocument,
  Model,
  MongooseUpdateQueryOptions,
  PopulateOptions,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';

@Injectable()
export class DatabaseRepository<TDocument> {
  constructor(protected readonly model: Model<TDocument>) { }

  async create({
    data,
    options,
  }: {
    data: Partial<TDocument>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<TDocument>[] | undefined> {
    return await this.model.create(data as never[], options);
  }

  async find({
    filter,
    select = {},
    options = {},
  }: {
    filter?: QueryFilter<TDocument>;
    select?: ProjectionType<TDocument> | null;
    options?: QueryOptions<TDocument>;
  }) {
    const query = this.model.find(filter ?? {}).select(select ?? {});

    if (options.populate) {
      query.populate(options.populate as PopulateOptions | PopulateOptions[]);
    }

    if (options.limit !== undefined) {
      query.limit(options.limit);
    }

    if (options.skip !== undefined) {
      query.skip(options.skip);
    }

    if (options.sort) {
      query.sort(options.sort);
    }

    return await query.exec();
  }

  async paginate({
    filter = {},
    select = {},
    options = {},
    page = 1,
    size = 5,
  }: {
    filter?: QueryFilter<TDocument>;
    select?: ProjectionType<TDocument> | null;
    options?: QueryOptions<TDocument>;
    page?: number;
    size?: number;
  }) {
    const currentPage = Math.floor(page < 1 ? 1 : page);
    const limit = Math.floor(size < 1 || !size ? 5 : size);
    const skip = (currentPage - 1) * limit;

    const docCount = await this.model.countDocuments(filter);
    const pages = Math.ceil(docCount / limit);

    const results = await this.find({
      filter,
      select,
      options: {
        ...options,
        limit,
        skip,
      },
    });

    return {
      docCount,
      pages,
      limit,
      currentPage,
      results,
    };
  }

  async findOne({
    filter,
    select,
    options,
  }: {
    filter?: QueryFilter<TDocument>;
    select?: ProjectionType<TDocument> | null;
    options?: QueryOptions<TDocument> | null;
  }) {
    const doc = this.model.findOne(filter ?? {}).select(select ?? {});

    if (options?.populate) {
      doc.populate(options.populate as PopulateOptions | PopulateOptions[]);
    }

    if (options?.sort) {
      doc.sort(options.sort);
    }

    return await doc.exec();
  }

  async findOneAndUpdate({
    filter,
    update,
    select,
    options,
  }: {
    filter: QueryFilter<TDocument>;
    update: UpdateQuery<TDocument>;
    select?: ProjectionType<TDocument> | null;
    options?: QueryOptions<TDocument> | null;
  }) {
    const doc = this.model
      .findOneAndUpdate(
        filter,
        {
          ...update,
          $inc: {
            ...(update.$inc ?? {}),
            __v: 1,
          },
        },
        {
          new: true,
          ...(options ?? {}),
        },
      )
      .select(select ?? {});

    if (options?.populate) {
      doc.populate(options.populate as PopulateOptions | PopulateOptions[]);
    }

    return await doc.exec();
  }

  async findById({
    id,
    select,
    options,
  }: {
    id: string;
    select?: ProjectionType<TDocument> | null;
    options?: QueryOptions<TDocument> | null;
  }) {
    const doc = this.model.findById(id).select(select ?? {});

    if (options?.populate) {
      doc.populate(options.populate as PopulateOptions | PopulateOptions[]);
    }

    return await doc.exec();
  }

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TDocument>;
    update: UpdateQuery<TDocument>;
    options?: MongooseUpdateQueryOptions<TDocument> | null;
  }) {
    const u = update as UpdateQuery<TDocument> & Record<string, unknown>;

    const hasOperators = Object.keys(u).some((key) => key.startsWith('$'));

    const finalUpdate = (
      hasOperators ? { ...u } : { $set: { ...u } }
    ) as UpdateQuery<TDocument> & {
      $inc?: Record<string, number>;
    };

    finalUpdate.$inc = {
      ...(finalUpdate.$inc ?? {}),
      __v: 1,
    };

    return await this.model.updateOne(
      filter,
      finalUpdate,
      options ?? undefined,
    );
  }

  async deleteOne({ filter }: { filter: QueryFilter<TDocument> }) {
    return await this.model.deleteOne(filter);
  }

  async findByIdAndDelete({ id }: { id: string }) {
    return await this.model.findByIdAndDelete(id);
  }
}
