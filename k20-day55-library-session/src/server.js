import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import booksRoute from "./routes/book.route.js";
import authRoute from "./routes/auth.route.js";
import { errorHandler } from "./middlewares/errorHandler.js";
const app = express();
app.use(cookieParser());
app.use(express.json());
app.use("/auth", authRoute);
app.use("/books", booksRoute);
app.use(errorHandler);
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
