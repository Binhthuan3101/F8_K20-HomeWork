import express from "express";
import { eq, asc, desc, ilike } from "drizzle-orm";
import { db } from "../db.js";
import { books } from "../db/schema.js";

const route = express.Router();

function parsePositiveId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}
function isPositiveInt(val) {
  return typeof val === "number" && Number.isInteger(val) && val > 0;
}
route.get("/", async (req, res, next) => {
  const { page = 1, limit = 10, sort = "asc", q = "" } = req.query;
  const limitNum = Number(limit);
  const offset = Number(page - 1) * limitNum;
  const sortOrder =
    sort.toLowerCase() === "desc" ? desc(books.id) : asc(books.id);

  try {
    const rows = await db
      .select()
      .from(books)
      .where(ilike(books.title, `%${q}%`))
      .limit(limitNum)
      .orderBy(sortOrder)
      .offset(offset);
    console.log(rows);

    res.status(200).json(rows);
  } catch (error) {
    next(error);
  }
});

route.get("/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: "Không tìm thấy sách" });
    }
    const rows = await db
      .select()
      .from(books)
      .where(eq(books.id, Number(req.params.id)));
    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy sách" });
    }
    console.log(rows[0]);
    res.status(200).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

route.post("/", async (req, res, next) => {
  try {
    const { title, author, pages, quantity } = req.body;
    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanAuthor = typeof author === "string" ? author.trim() : "";
    if (!cleanTitle || !cleanAuthor) {
      return res.status(400).json({ message: "Thiếu title hoặc author" });
    }
    if (!isPositiveInt(pages)) {
      return res
        .status(400)
        .json({ message: "pages phải là số nguyên lớn hơn 0" });
    }
    const finalQuantity = quantity ?? 1;
    if (!isPositiveInt(finalQuantity)) {
      return res
        .status(400)
        .json({ message: "quantity phải là số nguyên lớn hơn 0" });
    }
    const rows = await db
      .insert(books)
      .values({
        title: cleanTitle,
        author: cleanAuthor,
        pages,
        quantity: finalQuantity,
      })
      .returning();
    console.log(rows[0]);
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

route.patch("/:id", async (req, res, next) => {
  try {
    const { title, author, pages, quantity } = req.body;
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    if (
      title === undefined &&
      author === undefined &&
      pages === undefined &&
      quantity === undefined
    ) {
      return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
    }
    let cleanTitle;
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "title không hợp lệ" });
      }
      cleanTitle = title.trim();
    }
    let cleanAuthor;
    if (author !== undefined) {
      if (typeof author !== "string" || !author.trim()) {
        return res.status(400).json({ message: "author không hợp lệ" });
      }
      cleanAuthor = author.trim();
    }
    if (pages !== undefined && !isPositiveInt(pages)) {
      return res
        .status(400)
        .json({ message: "pages phải là số nguyên lớn hơn 0" });
    }
    if (quantity !== undefined && !isPositiveInt(quantity)) {
      return res
        .status(400)
        .json({ message: "quantity phải là số nguyên lớn hơn 0" });
    }
    const rows = await db
      .update(books)
      .set({ title: cleanTitle, author: cleanAuthor, pages, quantity })
      .where(eq(books.id, id))
      .returning();
    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy sách" });
    }
    console.log(rows[0]);
    res.status(200).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

route.delete("/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: "Không tìm thấy sách" });
    }
    const rows = await db.delete(books).where(eq(books.id, id)).returning();
    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy sách" });
    }
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default route;
