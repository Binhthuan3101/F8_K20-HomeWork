import { z } from "zod";

const requiredString = (requiredMsg, typeMsg) =>
  z.string({
    error: (issue) => (issue.input === undefined ? requiredMsg : typeMsg),
  });

const strictInt = (msg) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    z.coerce.number({ error: msg }).int(msg),
  );

export const bookIdParamSchema = z.object({
  id: strictInt("ID phải là số nguyên").refine((n) => n > 0, {
    message: "ID phải là số lớn hơn 0",
  }),
});

export const listBookQuerySchema = z.object({
  page: strictInt("Trang phải là số nguyên")
    .refine((n) => n >= 1, { message: "Trang tối thiểu là 1" })
    .default(1),
  limit: strictInt("Giới hạn phải là số nguyên")
    .refine((n) => n >= 1 && n <= 50, {
      message: "Giới hạn từ 1 đến 50",
    })
    .default(10),
  q: z.string().trim().optional().default(""),
});

export const createBookSchema = z.object({
  title: requiredString("Tên sách là bắt buộc", "Tên sách phải là chuỗi")
    .trim()
    .min(1, "Tên sách không được để trống"),
  author: requiredString("Tác giả là bắt buộc", "Tác giả phải là chuỗi")
    .trim()
    .min(1, "Tác giả không được để trống"),
  price: z.preprocess(
    (val) =>
      val === null || (typeof val === "string" && val.trim() === "")
        ? undefined
        : val,
    z.coerce
      .number({ error: "Giá là số nguyên từ 0" })
      .int("Giá là số nguyên từ 0")
      .min(0, "Giá là số nguyên từ 0"),
  ),
});

export const updateBookSchema = z
  .object({
    title: z.string().trim().min(1, "Tên sách không được để trống").optional(),
    author: z.string().trim().min(1, "Tác giả không được để trống").optional(),
    price: z
      .preprocess(
        (val) =>
          val === null || (typeof val === "string" && val.trim() === "")
            ? NaN
            : val,
        z.coerce
          .number({ error: "Giá là số nguyên từ 0" })
          .int("Giá là số nguyên từ 0")
          .min(0, "Giá là số nguyên từ 0"),
      )
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Cần cung cấp ít nhất một trường để cập nhật.",
  });
