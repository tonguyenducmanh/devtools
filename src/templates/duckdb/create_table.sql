-- ========================================================
-- CHỦ ĐỀ: Tạo bảng (Create Table)
-- Lưu ý: 'path/to/...' là đường dẫn file trên máy của bạn (nơi daemon chạy).
-- Ví dụ:
--   - Windows:     'C:/data/data.csv' hoặc 'D:/reports/data.json'
--   - macOS/Linux: '/Users/username/data.csv' hoặc '/home/user/data.json'
-- ========================================================

-- 1. Tạo bảng trực tiếp từ file CSV
CREATE TABLE my_table_csv AS 
SELECT * 
FROM 'path/to/data.csv';


-- 2. Tạo bảng trực tiếp từ file JSON
CREATE TABLE my_table_json AS 
SELECT * 
FROM 'path/to/data.json';


-- 3. Tạo bảng từ MỘT VÙNG trong file Excel (.xlsx)
INSTALL excel;
LOAD excel;

-- Bảng nằm ở B5:F100 của sheet 'Sheet1', dòng 5 là tiêu đề cột
CREATE TABLE my_table_xlsx AS 
SELECT * 
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', header = true);

-- Chưa biết bảng dài bao nhiêu dòng: đọc đến khi gặp dòng trống đầu tiên
CREATE TABLE my_table_xlsx_auto AS 
SELECT * 
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F1048576', 
               header = true, stop_at_empty = true);

-- Ép kiểu cột ngay khi tạo bảng (an toàn khi dữ liệu lẫn lộn kiểu)
CREATE TABLE my_table_xlsx_typed AS 
SELECT 
    "Mã"::VARCHAR              AS ma,
    TRY_CAST("Số lượng" AS INTEGER) AS so_luong,
    TRY_CAST("Ngày" AS DATE)   AS ngay
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', 
               header = true, all_varchar = true);


-- 4. Tạo bảng với định nghĩa cột chuẩn
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name VARCHAR,
    email VARCHAR,
    age INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);