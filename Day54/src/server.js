import express from "express";
import productRoute from "./routes/product.route.js";
import authRoute from "./routes/auth.route.js";

const app = express();
app.use(express.json());
app.use("/auth", authRoute);
app.use("/products", productRoute);
app.listen(8080, () => {
  console.log("server is running on http://localhost:8080");
});
