import { Router } from "express";
import bcrypt from "bcrypt";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db/index.js";
import { refreshTokens, users } from "../db/schema.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";
import {
  generateRefreshToken,
  getRefreshCookieOptions,
  hashToken,
  REFRESH_COOKIE_NAME,
  signAccessToken,
} from "../utils/token.js";

const router = Router();

router.post(
  "/register",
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
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  },
);

router.post("/login", validate(loginSchema, "body"), async (req, res, next) => {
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
});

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
