import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { Request } from "express";
import {
    RefreshTokenPayload,
    RefreshTokenRequestUser,
} from "@/modules/auth/interfaces";

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(
    Strategy,
    "jwt-refresh",
) {
    constructor(config: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: config.get<string>("JWT_REFRESH_SECRET"),
            passReqToCallback: true,
        });
    }

    async validate(
        request: Request,
        payload: RefreshTokenPayload,
    ): Promise<RefreshTokenRequestUser> {
        if (payload.type !== "refresh") {
            throw new UnauthorizedException("Invalid refresh token");
        }

        const authorization = request.headers.authorization;
        const refreshToken = authorization?.replace(/^Bearer\s+/i, "")?.trim();

        if (!refreshToken) {
            throw new UnauthorizedException("Refresh token is missing");
        }

        return {
            ...payload,
            refreshToken,
        };
    }
}