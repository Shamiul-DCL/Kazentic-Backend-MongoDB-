import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { RedisModule, RedisToken } from "@nestjs-redis/client";
import { RedisThrottlerStorage } from "@nestjs-redis/throttler-storage";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy, RefreshJwtStrategy } from "./strategy";
import { UsersModule } from "../user/user.module";
import { JwtAuthGuard, RolesGuard } from "./guards";

@Module({
    imports: [
        ConfigModule,
        PassportModule.register({
            defaultStrategy: "jwt",
        }),
        JwtModule.register({}),
        UsersModule,
        ThrottlerModule.forRootAsync({
            imports: [
                ConfigModule,
                RedisModule.forRootAsync({
                    imports: [ConfigModule],
                    inject: [ConfigService],
                    useFactory: (configService: ConfigService) => {
                        const redisUrl = configService.get<string>("REDIS_URL");

                        if (!redisUrl) {
                            throw new Error("REDIS_URL is not defined in .env");
                        }

                        return {
                            options: {
                                url: redisUrl,
                            },
                        };
                    },
                }),
            ],
            inject: [ConfigService, RedisToken()],
            useFactory: (configService: ConfigService, redis: any) => {
                const limit = Number(
                    configService.get<string>("AUTH_LOGIN_THROTTLE_LIMIT") ?? "5",
                );
                const ttl = Number(
                    configService.get<string>("AUTH_LOGIN_THROTTLE_TTL_MS") ?? "60000",
                );

                return {
                    throttlers: [
                        {
                            name: "default",
                            limit,
                            ttl,
                        },
                    ],
                    storage: new RedisThrottlerStorage(redis),
                };
            },
        }),
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        JwtStrategy,
        RefreshJwtStrategy,
        JwtAuthGuard,
        RolesGuard,
        {
            provide: APP_GUARD,
            useExisting: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useExisting: RolesGuard,
        },
    ],
    exports: [AuthService],
})
export class AuthModule {}