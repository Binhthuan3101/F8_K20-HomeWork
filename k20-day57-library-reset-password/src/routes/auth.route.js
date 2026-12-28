import { Router } from "express";
import bcrypt from "bcrypt";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db/index.js";
import { refreshTokens, resetTokens, users } from "../db/schema.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../schemas/auth.schema.js";
import {
  generateRefreshToken,
  generateResetToken,
  getRefreshCookieOptions,
  hashToken,
  REFRESH_COOKIE_NAME,
  signAccessToken,
} from "../utils/token.js";
import { sendResetPasswordEmail, sendWelcomeEmail } from "../email/mailer.js";
import {
  authFailedLimiter,
  forgotPasswordLimiter,
} from "../middlewares/rateLimit.js";
import env from "../config/env.js";

const router = Router();

router.post(
  "/register",
  authFailedLimiter,
  validate(registerSchema, "body"),
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email.trim().toLowerCase();

      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, normalizedEmail));
      if (existing) {
        return res.status(409).json({ message: "Email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const [created] = await db
        .insert(users)
        .values({ email: normalizedEmail, passwordHash, role: "reader" })
        .returning({
          id: users.id,
          email: users.email,
          role: users.role,
          createdAt: users.createdAt,
        });
      sendWelcomeEmail(created.email).catch((err) => {
        req.log?.error(
          { err, email: created.email },
          "Gửi email đăng ký thất bại",
        );
      });
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  },
);

router.post(
  "/login",
  authFailedLimiter,
  validate(loginSchema, "body"),
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email.trim().toLowerCase();

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, normalizedEmail));
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const accessToken = await signAccessToken(user);

      const { rawToken, expiresAt, tokenHash } = generateRefreshToken();
      await db.insert(refreshTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt,
      });
      res.cookie(REFRESH_COOKIE_NAME, rawToken, getRefreshCookieOptions());
      return res.json({ accessToken });
    } catch (error) {
      return next(error);
    }
  },
);

router.post("/refresh", async (req, res, next) => {
  const clearOpts = { path: "/auth" };
  try {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== "string") {
      res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
      return res.status(401).json({ message: "Refresh token không hợp lệ" });
    }

    const tokenHash = hashToken(rawToken);
    const now = new Date();
    const [existing] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.tokenHash, tokenHash),
          gt(refreshTokens.expiresAt, now),
        ),
      );
    if (!existing) {
      res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
      return res
        .status(401)
        .json({ message: "Refresh token không hợp lệ hoặc đã kết thúc" });
    }

    const [user] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, existing.userId));
    if (!user) {
      await db.delete(refreshTokens).where(eq(refreshTokens.id, existing.id));
      res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
      return res.status(401).json({ message: "Unauthorized" });
    }

    await db.delete(refreshTokens).where(eq(refreshTokens.id, existing.id));
    const nextSession = generateRefreshToken();
    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash: nextSession.tokenHash,
      expiresAt: nextSession.expiresAt,
    });

    const accessToken = await signAccessToken(user);
    res.cookie(
      REFRESH_COOKIE_NAME,
      nextSession.rawToken,
      getRefreshCookieOptions(),
    );
    return res.json({ accessToken });
  } catch (error) {
    return next(error);
  }
});

router.post("/logout", async (req, res, next) => {
  const clearOpts = { path: "/auth" };
  try {
    const rawToken = req?.cookies?.[REFRESH_COOKIE_NAME];
    if (rawToken && typeof rawToken === "string") {
      await db
        .delete(refreshTokens)
        .where(eq(refreshTokens.tokenHash, hashToken(rawToken)));
    }
    res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  async (req, res, next) => {
    const genericMessage = {
      message: "Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi",
    };
    try {
      const { email } = req.body;
      console.log(email);

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email));
      if (!user) {
        return res.status(200).json(genericMessage);
      }

      const { rawToken, tokenHash, expiresAt } = generateResetToken();
      await db.transaction(async (tx) => {
        await tx
          .delete(resetTokens)
          .where(eq(resetTokens.userId, user.id))
          .returning();
        await tx
          .insert(resetTokens)
          .values({ userId: user.id, tokenHash, expiresAt })
          .returning();
      });

      const resetUrl = `${env.APP_URL}/reset-password.html?token=${encodeURIComponent(rawToken)}`;
      sendResetPasswordEmail(user.email, resetUrl).catch((err) => {
        req.log?.error(
          { err, email: user.email },
          "Gửi email đặt lại mật khẩu thất bại",
        );
      });
      return res.status(200).json(genericMessage);
    } catch (error) {
      return next(error);
    }
  },
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  async (req, res, next) => {
    try {
      const { token, password } = req.body;
      const tokenHash = hashToken(token);
      const now = new Date();
      const [record] = await db
        .select()
        .from(resetTokens)
        .where(eq(resetTokens.tokenHash, tokenHash));
      if (!record) {
        return res.status(400).json({
          message: "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.",
        });
      }
      const passwordHash = await bcrypt.hash(password, 10);

      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({ passwordHash })
          .where(eq(users.id, record.userId));
        await tx
          .delete(resetTokens)
          .where(eq(resetTokens.userId, record.userId));
        await tx
          .delete(refreshTokens)
          .where(eq(refreshTokens.userId, record.userId));
      });

      return res.status(200).json({ message: "Đật lại mật khẩu thành công" });
    } catch (error) {
      return next(error);
    }
  },
);

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const userId = Number(req.user.id);
    if (!Number.isSafeInteger(userId)) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId));
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    return res.json(user);
  } catch (error) {
    return next(error);
  }
});

export default router;
