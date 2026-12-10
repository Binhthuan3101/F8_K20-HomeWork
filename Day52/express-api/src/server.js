import "dotenv/config";
import express from "express";
import route from "./router/product.route.js";

const app = express();
app.use(express.json());
console.log(process.env.DATABASE_URL);

app.use("/",route)
app.listen(8080, () => {
  console.log("Server is running on http://127.0.0.1:8080");
});
