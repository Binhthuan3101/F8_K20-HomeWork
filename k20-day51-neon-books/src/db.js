import pg from "pg";
const { Pool } = pg;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "Thiếu biến môi trường DATABASE_URL. Hãy kiểm tra lại file .env",
  );
}
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
