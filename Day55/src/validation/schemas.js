import { z } from "zod";

z.config(z.locales.vi());

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().check(z.email("Email không hợp lệ")),
  password: z
    .string()
    .min(8, "Mật khẩu có ít nhất 8 ký tự")
    .refine((value) => Buffer.byteLength(value) <= 72, "Mật khẩu quá dài"),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().check(z.email("Email không hợp lệ")),
  password: z.string().min(1, "Mật khẩu có ít nhất 8 ký tự"),
});

export const productSchema = z.object({
  title: z
    .string()
    .min(1, "Chưa nhập tên sản phẩm.")
    .max(200, "Mật khẩu quá dài"),
  price: z.coerce.number().int("Giá phải là số nguyên").positive(),
});

export const productPatchSchema = productSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Cần ít nhất một trường");
