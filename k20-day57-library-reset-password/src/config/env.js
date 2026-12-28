import z from "zod";
import "dotenv/config";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  LOG_LEVEL: z
    .enum(["debug", "info", "warn", "error", "fatal", "trace"])
    .default("info"),
  PORT: z.coerce.number().int().positive().default(8080),
  DATABASE_URL: z
    .string()
    .startsWith("postgres")
    .min(1, "DATABASE_URL là bắt buộc"),
  JWT_SECRET: z.string().min(32, "Khóa bí mật có ít nhất 32 ký tự"),
  SMTP_HOST: z.string().min(1, "SMTP_HOST là bắt buộc"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().min(1, "SMTP_USER là bắt buộc"),
  SMTP_PASS: z.string().min(1, "SMTP_PASS là bắt buộc"),
  MAIL_FROM: z.string().min(1, "MAIL_FORM là bắt buộc"),
  APP_URL: z
    .string()
    .url("APP_URL phải là URL hợp lệ")
    .default("http://localhost:8080"),
  CLIENT_URL: z
    .string()
    .url("CLIENT_URL phải là URL hợp lệ")
    .default("http://localhost:5173"),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error(
    "Cấu hình .env không hợp lệ:\n" + z.prettifyError(result.error),
  );
  process.exit(1);
}

const env = result.data;
export default env;
