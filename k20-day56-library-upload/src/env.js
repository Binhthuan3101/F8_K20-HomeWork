import z from "zod";
import "dotenv/config";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("production"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  PORT: z.coerce.number().int().default(8080),
  DATABASE_URL: z.string().startsWith("postgres"),
  JWT_SECRET: z.string().min(32, "Khóa bí mật có ít nhất 32 ký tự"),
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
