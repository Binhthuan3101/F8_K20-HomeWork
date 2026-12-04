// import { sum } from "./lib.js";

// console.log(sum(1, 2));
import http from "node:http";
const POST = 3000;
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === "GET" && url.pathname === "/") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.write("<h1>Hello word</h1>");
    res.end();
    return;
  }
  if (req.method === "GET" && url.pathname === "/product") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.write(JSON.stringify([{ id: 1, name: "Product 1" }]));
    res.end();
    return;
  }

  res.statusCode = 404;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Not Found");
});

server.listen(POST, "127.0.0.1", () => {
  console.log("Server is running on http://127.0.0.1:3000");
});
