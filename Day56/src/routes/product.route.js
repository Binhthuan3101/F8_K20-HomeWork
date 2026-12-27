import { Router } from "express";
import "dotenv/config";
import { db } from "../db.js";
import { products } from "../db/schema.js";
import { ilike, desc, asc, eq } from "drizzle-orm";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  listQueryParams,
  productSchema,
  productPatchSchema,
  IdParams,
} from "../validation/schemas.js";

const route = Router();
const adminOnly = [requireAuth, requireRoles("admin")];

route.get("/", validate(listQueryParams, "query"), async (req, res) => {
  const { q = "", page = 1, limit = 10, sort = "asc" } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const offset = (pageNum - 1) * limitNum;
  const orderDirection =
    String(sort).toLowerCase() === "desc"
      ? desc(products.id)
      : asc(products.id);

  const rows = await db
    .select()
    .from(products)
    .where(ilike(products.name, `%${String(q).trim()}%`))
    .limit(limitNum)
    .offset(offset)
    .orderBy(orderDirection);

  res.json(rows);
});

route.get("/:id", validate(IdParams, "params"), async (req, res) => {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, Number(req.params.id)));

  if (!rows[0]) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  res.json(rows[0]);
});

route.post("/", adminOnly, validate(productSchema), async (req, res) => {
  try {
    const { name, price } = req.body;
    const rows = await db
      .insert(products)
      .values({ name: name.trim(), price: Number(price) })
      .returning();

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server khi tạo sản phẩm" });
  }
});

route.patch(
  "/:id",
  adminOnly,
  validate(IdParams, "params"),
  validate(productPatchSchema),
  async (req, res) => {
    const { id } = req.params;
    const { name, price } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (price !== undefined) updateData.price = Number(price);

    const rows = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, Number(id)))
      .returning();

    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json(rows[0]);
  },
);

route.delete(
  "/:id",
  adminOnly,
  validate(IdParams, "params"),
  async (req, res) => {
    const { id } = req.params;
    const rows = await db
      .delete(products)
      .where(eq(products.id, Number(id)))
      .returning();

    if (!rows[0]) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.status(204).end();
  },
);

export default route;
