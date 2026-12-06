package duckdb

import (
	"os"
	"path/filepath"
	"testing"
)

// TestInitDataDirs_KeepsFileUploadedAfterwards là test hồi quy cho bug upload lần đầu:
//
//	"mở file .xls thất bại: open .../duckdb_data/uploads/duckdb_<uuid>.xls: no such file or directory"
//
// Nguyên nhân: việc dọn dẹp dữ liệu cũ chạy bên trong lúc tạo session (sau khi handler
// upload đã ghi file tạm) nên xoá luôn file vừa upload. Test mô phỏng đúng thứ tự:
// InitDataDirs (dọn rác) → ghi file tạm → dọn dẹp lại (tạo session) → file phải còn.
func TestInitDataDirs_KeepsFileUploadedAfterwards(t *testing.T) {
	root := filepath.Join(t.TempDir(), "duckdb_data")
	SetDuckDBDataRootOverride(root)
	t.Cleanup(func() { SetDuckDBDataRootOverride("") })

	// Rác của lần chạy trước (chưa có cấu trúc thư mục do override).
	staleUpload := filepath.Join(root, "uploads", "duckdb_stale.csv")
	if err := os.MkdirAll(filepath.Dir(staleUpload), 0o755); err != nil {
		t.Fatalf("tạo thư mục uploads: %v", err)
	}
	if err := os.WriteFile(staleUpload, []byte("a\n1\n"), 0o644); err != nil {
		t.Fatalf("ghi file rác: %v", err)
	}

	if err := InitDataDirs(); err != nil {
		t.Fatalf("InitDataDirs lỗi: %v", err)
	}

	// 1. Rác cũ phải bị xoá, thư mục con phải được tạo.
	if _, err := os.Stat(staleUpload); !os.IsNotExist(err) {
		t.Fatalf("rác cũ trong uploads/ phải bị xoá, nhưng vẫn còn (err=%v)", err)
	}
	for _, sub := range []string{"sessions", "sheets", "uploads", "bin"} {
		if info, err := os.Stat(filepath.Join(root, sub)); err != nil || !info.IsDir() {
			t.Fatalf("thư mục %s phải tồn tại: %v", sub, err)
		}
	}

	// 2. File vừa upload (ghi SAU lần dọn dẹp đầu) phải sống sót.
	freshUpload := filepath.Join(UploadsDir(), "duckdb_fresh.xls")
	if err := os.WriteFile(freshUpload, []byte("dummy"), 0o644); err != nil {
		t.Fatalf("ghi file upload: %v", err)
	}

	// 3. getOrCreateSession gọi lại bước dọn dẹp → không được xoá file vừa upload.
	initDuckDBDataCleanup()
	if _, err := os.Stat(freshUpload); err != nil {
		t.Fatalf("file vừa upload bị dọn dẹp xoá mất: %v", err)
	}
}

// TestCleanupJunk_RemovesUploads kiểm tra dọn rác thủ công vẫn xoá uploads/ như mong đợi.
func TestCleanupJunk_RemovesUploads(t *testing.T) {
	root := filepath.Join(t.TempDir(), "duckdb_data")
	SetDuckDBDataRootOverride(root)
	t.Cleanup(func() { SetDuckDBDataRootOverride("") })

	if err := InitDataDirs(); err != nil {
		t.Fatalf("InitDataDirs lỗi: %v", err)
	}

	upload := filepath.Join(UploadsDir(), "duckdb_abc.csv")
	if err := os.WriteFile(upload, []byte("0123456789"), 0o644); err != nil {
		t.Fatalf("ghi file upload: %v", err)
	}

	result := CleanupJunk()
	if _, err := os.Stat(upload); !os.IsNotExist(err) {
		t.Fatalf("CleanupJunk phải xoá file upload, nhưng vẫn còn (err=%v)", err)
	}
	if result.BytesFreed < 10 {
		t.Fatalf("kỳ vọng giải phóng >= 10 byte, nhận được %d", result.BytesFreed)
	}
}
