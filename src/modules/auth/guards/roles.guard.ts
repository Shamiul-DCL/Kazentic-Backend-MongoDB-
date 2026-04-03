import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC_KEY } from "@/modules/auth/decorators";
import { ROLES_KEY } from "@/modules/auth/decorators/roles.decorator";
import { UserRole } from "@/modules/user/enums";

type RequestWithUser = {
    user?: {
        role?: UserRole;
    };
};

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            return true;
        }

        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest<RequestWithUser>();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException("Authentication required");
        }

        if (!user.role) {
            throw new ForbiddenException("User role is missing");
        }

        if (!requiredRoles.includes(user.role)) {
            throw new ForbiddenException(
                "You do not have permission to access this resource",
            );
        }

        return true;
    }
}