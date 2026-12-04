# k20-day50-express-api

REST API quản lý danh sách phim bằng **Express 5**, lưu dữ liệu trên RAM.

## Cách cài đặt

```bash
git clone https://github.com/Binhthuan3101/F8_K20-HomeWork
cd k20-day50-express-api
npm i express 
```

## Lệnh chạy server

```bash
npm run dev
```

Server chạy tại `http://localhost:3000`.

## Danh sách API

- `GET /` — Trả về HTML có tiêu đề `Kho phim`
- `GET /movies` — Lấy danh sách phim (hỗ trợ lọc theo `?title=...`, không phân biệt hoa thường)
- `GET /movies/:id` — Lấy thông tin một phim theo `id`
- `POST /movies` — Thêm phim mới (`{ "title": "Tên phim", "year": 2020 }`)
- `PUT /movies/:id` — Cập nhật phim theo `id`
- `DELETE /movies/:id` — Xóa phim theo `id`
- `GET /boom` — Route `async` ném lỗi để kiểm tra xử lý lỗi `500`