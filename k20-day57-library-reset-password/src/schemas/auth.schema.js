import { z } from "zod";

export const registerSchema = z.object({
  email: z
    .string({ required_error: "Email là bắt buộc" })
    .trim()
    .toLowerCase()
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Mật khẩu là bắt buộc" })
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email là bắt buộc" })
    .trim()
    .toLowerCase()
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Mật khẩu là bắt buộc" })
    .min(1, "Mật khẩu là bắt buộc"),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: "Email là bắt buộc" })
    .trim()
    .toLowerCase()
    .email("Email không đúng định dạng"),
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: "Token là bắt buộc" })
    .min(1, "Token là bắt buộc"),
  password: z
    .string({ required_error: "Mật khẩu là bắt buộc" })
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
});
