import { readFileSync } from "node:fs";
import { pool } from "./db.js";

const file = process.argv[2];

if (!file) {
  console.error(
    "Thiếu đường dẫn file SQL. Ví dụ: node src/run-sql.js src/setup.sql",
  );
  process.exit(1);
}

try {
  await pool.query(readFileSync(file, "utf8"));
  console.log("Đã chạy", file);
} finally {
  await pool.end();
}
