import { Router } from "express";
import { asc, count, eq, ilike } from "drizzle-orm";
import { db } from "../db/index.js";
import { books } from "../db/schema.js";
import { requireAuth, requireRoles } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import path from "path";
import {
  bookIdParamSchema,
  createBookSchema,
  listBookQuerySchema,
  updateBookSchema,
} from "../schemas/books.schema.js";
import { removeUploadedFile, uploadCover } from "../middlewares/upload.js";

const librarianOnly = [requireAuth, requireRoles("librarian")];
const validateBookId = validate(bookIdParamSchema, "params");

const router = Router();

router.post(
  "/",
  librarianOnly,
  validate(createBookSchema, "body"),
  async (req, res, next) => {
    try {
      const { title, author, price } = req.body;
      const [created] = await db
        .insert(books)
        .values({ title, author, price })
        .returning();
      return res.status(201).json(created);
    } catch (error) {
      return next(error);
    }
  },
);

router.get(
  "/",
  validate(listBookQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const { page, limit, q = "" } = req.validated.query;
      const keyword = q.trim();
      const whereClause = keyword
        ? ilike(books.title, `%${keyword}%`)
        : undefined;
      const offset = (page - 1) * limit;

      const [items, [{ value }]] = await Promise.all([
        db
          .select()
          .from(books)
          .where(whereClause)
          .orderBy(asc(books.id))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(books).where(whereClause),
      ]);

      return res.json({
        items,
        pagination: {
          page,
          limit,
          total: value,
          totalPages: Math.ceil(value / limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  },
);

router.get("/:id", validateBookId, async (req, res, next) => {
  try {
    const [book] = await db
      .select()
      .from(books)
      .where(eq(books.id, Number(req.params.id)));
    if (!book) {
      return res.status(404).json({ message: "Không tìm thấy sách." });
    }
    return res.json(book);
  } catch (error) {
    return next(error);
  }
});

router.patch(
  "/:id",
  librarianOnly,
  validateBookId,
  validate(updateBookSchema, "body"),
  async (req, res, next) => {
    try {
      const { title, author, price } = req.body;
      const updates = {
        ...(title !== undefined && { title }),
        ...(author !== undefined && { author }),
        ...(price !== undefined && { price }),
      };

      const [updated] = await db
        .update(books)
        .set(updates)
        .where(eq(books.id, Number(req.params.id)))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Không tìm thấy sách." });
      }
      return res.json(updated);
    } catch (error) {
      return next(error);
    }
  },
);

router.delete("/:id", librarianOnly, validateBookId, async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(books)
      .where(eq(books.id, Number(req.params.id)))
      .returning();
    if (!deleted) {
      return res.status(404).json({ message: "Không tìm thấy sách." });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/:id/cover",
  librarianOnly,
  validateBookId,
  uploadCover,
  async (req, res, next) => {
    const uploadedPath = req.file.path;
    try {
      const { id } = req.params;
      const coverUrl = `/uploads/${path.basename(req.file.filename)}`;

      const [updated] = await db
        .insert(books)
        .set({ coverUrl })
        .where(eq(books.id, id))
        .returning();
      if (!updated) {
        await removeUploadedFile(uploadedPath);
        return res.status(404).json({ message: "Không tìm thấy sách" });
      }

      return res.json(updated);
    } catch (error) {
      await removeUploadedFile(uploadedPath);
      return next(error);
    }
  },
);

export default router;
