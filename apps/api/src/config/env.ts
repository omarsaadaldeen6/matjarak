import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    WEB_URL: z.url().default("http://localhost:3000"),
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((value) =>
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    DIRECT_URL: z.string().min(1, "DIRECT_URL is required"),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(600),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
    MAIL_DRIVER: z.enum(["console", "smtp"]).default("console"),
    MAIL_FROM: z.string().default("Matjarak <no-reply@matjarak.local>"),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().optional(),
    SMTP_SECURE: z
      .string()
      .optional()
      .transform((value) => value === "true"),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    ENABLE_DOCS: z
      .string()
      .optional()
      .transform((value) => value !== "false"),
    SEED_SUPER_ADMIN_EMAIL: z.string().optional(),
    SEED_SUPER_ADMIN_PASSWORD: z.string().optional(),
    SEED_SUPER_ADMIN_NAME: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV === "production" && value.MAIL_DRIVER !== "smtp") {
      ctx.addIssue({
        code: "custom",
        path: ["MAIL_DRIVER"],
        message: "SMTP mail driver is required in production",
      });
    }
    if (value.MAIL_DRIVER === "smtp") {
      for (const key of ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD"] as const) {
        if (!value[key]) {
          ctx.addIssue({ code: "custom", path: [key], message: `${key} is required when SMTP is enabled` });
        }
      }
    }
  });

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid API environment configuration:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".") || "env"}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
export const accessTokenTtlMs = env.ACCESS_TOKEN_TTL_SECONDS * 1000;
export const refreshTokenTtlMs = env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;