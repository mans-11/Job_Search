export interface ICreateUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  mobileNumber?: string;
  role: string;
  gender: string;
  provider: string;
}
