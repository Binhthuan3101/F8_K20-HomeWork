import express from "express";
const app = express();
const router = express.Router();
const products = [
  { id: 1, name: "Product 1", price: 100 },
  { id: 2, name: "Product 2", price: 200 },
];
app.use(express.json());
app.use(express.static("public"));
const loggerMiddleware = (req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
};
app.use(loggerMiddleware);
const checkAuth = (req, res, next) => {
  const token = req.headers.authorization;
  if (token) {
    next();
  } else {
    res.status(201).json({ message: "Bạn không có quyền thêm sản phẩm" });
  }
};
router.get("/", (req, res) => {
  res.send("<h1>Hello world</h1>");
});
router.get("/products", (req, res) => {
  const name = req.query.name;
  if (name) {
    const filterProduct = products.filter((pro) =>
      pro.name.toLowerCase().includes(name.toLowerCase().trim()),
    );
    res.json(filterProduct);
    return;
  }
  res.json(products);
});

router.get("/products/:id", (req, res) => {
  const product = products.find((pro) => pro.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});
router.post("/products", checkAuth, (req, res) => {
  const { name, price } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  const newProduct = {
    id: products.length > 0 ? products[products.length - 1].id + 1 : 1,
    name,
    price: Number(price),
  };
  products.push(newProduct);
  res.status(201).json(products);
});

app.use(router);

app.use((req, res) => {
  res.status(404).send("Not Found");
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Lỗi server" });
});

app.listen(3000, () => {
  console.log("Server đang chạy...");
});
