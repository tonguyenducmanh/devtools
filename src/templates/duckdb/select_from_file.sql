-- ========================================================
-- CHỦ ĐỀ: Truy vấn dữ liệu từ file (CSV, JSON, Excel, ODS)
-- Lưu ý: 'path/to/...' là đường dẫn file trên máy của bạn (nơi daemon chạy).
-- Ví dụ:
--   - Windows:     'C:/data/data.csv' hoặc 'D:/reports/data.json'
--   - macOS/Linux: '/Users/username/data.csv' hoặc '/home/user/data.json'
-- ========================================================

-- 1. Đọc file CSV
-- Cách 1: Đọc nhanh 1 file (tự động nhận diện cấu trúc)
SELECT * 
FROM 'path/to/data.csv' 
LIMIT 100;

-- Cách 2: Dùng read_csv để đọc nhiều file cùng lúc bằng ký tự đại diện (*)
-- DuckDB sẽ tự động gộp (union) tất cả file khớp mẫu thành 1 bảng:
SELECT * 
FROM read_csv('path/to/sales_*.csv', auto_detect = true) 
LIMIT 100;


-- 2. Đọc file JSON / JSON Lines (.ndjson, .jsonl)
-- Cách 1: Đọc nhanh 1 file JSON
SELECT * 
FROM 'path/to/logs.json' 
LIMIT 100;

-- Cách 2: Dùng read_json_auto để tự động dò kiểu, bóc tách object/array lồng nhau,
-- hoặc đọc cùng lúc nhiều file JSON:
SELECT * 
FROM read_json_auto('path/to/logs_*.json') 
LIMIT 100;


-- 3. Truy vấn sheet từ file Excel (.xlsx) hoặc LibreOffice (.ods) đã nạp
-- (Sau khi nạp file, DuckDB Query tự động tạo bảng theo định dạng: <tên_file>_<tên_sheet>)
-- Cách này đọc TOÀN BỘ sheet, không chọn được vùng. Muốn chọn vùng → xem mục 4.
SELECT * 
FROM sales_sheet1 
LIMIT 100;

-- Có thể JOIN giữa các sheet hoặc các file:
-- SELECT a.*, b.customer_name 
-- FROM sales_sheet1 a 
-- JOIN customers_sheet1 b ON a.customer_id = b.id;


-- 4. Đọc 1 VÙNG cụ thể trong file Excel (.xlsx) bằng read_xlsx
-- Cần extension excel (DuckDB >= 1.2). Chỉ hỗ trợ .xlsx (không hỗ trợ .xls, .ods).
INSTALL excel;
LOAD excel;

-- Các tham số chính của read_xlsx:
--   sheet          : tên sheet cần đọc (mặc định: sheet đầu tiên)
--   range          : vùng ô cần đọc, ví dụ 'B5:F100' (góc trên-trái : góc dưới-phải)
--   header         : true/false - dòng ĐẦU TIÊN của vùng có phải tên cột không
--   stop_at_empty  : true = dừng đọc khi gặp dòng trống đầu tiên
--   all_varchar    : true = đọc mọi cột dạng chữ (tránh lỗi dò sai kiểu)
--   ignore_errors  : true = bỏ qua ô lỗi kiểu dữ liệu thay vì báo lỗi
--   empty_as_varchar: true = cột toàn ô trống được coi là VARCHAR

-- 4.1. Vùng cố định: bảng nằm ở B5:F100, dòng 5 là tiêu đề cột
SELECT * 
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', header = true);

-- 4.2. Vùng cố định, KHÔNG có dòng tiêu đề (cột sẽ tự đặt tên theo chữ cái: A, B, C...)
SELECT * 
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', header = false);

-- 4.3. Chưa biết bảng kết thúc ở dòng nào: chỉ định cột + dòng bắt đầu,
-- cho đọc đến khi gặp dòng trống đầu tiên
SELECT * 
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F1048576', 
               header = true, stop_at_empty = true);

-- 4.4. Đọc an toàn khi dữ liệu lẫn lộn kiểu (số lẫn chữ):
-- đọc hết dạng chữ rồi ép kiểu thủ công
SELECT 
    "Mã" AS ma,
    TRY_CAST("Số lượng" AS INTEGER) AS so_luong,
    TRY_CAST("Ngày" AS DATE) AS ngay
FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', 
               header = true, all_varchar = true);

-- 4.5. Đọc nhiều vùng/sheet rồi gộp lại
-- SELECT * FROM read_xlsx('path/to/report.xlsx', sheet = 'Q1', range = 'A3:E50')
-- UNION ALL
-- SELECT * FROM read_xlsx('path/to/report.xlsx', sheet = 'Q2', range = 'A3:E50');

-- Mẹo: nếu file có nhiều bảng trong cùng 1 sheet, gọi read_xlsx nhiều lần,
-- mỗi lần 1 range khác nhau, sau đó JOIN / UNION như bình thường.


-- 5. Cú pháp viết FROM đứng trước SELECT (Friendlier SQL độc đáo của DuckDB)
-- DuckDB cho phép đặt FROM ở đầu câu lệnh để viết query tự nhiên hơn:
FROM users 
WHERE age > 25 
SELECT name, email;

-- Hoặc lấy toàn bộ bảng cực nhanh không cần gõ SELECT *:
-- FROM users;

-- Kết hợp với read_xlsx:
-- FROM read_xlsx('path/to/report.xlsx', range = 'B5:F100') SELECT *;