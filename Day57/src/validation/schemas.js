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
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Chưa nhập tên sản phẩm.")
    .max(200, "Tên sản phẩm tối đa 200 ký tự"),
  price: z.coerce.number().int("Giá phải là số nguyên").positive(),
});

export const productPatchSchema = productSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Cần ít nhất một trường");

export const listQueryParams = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce
    .number()
    .int()
    .min(1, "Page có giá trị ít nhất là 1")
    .optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit có giá trị ít nhất là 1")
    .max(100, "Limit tối đa là 100")
    .optional(),
});

export const IdParams = z.object({
  id: z.coerce
    .number()
    .int("ID phải là số nguyên")
    .positive("ID phải lớn hơn 0"),
});

export const forgotPassword = z.object({
  email: z.string().min(1, "Email bắt buộc nhập").email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, "Thiếu token đặt lại mật khẩu"),
  password: newPasswordField,
});
