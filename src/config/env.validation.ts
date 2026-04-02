import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),

    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

    JWT_BEARER_SECRET: z.string().min(1, "JWT_BEARER_SECRET is required"),
    JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"),
    JWT_ACCESS_TTL: z.string().optional(),
    JWT_REFRESH_TTL: z.string().optional(),

    REDIS_URL: z.string().optional(),
    REDIS_HOST: z.string().optional(),
    REDIS_PORT: z.coerce.number().int().positive().optional(),
    REDIS_PASSWORD: z.string().optional(),

    AUTH_LOGIN_THROTTLE_LIMIT: z.coerce.number().int().positive().default(5),
    AUTH_LOGIN_THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60000),

    ENABLE_SWAGGER: z.enum(["yes", "no"]).optional(),
    CORS_ORIGIN: z.string().optional(),

    MAIL_IMAP_USER: z.string().optional(),
    MAIL_IMAP_PASSWORD: z.string().optional(),
    MAIL_IMAP_HOST: z.string().optional(),
    MAIL_IMAP_PORT: z.coerce.number().int().positive().optional(),
    MAIL_IMAP_TLS: z.enum(["yes", "no"]).optional(),
    MAIL_IMAP_AUTH_TIMEOUT_MS: z.coerce.number().int().positive().optional(),

    user: z.string().optional(),
    password: z.string().optional(),
});

export function validateEnv(config: Record<string, unknown>) {
    const result = envSchema.safeParse(config);

    if (!result.success) {
        const message = result.error.issues
            .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
            .join("\n");

        throw new Error(`Environment validation failed:\n${message}`);
    }

    if (!result.data.REDIS_URL && !result.data.REDIS_HOST) {
        throw new Error(
            "Environment validation failed:\n- Provide REDIS_URL or REDIS_HOST",
        );
    }

    return result.data;
}