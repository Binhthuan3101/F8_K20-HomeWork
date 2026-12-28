import crypto from "node:crypto";
import { SignJWT } from "jose";

const DAYS = 7 * 24 * 60 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export const REFRESH_COOKIE_NAME = "refreshToken";

export const signAccessToken = async (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing");
  const secretKey = new TextEncoder().encode(secret);
  return await new SignJWT({ id: user.id, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secretKey);
};

export const generateRefreshToken = () => {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + DAYS);
  return { rawToken, tokenHash, expiresAt };
};

export const generateResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + FIFTEEN_MINUTES_MS);
  return { rawToken, tokenHash, expiresAt };
};

export const hashToken = (rawToken) => {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
};

export const getRefreshCookieOptions = () => {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/auth",
    maxAge: DAYS,
    secure: process.env.NODE_ENV === "production",
  };
};
