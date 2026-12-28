import express from "express";
import path from "path";
import "dotenv/config";
import pinoHttp from "pino-http";
import cookieParser from "cookie-parser";
import booksRoute from "./routes/book.route.js";
import authRoute from "./routes/auth.route.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import env from "./config/env.js";
import { UPLOADS_DIR } from "./middlewares/upload.js";
import { notFoundHandler } from "./middlewares/notFound.js";
import helmet from "helmet";
import cors from "cors";
import { globalLimiter } from "./middlewares/rateLimit.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);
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
      if (err?.statusCode >= 400) return "warn";
      return "info";
    },
    customSuccessMessage(req, res) {
      return `${req.method} ${req.url} ${req.statusCode}`;
    },
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(globalLimiter);
app.use(express.static(path.resolve(process.cwd(), "public")));
app.use("/uploads", express.static(UPLOADS_DIR));

app.use("/auth", authRoute);
app.use("/books", booksRoute);
app.use(notFoundHandler);
app.use(errorHandler);
const PORT = env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
