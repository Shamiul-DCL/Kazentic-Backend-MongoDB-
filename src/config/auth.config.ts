import { registerAs } from "@nestjs/config";

export default registerAs("auth", () => ({
    accessTokenSecret: process.env.JWT_BEARER_SECRET ?? "",
    refreshTokenSecret: process.env.JWT_REFRESH_SECRET ?? "",
    accessTokenTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? "7d",
    loginThrottleLimit: Number(process.env.AUTH_LOGIN_THROTTLE_LIMIT ?? 5),
    loginThrottleTtlMs: Number(process.env.AUTH_LOGIN_THROTTLE_TTL_MS ?? 60000),
}));