import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "path";
import * as dotenv from "dotenv";
import * as express from "express";
import { AppModule } from "@/src/app.module";

dotenv.config();

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.enableCors({
        origin: true,
        credentials: true,
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        }),
    );

    app.use(
        "/uploads",
        express.static(join(process.cwd(), "public", "uploads")),
    );

    await app.listen(parseInt(process.env.PORT as string, 10) || 5000);
}

bootstrap();