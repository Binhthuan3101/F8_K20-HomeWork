import rateLimit from "express-rate-limit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export const globalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Quá nhiều yêu cầu, vui lòng thử lại sau: 15 phút" });
  },
});

export const authFailedLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  max: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      message:
        "Đăng nhập hoặc đăng ký thất bại quá nhiều lần, thử lại sau 15 phút",
    });
  },
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res
      .status(429)
      .json({
        message:
          "Bạn đã yêu cầu đặt lại mật khẩu quá nhiều lần, vui lòng thử lại sau 15 phút",
      });
  },
});
