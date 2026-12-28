import { rateLimit } from "express-rate-limit";

const options = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Bạn thao tác quá nhiều, thử lại sau 15 phút",
  },
};

export const apiLimiter = rateLimit({ ...options, limit: 3000 });

export const authLimiter = rateLimit({
  ...options,
  limit: 5,
  skipSuccessfulRequests: true,
});
