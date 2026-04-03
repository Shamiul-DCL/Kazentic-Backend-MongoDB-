import {
    BadRequestException,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import * as argon from "argon2";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { AuthDto } from "@/modules/auth/dto";
import { ChangePasswordDto } from "@/modules/auth/dto/change-password.dto";
import { UsersService } from "@/modules/user/user.service";
import {
    AccessTokenPayload,
    RefreshTokenPayload,
} from "@/modules/auth/interfaces";
import { UserDocument } from "@/modules/user/entities/user.entity";
import { UserRole } from "@/modules/user/enums";

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {}

    async signIn(dto: AuthDto) {
        const normalizedEmail = dto.email.toLowerCase().trim();
        const user = await this.usersService.findAuthUserByEmail(normalizedEmail);

        if (!user) {
            throw new UnauthorizedException("Invalid email or password");
        }

        const passwordMatches = await argon.verify(user.password, dto.password);

        if (!passwordMatches) {
            throw new UnauthorizedException("Invalid email or password");
        }

        const tokens = await this.generateTokens(user);
        await this.usersService.updateRefreshTokenHash(user.id, tokens.refresh_token);

        return {
            user: user.toObject(),
            ...tokens,
        };
    }

    async refreshTokens(userId: string, refreshToken: string) {
        const user = await this.usersService.findAuthUserById(userId);

        if (!user || !user.hashedRefreshToken) {
            throw new UnauthorizedException("Access denied");
        }

        const refreshMatches = await argon.verify(
            user.hashedRefreshToken,
            refreshToken,
        );

        if (!refreshMatches) {
            throw new UnauthorizedException("Access denied");
        }

        const tokens = await this.generateTokens(user);
        await this.usersService.updateRefreshTokenHash(user.id, tokens.refresh_token);

        return {
            user: user.toObject(),
            ...tokens,
        };
    }

    async logout(userId: string) {
        await this.usersService.clearRefreshToken(userId);

        return {
            message: "Logged out successfully",
        };
    }

    async changePassword(userId: string, dto: ChangePasswordDto) {
        const user = await this.usersService.findAuthUserById(userId);

        if (!user) {
            throw new UnauthorizedException("User not found");
        }

        const passwordMatches = await argon.verify(user.password, dto.currentPassword);

        if (!passwordMatches) {
            throw new UnauthorizedException("Current password is incorrect");
        }

        const samePassword = await argon.verify(user.password, dto.newPassword);

        if (samePassword) {
            throw new BadRequestException(
                "New password must be different from the current password",
            );
        }

        await this.usersService.updatePasswordHash(user.id, dto.newPassword);

        return {
            message: "Password changed successfully. Please log in again.",
        };
    }

    private async generateTokens(user: UserDocument) {
        const accessPayload: AccessTokenPayload = {
            sub: user.id,
            email: user.email,
            role: user.role ?? UserRole.PERSONAL,
            type: "access",
        };

        const refreshPayload: RefreshTokenPayload = {
            sub: user.id,
            type: "refresh",
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(accessPayload, {
                secret: this.configService.get<string>("JWT_BEARER_SECRET"),
                expiresIn: "15m",
            }),
            this.jwtService.signAsync(refreshPayload, {
                secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
                expiresIn: "7d",
            }),
        ]);

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
            token_type: "Bearer",
            expires_in: 15 * 60,
        };
    }
}