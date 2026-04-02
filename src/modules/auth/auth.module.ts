import { Module } from "@nestjs/common";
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

@Module({
    imports: [
        ConfigModule,
        JwtModule.register({}),
        PassportModule,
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
                    configService.get<string>("AUTH_LOGIN_THROTTLE_LIMIT") ?? "5"
                );
                const ttl = Number(
                    configService.get<string>("AUTH_LOGIN_THROTTLE_TTL_MS") ?? "60000"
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
    providers: [AuthService, JwtStrategy, RefreshJwtStrategy],
    exports: [AuthService],
})
export class AuthModule {}