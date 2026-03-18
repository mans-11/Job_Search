import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Reflector } from '@nestjs/core';
import { JwtServiceCustom } from 'src/common/services/jwt/jwt.service';
import { RoleEnum } from 'src/common/enums/user.enum';

export const GQL_ROLES_KEY = 'gqlRoles';

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtServiceCustom: JwtServiceCustom,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gqlCtx = GqlExecutionContext.create(context);
    const req = gqlCtx.getContext().req;

    const roles = this.reflector.getAllAndOverride<RoleEnum[]>(GQL_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const authorization = req?.headers?.authorization;
    if (!authorization)
      throw new UnauthorizedException('Missing authorization header');

    try {
      const { user } = await this.jwtServiceCustom.decodedToken({ authorization });

      if (roles?.length && !roles.includes(user.role))
        throw new UnauthorizedException('Forbidden: Insufficient privileges');

      req.user = user;
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
