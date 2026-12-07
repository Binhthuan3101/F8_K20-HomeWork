# k20-day51-neon-books

Kho sách nhỏ lưu trên PostgreSQL (Neon), chạy bằng Node.js (ES modules) và driver `pg`.

## Cách cài đặt
npm i pg
npm init -y

1. Clone repository và di chuyển vào thư mục dự án:

```bash
git clone <https://github.com/Binhthuan3101/F8_K20-HomeWork>
cd k20-day51-neon-books

### Cách chạy
npm run db:setup
Mở SQL Editor trên Neon, chạy SELECT * FROM books;
npm run queries
npm run queries -- sql rồi npm run queries -- zzz
Việc 4, 5, 6 : dòng thêm, dòng sửa, dòng xóa đều cùng một id; truy vấn lại sau khi xóa có rowCount bằng 0.
Việc 7 : in lỗi vi phạm ràng buộc và script vẫn chạy tới hết.
Sau khi chạy npm run queries hai lần liên tiếp : SELECT * FROM books; trên Neon vẫn chỉ có 3 cuốn sách mẫu.
git status : không thấy .env trong danh sách file sẽ commit.