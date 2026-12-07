DROP TABLE IF EXISTS books;
CREATE TABLE books(
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    pages INTEGER NOT NULL CHECK (pages>0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO books(title,author,pages) VALUES 
('SQL cơ bản cho người mới','Trần Minh',150),
('PostgreSQL Nâng Cao và Tối Ưu','Lê Hoàng',340),
('Thiết Kế Hệ Thống Phân Tán','Nguyễn An',420);