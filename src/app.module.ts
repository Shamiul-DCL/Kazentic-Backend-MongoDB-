import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import global_config from "@/config/global_config";
import { MongoDatabaseProviderModule } from "@/providers/database/mongodb/provider.module";
import { UsersModule } from "@/modules/user/user.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { EmailModule } from "./modules/email/email.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [global_config],
        }),
        MongoDatabaseProviderModule,
        UsersModule,
        AuthModule,
        EmailModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}