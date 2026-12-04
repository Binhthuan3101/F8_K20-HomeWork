import path from "node:path";
import { URL } from "node:url";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const url = new URL("/user?keyword=Lan%20Anh&page=2", "http://localhost:3000");
console.log(url.hostname);
console.log(url.pathname);
console.log(url.searchParams.get("keyword"));
console.log(url.searchParams.get("page"));
console.log(encodeURIComponent("Lan Anh"));
console.log(decodeURIComponent("/user?keyword=Lan%20Anh&page=2"));



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(__dirname);
console.log(__filename);

const filename = path.join(__dirname, "abc", "files2.js");
console.log(filename);
console.log(path.basename(filename));
console.log(path.extname(filename));

console.log(path.resolve("data", "users.json"));
console.log(path.resolve("D:\Tuhoc\F8_K20-HomeWork\F8_K20-HomeWork\Day49\server",""));

