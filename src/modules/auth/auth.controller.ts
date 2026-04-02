import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { AuthService } from "@/modules/auth/auth.service";
import { AuthDto } from "@/modules/auth/dto";
import { ChangePasswordDto } from "@/modules/auth/dto/change-password.dto";
import { ValidationPipe } from "@/common/pipes/validation.pipe";
import { GetCurrentUser, Public } from "@/modules/auth/decorators";
import { RefreshTokenGuard } from "@/modules/auth/guards";
import {
    AuthenticatedUser,
    RefreshTokenRequestUser,
} from "@/modules/auth/interfaces";

@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @HttpCode(HttpStatus.OK)
    @UseGuards(ThrottlerGuard)
    @Throttle({
        default: {
            limit: 5,
            ttl: 60000,
        },
    })
    @Post("login")
    login(@Body(new ValidationPipe()) dto: AuthDto) {
        return this.authService.signIn(dto);
    }

    @Get("me")
    me(@GetCurrentUser() user: AuthenticatedUser) {
        return user;
    }

    @Public()
    @HttpCode(HttpStatus.OK)
    @UseGuards(RefreshTokenGuard)
    @Post("refresh")
    refresh(@Req() req: Request & { user: RefreshTokenRequestUser }) {
        return this.authService.refreshTokens(
            req.user.sub,
            req.user.refreshToken,
        );
    }

    @HttpCode(HttpStatus.OK)
    @Post("logout")
    logout(@GetCurrentUser("id") userId: string) {
        return this.authService.logout(userId);
    }

    @HttpCode(HttpStatus.OK)
    @Post("change-password")
    changePassword(
        @GetCurrentUser("id") userId: string,
        @Body(new ValidationPipe()) dto: ChangePasswordDto,
    ) {
        return this.authService.changePassword(userId, dto);
    }
}