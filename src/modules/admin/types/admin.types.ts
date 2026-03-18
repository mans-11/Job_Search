import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserType {
  @Field(() => ID)
  _id: string;

  @Field({ nullable: true })
  firstName: string;

  @Field({ nullable: true })
  lastName: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  role: string;

  @Field({ nullable: true })
  mobilePhone: string;

  @Field({ nullable: true })
  gender: string;

  @Field({ nullable: true })
  bannedAt: string;

  @Field({ nullable: true })
  deletedAt: string;

  @Field({ nullable: true })
  isConfirmed: boolean;
}

@ObjectType()
export class CompanyType {
  @Field(() => ID)
  _id: string;

  @Field({ nullable: true })
  companyName: string;

  @Field({ nullable: true })
  companyEmail: string;

  @Field({ nullable: true })
  industry: string;

  @Field({ nullable: true })
  description: string;

  @Field({ nullable: true })
  address: string;

  @Field({ nullable: true })
  numberOfEmployees: string;

  @Field({ nullable: true })
  approvedByAdmin: boolean;

  @Field({ nullable: true })
  bannedAt: string;

  @Field({ nullable: true })
  deletedAt: string;
}

@ObjectType()
export class AllDataType {
  @Field(() => [UserType])
  users: UserType[];

  @Field(() => [CompanyType])
  companies: CompanyType[];
}
