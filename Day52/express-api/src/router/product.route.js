import express from "express";
import { pool, db } from "../db.js";
import { products } from "../db/schema.js";
import { ilike, asc, desc, eq } from "drizzle-orm";
const route = express.Router();
route.get("/", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM products");
  console.log("Danh sách hiện tại: ", rows);

  res.send("<h1>Hello World</h1>\n");
});

route.get("/products", async (req, res) => {
  const { page = 1, limit = 10, sort = "asc", q = "" } = req.query;

  const limitNum = Number(limit);
  const offset = (Number(page) - 1) * limitNum;
  //   const sortOrder = sort.toLowerCase() === "desc" ? "DESC" : "ASC";

  const sortOrder =
    sort.toLowerCase() === "desc" ? desc(products.id) : asc(products.id);
  // const { rows } = await pool.query(
  //     `SELECT * FROM products
  //    WHERE name ILIKE $1
  //    ORDER BY id ${sortOrder}
  //    LIMIT $2 OFFSET $3`,
  // [`%${q}%`, limitNum, offset],);
  //   );
  const rows = await db
    .select()
    .from(products)
    .where(ilike(products.name, `%${q}%`))
    .limit(limit)
    .offset(offset)
    .orderBy(sortOrder);

  res.status(200).json(rows);
});

route.get("/products/:id", async (req, res) => {
  //   const { rows } = await pool.query("SELECT * FROM products WHERE id= $1", [
  //     Number(req.params.id),
  //   ]);
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.id, Number(req.params.id)));
  console.log(rows[0]);
  res.status(200).json(rows[0]);
});

route.post("/products", async (req, res) => {
  const { name, price } = req.body;

  //   const { rows } = await pool.query(
  //     "INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *",
  //     [name, price],
  //   );
  const rows = await db.insert(products).values({ name, price }).returning();
  res.status(201).json(rows[0]);
});

route.patch("/products/:id", async (req, res) => {
  const { name, price } = req.body;
  //   let row;
  //   if (name && price) {
  //     const { rows } = await pool.query(
  //       "UPDATE products SET name=$1, price=$2 WHERE id=$3 RETURNING *",
  //       [name, price, Number(req.params.id)],
  //     );
  //     row = rows[0];
  //   } else if (name) {
  //     const { rows } = await pool.query(
  //       "UPDATE products SET name=$1 WHERE id=$2 RETURNING *",
  //       [name, Number(req.params.id)],
  //     );
  //     row = rows[0];
  //   } else if (price) {
  //     const { rows } = await pool.query(
  //       "UPDATE products SET  price=$1 WHERE id=$2 RETURNING *",
  //       [price, Number(req.params.id)],
  //     );
  //     row = rows[0];
  //   }

  const rows = await db
    .update(products)
    .set({ name, price })
    .where(eq(products.id, Number(req.params.id)))
    .returning();
  const row = rows[0];
  console.log(row);
  res.json(row);
});

route.put("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, price } = req.body;

  if (!name || price === undefined) {
    return res
      .status(400)
      .json({ message: "PUT yêu cầu đầy đủ cả name và price" });
  }

  const { rows } = await pool.query(
    "UPDATE products SET name = $1, price = $2 WHERE id = $3 RETURNING *",
    [name, price, id],
  );

  if (rows.length === 0) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }

  res.status(200).json(rows[0]);
});

route.delete("/products/:id", async (req, res) => {
  //   const { rows } = await pool.query(
  //     "DELETE FROM products WHERE id= $1 RETURNING *",
  //     [Number(req.params.id)],
  //   );

  const rows = await db
    .delete(products)
    .where(eq(products.id, Number(req.params.id)))
    .returning();
  res.status(204).end();
});

export default route;
