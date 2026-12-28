import express from "express";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import productRoute from "./routes/product.route.js";
import authRoute from "./routes/auth.route.js";
import { errorHanlder, notFound } from "./middleware/error.js";
import { logger } from "./logger.js";
import env from "./env.js";
import helmet from "helmet";
import cors from "cors";
import { apiLimiter } from "./middleware/rate-limit.js";

const app = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req: (req) => ({ method: req.method, url: req.url }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  }),
);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static("public"));
app.use(apiLimiter);
app.use("/auth", authRoute);
app.use("/products", productRoute);

app.use(notFound);
app.use(errorHanlder);

app.listen(env.PORT, () => {
  logger.info("server is running on http://localhost:8080");
});
