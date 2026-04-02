import {
    Body,
    Controller,
    HttpCode,
    HttpStatus,
    Post,
    UseGuards,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { AuthService } from "@/modules/auth/auth.service";
import { AuthDto } from "@/modules/auth/dto";
import { ValidationPipe } from "@/common/pipes/validation.pipe";

@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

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
}