import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { UsersService } from "@/modules/user/user.service";
import {
    AccessTokenPayload,
    AuthenticatedUser,
} from "@/modules/auth/interfaces";
import { UserRole } from "@/modules/user/enums";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
    constructor(
        config: ConfigService,
        private readonly usersService: UsersService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.get<string>("JWT_BEARER_SECRET"),
        });
    }

    async validate(payload: AccessTokenPayload): Promise<AuthenticatedUser> {
        if (payload.type !== "access") {
            throw new UnauthorizedException("Invalid access token");
        }

        const user = await this.usersService.findOneBy({
            where: { id: payload.sub },
        });

        if (!user) {
            throw new UnauthorizedException("User no longer exists");
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role ?? UserRole.PERSONAL,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            picture: user.picture,
            teamName: user.teamName,
            organizationName: user.organizationName,
        };
    }
}