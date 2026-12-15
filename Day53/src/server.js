import express from "express";
import productRoute from "./routes/route.product/route.product.js";
import bcrypt from "bcrypt";
import md5 from "md5";

console.log(await bcrypt.hash("123456", 10));
console.log(await bcrypt.hash("123456", 10));

console.log(md5(12345));
console.log(md5(12345));


const app = express();
app.use(express.json());


app.use("/products", productRoute);
app.listen(8080, () => {
  console.log("server is running on http://localhost:8080");
});
