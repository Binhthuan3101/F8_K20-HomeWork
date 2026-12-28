import { Router } from "express";
import { db } from "../db.js";
const route = Router();
import { and, eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { refreshTokens, users } from "../db/schema.js";
import { signAccessToken } from "../auth/tokens.js";
import { requireAuth } from "../middleware/auth.js";
import { hashToken, startSession } from "../auth/session.js";
import { sendWelcomeEmail } from "../email/mailer.js";
import { validate } from "../middleware/validate.js";
import { forgotPassword } from "../validation/schemas.js";

route.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const [existedEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (existedEmail) {
    return res.status(400).json({ message: "Email already exists" });
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const [created] = await db
    .insert(users)
    .values({ email, passwordHash })
    .onConflictDoNothing()
    .returning();
  if (!created) {
    return res.status(409).json({ message: "Email already exists" });
  }
  const { passwordHash: _, ...userData } = created;
  sendWelcomeEmail(created.email);
  return res.status(201).json({ message: "success", data: userData });
});

route.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const [user] = await db.select().from(users).where(eq(users.email, email));
  const isVerifiedUser =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!isVerifiedUser) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const accessToken = await signAccessToken(user);

  await startSession(res, user.id);
  const { passwordHash: _, ...userData } = user;
  return res.status(200).json({
    message: "success",
    data: {
      ...userData,
      accessToken,
    },
  });
});

route.post("/refresh", async (req, res) => {
  const rawToken = req.cookies.refreshToken;
  if (!rawToken) {
    return res.status(401).json({ message: "Missing refresh token" });
  }

  const tokenHash = hashToken(rawToken);

  const [session] = await db
    .select()
    .from(refreshTokens)
    .where(
      and(
        eq(refreshTokens.tokenHash, tokenHash),
        gt(refreshTokens.expiresAt, new Date()),
      ),
    );
  if (!session) {
    return res
      .status(401)
      .json({ message: "Invalid or expired refresh token" });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId));

  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }
  await startSession(res, user.id);
  const newAccessToken = await signAccessToken(user);
  return res.status(200).json({ accessToken: newAccessToken });
});

route.post("/logout", async (req, res) => {
  const rawToken = req.cookies.refreshToken;
  if (rawToken) {
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.tokenHash, hashToken(rawToken)))
      .returning();
  }
  res.clearCookie("refreshToken", { path: "/auth" });
  return res.status(200).json({ message: "Logged out successfully" });
});

route.get("/me", requireAuth, async (req, res) => {
  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
  const { passwordHash: _, ...userData } = user;
  return res.status(200).json(userData);
});

route.post("/forgot-password", validate(forgotPassword), async (req, res) => {
  const { email } = req.body;
});
export default route;
