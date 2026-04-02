import { registerAs } from "@nestjs/config";

function buildRedisUrl(): string {
    const directUrl = process.env.REDIS_URL?.trim();

    if (directUrl) {
        return directUrl;
    }

    const host = process.env.REDIS_HOST ?? "localhost";
    const port = Number(process.env.REDIS_PORT ?? 6379);
    const password = process.env.REDIS_PASSWORD?.trim();

    if (password) {
        return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
    }

    return `redis://${host}:${port}`;
}

export default registerAs("redis", () => ({
    url: buildRedisUrl(),
}));