import express from "express";
import productRoute from "./routes/product.route.js";
import authRoute from "./routes/auth.route.js";

const app = express();
app.use(express.json());
app.use(express.static("public"))
app.use("/auth", authRoute);
app.use("/products", productRoute);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy đường dẫn: ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Lỗi hệ thống (Internal Server Error)",
  });
});
app.listen(8080, () => {
  console.log("server is running on http://localhost:8080");
});
