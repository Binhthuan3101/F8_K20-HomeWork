import { Router } from "express";
import { and, asc, eq, ilike } from "drizzle-orm";
import { db } from "../db/index.js";
import { books } from "../db/schema.js";
import { requireAuth, requireRoles } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  bookIdParamSchema,
  createBookSchema,
  listBookQuerySchema,
  updateBookSchema,
} from "../schemas/books.schema.js";

const librarianOnly = [requireAuth, requireRoles("librarian")];
const route = Router();

route.post(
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

route.get(
  "/",
  validate(listBookQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const query = req.validated?.query ?? req.query;
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 10;
      const q = typeof query.q === "string" ? query.q.trim() : "";

      const conditions = [];
      if (q.length > 0) {
        conditions.push(ilike(books.title, `%${q}%`));
      }

      const offset = (page - 1) * limit;
      const rows = await db
        .select()
        .from(books)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(books.id))
        .limit(limit)
        .offset(offset);
      return res.status(200).json(rows);
    } catch (error) {
      return next(error);
    }
  },
);

route.get(
  "/:id",
  validate(bookIdParamSchema, "params"),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [book] = await db.select().from(books).where(eq(books.id, id));
      if (!book) {
        return res.status(404).json({ error: "Không tìm thấy sách." });
      }
      return res.status(200).json(book);
    } catch (error) {
      return next(error);
    }
  },
);

route.patch(
  "/:id",
  librarianOnly,
  validate(bookIdParamSchema, "params"),
  validate(updateBookSchema, "body"),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { title, author, price } = req.body;
      const updates = {};
      if (title !== undefined) updates.title = title;
      if (author !== undefined) updates.author = author;
      if (price !== undefined) updates.price = price;

      const [updated] = await db
        .update(books)
        .set(updates)
        .where(eq(books.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Không tìm thấy sách." });
      }
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  },
);

route.delete(
  "/:id",
  librarianOnly,
  validate(bookIdParamSchema, "params"),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [deleted] = await db
        .delete(books)
        .where(eq(books.id, id))
        .returning();
      if (!deleted) {
        return res.status(404).json({ error: "Không tìm thấy sách." });
      }
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  },
);

export default route;
