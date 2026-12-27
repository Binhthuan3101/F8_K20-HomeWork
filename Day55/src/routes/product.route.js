import { Router } from "express";
import "dotenv/config";
import { db } from "../db.js";
import { products } from "../db/schema.js";
import { ilike, desc, asc, eq } from "drizzle-orm";
import { requireAuth, requireRoles } from "../middleware/auth.js";
const route = Router();
const adminOnly = [requireAuth, requireRoles("admin")];
route.get("/", async (req, res) => {
  const { page = 1, limit = 10, q = "", sort = "asc" } = req.query;
  const limitNum = Math.max(1, Number(limit)) || 10;
  const pageSize = Math.max(1, Number(page)) || 1;
  const offset = (pageSize - 1) * limitNum;
  const orderDirection =
    sort.toLowerCase() === "desc" ? desc(products.id) : asc(products.id);
  const rows = await db
    .select()
    .from(products)
    .where(ilike(products.name, `%${q.trim()}%`))
    .limit(limitNum)
    .offset(offset)
    .orderBy(orderDirection);
  res.json(rows);
});

route.get("/:id", async (req, res) => {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, Number(req.params.id)));
  res.json(rows[0]);
});
route.post("/", adminOnly, async (req, res) => {
  try {
    const { name, price } = req.body;

    // Kiểm tra name không được rỗng
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Tên sản phẩm không hợp lệ" });
    }

    // Kiểm tra price phải là số nguyên không âm
    const parsedPrice = Number(price);
    if (
      price === undefined ||
      !Number.isInteger(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res
        .status(400)
        .json({ message: "Giá sản phẩm phải là số nguyên >= 0" });
    }

    const newProduct = {
      name: name.trim(),
      price: parsedPrice,
    };

    const rows = await db.insert(products).values(newProduct).returning();
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server khi tạo sản phẩm" });
  }
});

route.patch("/:id", adminOnly, async (req, res) => {
  const { id } = req.params;
  const { name, price } = req.body;
  const updateProduct = {};
  if (name !== undefined) updateProduct.name = name.trim();
  if (price !== undefined) updateProduct.price = Number(price);
  const rows = await db
    .update(products)
    .set(updateProduct)
    .where(eq(products.id, Number(id)))
    .returning();
  res.json(rows[0]);
});

route.delete("/:id", adminOnly, async (req, res) => {
  const { id } = req.params;
  const rows = await db
    .delete(products)
    .where(eq(products.id, Number(id)))
    .returning();
  res.send();
});

export default route;
