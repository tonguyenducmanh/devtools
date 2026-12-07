-- ========================================================
-- CHỦ ĐỀ: Xuất kết quả câu SELECT ra file theo đường dẫn
-- Lưu ý: '/path/to/...' là đường dẫn file trên máy của bạn (nơi daemon chạy).
-- Ví dụ:
--   - Windows:     'C:/data/output.csv' hoặc 'D:/exports/data.json'
--   - macOS/Linux: '/Users/username/output.csv' hoặc '/home/user/data.json'
-- ========================================================

-- 1. Xuất ra file CSV
COPY (
    SELECT * 
    FROM my_table
) TO '/path/to/output.csv' (HEADER, DELIMITER ',');

-- 2. Xuất ra file JSON (Mảng các object [{...}, {...}])
COPY (
    SELECT * 
    FROM my_table
) TO '/path/to/output.json' (ARRAY TRUE);

-- 3. Xuất ra file Parquet
COPY (
    SELECT * 
    FROM my_table
) TO '/path/to/output.parquet';

-- 4. Xuất ra file Excel (.xlsx) - cần LOAD excel
-- Lưu ý: COPY ... TO xlsx chỉ chọn được tên sheet, KHÔNG chọn được vùng ô
-- (dữ liệu luôn ghi từ ô A1).
INSTALL excel;
LOAD excel;
COPY (
    SELECT * 
    FROM my_table
) TO '/path/to/output.xlsx' (FORMAT xlsx, HEADER true, SHEET 'Data');

-- 5. Đọc 1 vùng từ Excel rồi xuất ra file khác (CSV/Parquet/...)
COPY (
    SELECT * 
    FROM read_xlsx('path/to/report.xlsx', sheet = 'Sheet1', range = 'B5:F100', header = true)
) TO '/path/to/range_output.csv' (HEADER, DELIMITER ',');