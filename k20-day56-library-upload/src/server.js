import express from "express";
import "dotenv/config";
import pinoHttp from "pino-http";
import cookieParser from "cookie-parser";
import booksRoute from "./routes/book.route.js";
import authRoute from "./routes/auth.route.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import env from "./env.js";
import { UPLOADS_DIR } from "./middlewares/upload.js";
import { notFoundHandler } from "./middlewares/notFound.js";
const app = express();
app.use(
  pinoHttp({
    level: env.LOG_LEVEL,
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.body.password",
        "req.body.passwordHash",
        "req.body.refreshToken",
      ],
      remove: true,
    },
    customLogLevel(req, res, err) {
      if (err || res.statusCode >= 500) return "error";
      if (err.statusCode >= 400) return "warn";
      return "info";
    },
    customSuccessMessage(req, res) {
      return `${req.method} ${req.url} ${req.statusCode}`;
    },
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));
console.log(UPLOADS_DIR);

app.use("/auth", authRoute);
app.use("/books", booksRoute);
app.use(notFoundHandler);
app.use(errorHandler);
const PORT = env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
