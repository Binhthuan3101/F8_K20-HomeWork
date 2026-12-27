import { z } from "zod";
import { vi } from "zod/locales";

z.config(vi());

export const registerSchema = z.object({
  email: z
    .string({
      error: (issue) =>
        issue.input === undefined ? "Email là bắt buộc" : "Email phải là chuỗi",
    })
    .trim()
    .toLowerCase()
    .email("Email không đúng định dạng"),
  password: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mật khẩu là bắt buộc"
          : "Mật khẩu phải là chuỗi",
    })
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
});

export const loginSchema = z.object({
  email: z
    .string({
      error: (issue) =>
        issue.input === undefined ? "Email là bắt buộc" : "Email phải là chuỗi",
    })
    .trim()
    .toLowerCase()
    .email("Email không đúng định dạng"),
  password: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Mật khẩu là bắt buộc"
          : "Mật khẩu phải là chuỗi",
    })
    .min(1, "Mật khẩu là bắt buộc"),
});
