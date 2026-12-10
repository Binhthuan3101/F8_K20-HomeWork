import "dotenv/config";
import express from "express";
import bookRouter from "./router/book.route.js";
const app = express();
app.use(express.json());
console.log(process.env.DATABASE_URL);
app.use("/books", bookRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Lỗi hệ thống" });
});
app.listen(8080, () => {
  console.log("Server is running on http://localhost:8080");
});
