import { Module } from "@nestjs/common";
import { ConfigModule, ConfigType } from "@nestjs/config";
import { RedisModule } from "@nestjs-redis/client";
import redisConfig from "@/config/redis.config";

@Module({
    imports: [
        ConfigModule.forFeature(redisConfig),
        RedisModule.forRootAsync({
            imports: [ConfigModule.forFeature(redisConfig)],
            inject: [redisConfig.KEY],
            useFactory: (config: ConfigType<typeof redisConfig>) => ({
                options: {
                    url: config.url,
                },
            }),
        }),
    ],
    exports: [RedisModule],
})
export class RedisProviderModule {}