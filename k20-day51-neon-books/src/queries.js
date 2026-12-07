import { pool } from "./db.js";

const rawKeyword = process.argv[2];
const keyword =
  rawKeyword && rawKeyword.trim() !== "" ? rawKeyword.trim() : "sql";

let insertedId = null;
try {
  //1. Lấy toàn bộ sách sắp theo id tăng dần
  console.log("\n===1. Toàn bộ sách (sắp xếp theo id)===");
  const allBooksRes = await pool.query("SELECT * FROM books ORDER BY id ASC");
  console.log(allBooksRes.rows);

  //2. Lấy title và pages của các sách trên 200 trang, nhiều trang nhất đứng đầu
  console.log("\n===2. Sách trên 200 trang (giảm dần theo pages)===");
  const over200Res = await pool.query(
    "SELECT title,pages FROM books WHERE pages>$1 ORDER BY pages DESC, id ASC",
    [200],
  );
  console.log(over200Res.rows);

  //3. Tìm sách theo từ khóa (mặc định 'sql'), không phân biệt hoa tường  dùng tham số $1
  console.log(
    `\n===3. Tìm sách chứa từ khóa '${keyword}' (Không phân biệt hoa thường) ===`,
  );
  const searchRes = await pool.query(
    "SELECT * FROM books WHERE title ILIKE $1 ORDER BY id ASC",
    [`%${keyword}%`],
  );
  console.log(searchRes.rows);

  //4. Thêm một cuốn sách mới và in luôn dòng vừa thêm bằng RETURNING *
  console.log("\n===4. Thêm sách mới (RETURNING *) ===");
  const insertRes = await pool.query(
    "INSERT INTO books (title, author, pages) VALUES ($1, $2, $3) RETURNING *",
    ["Lập Trình Node.js Thực Chiến", "Phạm Khoa", 210],
  );
  const createdBook = insertRes.rows[0];
  insertedId = createdBook.id;
  console.log(createdBook);

  //5. Sửa số trang của đúng cuốn vừa thêm (dùng id của nó) và in dòng sau khi sửa
  console.log(`\n===5. Cập nhật số trang cho sách id=${insertedId}===`);
  const updateRes = await pool.query(
    "UPDATE books SET pages=$1 WHERE  id=$2 RETURNING *",
    [285, insertedId],
  );
  console.log(updateRes.rows[0]);

  //6. Xóa cuốn vừa thêm, in dòng bị xóa; sau đó truy vấn lại theo id đó và in ra rowCount
  console.log(`\n=== 6. XÓa sách id=${insertedId} và kiểm tra lại rowCount===`);
  const deleteRes = await pool.query(
    "DELETE FROM books WHERE id=$1 RETURNING *",
    [insertedId],
  );
  console.log("Dòng bị xóa", deleteRes.rows[0]);

  const recheckRes = await pool.query("SELECT * FROM books WHERE id=$1", [
    insertedId,
  ]);
  console.log("RowCount sau khi truy vấn lại theo id:", recheckRes.rowCount);

  //7. Thử thêm một cuốn có pages bằng -5: bắt lỗi bằng try/catch, in lỗi rồi chạy tiếp
  console.log("\n===7. Thử thêm sách với pages=-5 (Kỳ vọng lỗi CHECK)===");
  try {
    await pool.query(
      "INSERT INTO books (title,author,pages) VALUES ($1,$2,$3) RETURNING *",
      ["Sách Lỗi Số Trang", "Tác Giả Test", -5],
    );
  } catch (dbErr) {
    console.log("Đã bắt lỗi từ database:", dbErr.message);
  }
  console.log("\n Hoàn tất toàn bộ truy vấn.");
} catch (err) {
  console.error("Lỗi thực thi queries.js:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
