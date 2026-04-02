import { registerAs } from "@nestjs/config";

export default registerAs("email", () => ({
    imap: {
        user: process.env.MAIL_IMAP_USER ?? process.env.user ?? "",
        password: process.env.MAIL_IMAP_PASSWORD ?? process.env.password ?? "",
        host: process.env.MAIL_IMAP_HOST ?? "imap.gmail.com",
        port: Number(process.env.MAIL_IMAP_PORT ?? 993),
        tls: (process.env.MAIL_IMAP_TLS ?? "yes") === "yes",
        authTimeoutMs: Number(process.env.MAIL_IMAP_AUTH_TIMEOUT_MS ?? 10000),
    },
}));