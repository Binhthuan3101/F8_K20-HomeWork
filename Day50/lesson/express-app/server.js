import express from "express";
const app = express();

const products = [
  { id: 1, name: "Product 1", price: 100 },
  { id: 2, name: "Product 2", price: 200 },
];
app.use(express.json());


app.get("/", (req, res) => {
  res.send("<h1>Hello world</h1>");
});
app.get("/products", (req, res) => {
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

app.get("/products/:id", (req, res) => {
  const product = products.find((pro) => pro.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});
app.post("/products", (req, res) => {
  const { name, price } = req.body;
  if (name || price === undefined) {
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
app.use((req, res) => {
  res.status(404).send("Not Found");
});

app.listen(8080, () => {
  console.log("Server is running on http://localhost:8080");
});
