import { Router } from "express";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { requireAuth } from "../middlewares/auth.js";
import { SignJWT } from "jose";

const router = Router();
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

const getValid = (email, password) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      message: "Email is required and password must be at least 8 characters",
    });
  }
};

router.post("/register", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    getValid(email, password);

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail));
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [created] = await db
      .insert(users)
      .values({ email: normalizedEmail, passwordHash: passwordHash })
      .returning();
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    getValid(email, password);
    const normalizedEmail = email.trim();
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
    const accessToken = await new SignJWT(user)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(JWT_SECRET);
    return res.json({ accessToken });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user.id));
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    return res.json(user);
  } catch (error) {
    return next(error);
  }
});
export default router;