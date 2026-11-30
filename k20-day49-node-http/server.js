const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const PORT = 3000;
const BOOKS_PATH = path.join(__dirname, "data", "books.json");

async function readBooks() {
  const content = await fs.readFile(BOOKS_PATH, "utf8");
  return JSON.parse(content);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload, null, 2));
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
  });
  res.end(html);
}

const server = http.createServer(async (req, res) => {
  const method = req.method || "GET";
  const parsedUrl = new URL(
    req.url || "/",
    `http://${req.headers.host || `localhost:${PORT}`}`,
  );
  const pathname = parsedUrl.pathname;
  if (method === "GET" && pathname === "/") {
    const html = `<!DOCTYPE html>
        <html lang="vi">
        <head>
            <meta charset="utf-8"/>
            <title>Tủ sách</title>
        </head>
        <body>
            <h1>Tủ sách</h1>
            <p>Ứng dụng quản lý tủ sách bằng Node.js thuần</p>
        </body>
        </html>
        `;
    return sendHtml(res, 200, html);
  }

  if (method === "GET" && pathname === "/books") {
    try {
      const books = await readBooks();
      const keyword = parsedUrl.searchParams.get("keyword");

      if (keyword !== null && keyword.trim() !== "") {
        const normalizedKeyword = keyword.trim().toLowerCase();
        const filtered = books.filter((book) =>
          String(book.title).toLowerCase().includes(normalizedKeyword),
        );
        return sendJson(res, 200, filtered);
      }
      return sendJson(res, 200, books);
    } catch (error) {
      if (error && error.code === "ENOENT") {
        return sendJson(res, 500, { error: "ENOENT" });
      }
      return sendJson(res, 500, { error: "Internal Server Error" });
    }
  }
  if (method === "GET" && pathname === "/client") {
    const rawHeader = req.headers["x-client"];
    const clientValue =
      typeof rawHeader === "string" && rawHeader.trim() !== ""
        ? rawHeader
        : null;
    return sendJson(res, 200, { client: clientValue });
  }
  return sendJson(res, 404, { error: "Not Found" });
});

server.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
