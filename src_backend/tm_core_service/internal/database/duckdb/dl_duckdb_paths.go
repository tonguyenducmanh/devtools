// Package duckdb cung cấp tầng data access cho DuckDB qua CLI.
//
// File này quản lý các đường dẫn lưu trữ dữ liệu DuckDB. Tất cả dữ liệu
// (session .duckdb, file parquet tạm, file upload tạm, CLI + extension embedded)
// nằm dưới MỘT thư mục con cạnh file thực thi tên "duckdb_data".
//
// Cấu trúc thư mục:
//   <exe_dir>/duckdb_data/
//     ├── sessions/     # file .duckdb + .wal (tên có gắn version CLI)
//     ├── sheets/       # thư mục parquet tạm cho từng sheet (duckdb_sheet_*)
//     ├── uploads/      # file upload tạm (duckdb_<uuid>.<ext>)
//     └── bin/          # DuckDB CLI embedded + extension rusty_sheet

package duckdb

import (
	"bytes"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"sync"

	"tm_core_service/internal/database"
)

// duckdbDataRootOverride cho phép test ghi đè thư mục gốc (không dùng trong production).
var duckdbDataRootOverride string

var (
	duckdbDataRootOnce sync.Once
	duckdbDataRootErr  error
	duckdbDataRoot     string
)

// resolveDuckDBDataRoot trả về thư mục gốc duckdb_data cạnh file thực thi.
// Tạo thư mục con sessions/, sheets/, uploads/, bin/ nếu chưa có.
func resolveDuckDBDataRoot() (string, error) {
	duckdbDataRootOnce.Do(func() {
		if duckdbDataRootOverride != "" {
			duckdbDataRoot = duckdbDataRootOverride
		} else {
			exeDir := database.ExecutableDir()
			duckdbDataRoot = filepath.Join(exeDir, "duckdb_data")
		}

		// Tạo cấu trúc thư mục con
		subDirs := []string{"sessions", "sheets", "uploads", "bin"}
		for _, sub := range subDirs {
			dir := filepath.Join(duckdbDataRoot, sub)
			if err := os.MkdirAll(dir, 0755); err != nil {
				duckdbDataRootErr = fmt.Errorf("tạo thư mục %s thất bại: %w", dir, err)
				return
			}
		}
	})

	if duckdbDataRootErr != nil {
		return "", duckdbDataRootErr
	}
	return duckdbDataRoot, nil
}

// getDuckDBDataRoot trả về thư mục gốc duckdb_data cạnh file thực thi.
// Panic nếu không xác định được thư mục thực thi hoặc không tạo được thư mục.
func getDuckDBDataRoot() string {
	root, err := resolveDuckDBDataRoot()
	if err != nil {
		panic(err)
	}
	return root
}

// InitDataDirs tạo cấu trúc thư mục duckdb_data và dọn dữ liệu cũ đúng 1 lần per process.
//
// PHẢI gọi hàm này TRƯỚC khi ghi file tạm vào duckdb_data/uploads/ (vd đầu handler upload).
// Lý do: lần dọn dẹp đầu tiên xoá sạch uploads/, nếu chạy sau khi file đã được ghi
// (như trước đây — dọn dẹp nằm trong getOrCreateSession) thì file vừa upload bị xoá
// ngay trước khi nạp vào DuckDB → "open .../uploads/duckdb_xxx.xls: no such file or directory".
func InitDataDirs() error {
	if _, err := resolveDuckDBDataRoot(); err != nil {
		return err
	}
	initDuckDBDataCleanup()
	return nil
}

// SetDuckDBDataRootOverride ghi đè thư mục gốc cho test.
// Chỉ dùng trong test; production không được gọi hàm này.
func SetDuckDBDataRootOverride(path string) {
	duckdbDataRootOverride = path
	duckdbDataRoot = ""
	duckdbDataRootOnce = sync.Once{}
	duckdbDataRootErr = nil
	// Thư mục gốc mới thì phải được dọn dẹp theo đúng 1 lần cho gốc đó
	// (nếu không, test override sẽ không kiểm chứng được hành vi dọn dẹp).
	duckdbDataCleanupOnce = sync.Once{}
}

// DuckDBDataRoot trả về thư mục gốc duckdb_data (dùng cho test/debug).
func DuckDBDataRoot() string {
	return getDuckDBDataRoot()
}

// SessionsDir trả về thư mục chứa file session .duckdb.
func SessionsDir() string {
	return filepath.Join(getDuckDBDataRoot(), "sessions")
}

// SheetsDir trả về thư mục gốc chứa các thư mục parquet tạm của sheet.
func SheetsDir() string {
	return filepath.Join(getDuckDBDataRoot(), "sheets")
}

// UploadsDir trả về thư mục chứa file upload tạm.
func UploadsDir() string {
	return filepath.Join(getDuckDBDataRoot(), "uploads")
}

// BinDir trả về thư mục chứa CLI embedded và extension rusty_sheet.
func BinDir() string {
	return filepath.Join(getDuckDBDataRoot(), "bin")
}

// sessionFilePath sinh đường dẫn file session với version CLI trong tên.
// Format: sessions/<sessionID>_v<version>.duckdb
// version được làm sạch: bỏ prefix "v", chỉ giữ số và dấu chấm (vd "1.5.6").
func sessionFilePath(sessionID, cliVersion string) string {
	ver := sanitizeVersion(cliVersion)
	return filepath.Join(SessionsDir(), fmt.Sprintf("%s_v%s.duckdb", sessionID, ver))
}

// sanitizeVersion làm sạch chuỗi version: bỏ "v" đầu, chỉ giữ [0-9.].
func sanitizeVersion(v string) string {
	v = strings.TrimSpace(v)
	v = strings.TrimPrefix(v, "v")
	var b strings.Builder
	for _, r := range v {
		if (r >= '0' && r <= '9') || r == '.' {
			b.WriteRune(r)
		}
	}
	if b.Len() == 0 {
		return "unknown"
	}
	return b.String()
}

// getOrCreateSessionDBFile trả về đường dẫn file session.
// Đã bao gồm version CLI trong tên file để tránh conflict giữa các version.
func getOrCreateSessionDBFile(sessionID string) (string, error) {
	cliPath, err := getEmbeddedDuckDBCLI()
	if err != nil {
		return "", err
	}

	// Lấy version từ CLI (chạy --version)
	version, err := getCLIVersion(cliPath)
	if err != nil {
		return "", fmt.Errorf("không đọc được version DuckDB CLI: %w", err)
	}

	dbFile := sessionFilePath(sessionID, version)

	return dbFile, nil
}

// getCLIVersion chạy `duckdb --version` và trả về chuỗi version (vd "v1.5.6").
func getCLIVersion(cliPath string) (string, error) {
	cmd := exec.Command(cliPath, "--version")
	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("chạy duckdb --version thất bại: %w (stderr: %s)", err, stderr.String())
	}
	return strings.TrimSpace(stdout.String()), nil
}

// duckdbDataCleanupOnce đảm bảo việc dọn dẹp dữ liệu cũ chỉ chạy 1 lần cho mỗi process.
// Trước đây Once được khai báo cục bộ trong initDuckDBDataCleanup nên lần nào gọi cũng
// chạy lại → mỗi session mới đều xoá sạch uploads/ của tất cả session đang sống.
var duckdbDataCleanupOnce sync.Once

// initDuckDBDataCleanup dọn dẹp dữ liệu cũ khi daemon khởi động (hoặc lần đầu tạo session).
// Xoá toàn bộ nội dung sessions/, sheets/, uploads/ (session chỉ sống trong memory).
// Cùng lúc đó dọn 1 lần rác cũ trong os.TempDir() từ các bản trước.
func initDuckDBDataCleanup() {
	duckdbDataCleanupOnce.Do(func() {
		cleanDuckDBDataDirs()
		cleanLegacyTempJunk()
	})
}

// cleanDuckDBDataDirs xoá sạch nội dung sessions/, sheets/, uploads/.
// KHÔNG xoá bin/ (chứa CLI + extension).
func cleanDuckDBDataDirs() {
	dirs := []string{SessionsDir(), SheetsDir(), UploadsDir()}
	for _, dir := range dirs {
		entries, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		for _, entry := range entries {
			path := filepath.Join(dir, entry.Name())
			_ = os.RemoveAll(path)
		}
	}
}

// cleanLegacyTempJunk dọn rác cũ trong os.TempDir() từ các bản trước.
// Chỉ xoá các mẫu đã biết: duckdb_session_*.duckdb(.wal), thư mục duckdb_sheet_*,
// duckdb_<uuid>.<ext> (kể cả hậu tố _converted), thư mục devtools-duckdb.
func cleanLegacyTempJunk() {
	tempDir := os.TempDir()
	entries, err := os.ReadDir(tempDir)
	if err != nil {
		return
	}

	// Regex cho duckdb_session_<uuid>.duckdb(.wal)
	sessionPattern := regexp.MustCompile(`^duckdb_session_[0-9a-f-]{36}\.duckdb(\.wal)?$`)
	// Regex cho duckdb_<uuid>.<ext> (kể cả _converted)
	uploadPattern := regexp.MustCompile(`^duckdb_[0-9a-f-]{36}(_converted)?\.[a-z]+$`)

	for _, entry := range entries {
		name := entry.Name()
		path := filepath.Join(tempDir, name)

		// duckdb_session_*.duckdb(.wal)
		if sessionPattern.MatchString(name) {
			_ = os.Remove(path)
			continue
		}

		// thư mục duckdb_sheet_*
		if entry.IsDir() && strings.HasPrefix(name, "duckdb_sheet_") {
			_ = os.RemoveAll(path)
			continue
		}

		// duckdb_<uuid>.<ext>
		if uploadPattern.MatchString(name) {
			_ = os.Remove(path)
			continue
		}

		// thư mục devtools-duckdb
		if entry.IsDir() && name == "devtools-duckdb" {
			_ = os.RemoveAll(path)
		}
	}
}

// CleanupJunkResult kết quả của CleanupJunk.
type CleanupJunkResult struct {
	FilesRemoved int64
	DirsRemoved  int64
	BytesFreed   int64
	Failed       int64
}

// CleanupJunk dọn toàn bộ dữ liệu DuckDB tạm (session, sheet, upload) và rác cũ trong temp.
// - Drop tất cả session trong memory
// - Xoá toàn bộ sessions/, sheets/, uploads/
// - Dọn rác cũ trong os.TempDir() (cùng mẫu với cleanLegacyTempJunk)
// - KHÔNG xoá bin/
// Trả về thống kê: số file/thư mục đã xoá, dung lượng giải phóng, số mục thất bại.
func CleanupJunk() CleanupJunkResult {
	var result CleanupJunkResult

	// 1. Drop tất cả session trong memory (cũng xoá file session + .wal + file tạm của session)
	sessionStore.Range(func(key, value any) bool {
		sessionID := key.(string)
		sess := value.(*duckdbSession)
		sess.mu.Lock()
		for _, f := range sess.files {
			if f.FilePath != "" {
				addSizeAndRemove(&result, f.FilePath)
			}
		}
		if sess.dbFile != "" {
			addSizeAndRemove(&result, sess.dbFile)
			addSizeAndRemove(&result, sess.dbFile+".wal")
		}
		sess.files = nil
		sess.mu.Unlock()
		sessionStore.Delete(sessionID)
		return true
	})

	// 2. Xoá toàn bộ sessions/, sheets/, uploads/
	dirs := []string{SessionsDir(), SheetsDir(), UploadsDir()}
	for _, dir := range dirs {
		entries, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		for _, entry := range entries {
			path := filepath.Join(dir, entry.Name())
			addSizeAndRemove(&result, path)
		}
	}

	// 3. Dọn rác cũ trong os.TempDir()
	cleanLegacyTempJunkWithStats(&result)

	return result
}

// addSizeAndRemove tính dung lượng trước khi xoá, rồi xoá file/thư mục.
func addSizeAndRemove(result *CleanupJunkResult, path string) {
	info, err := os.Stat(path)
	if err != nil {
		result.Failed++
		return
	}
	if info.IsDir() {
		// Tính dung lượng thư mục
		size := dirSize(path)
		result.BytesFreed += size
		if err := os.RemoveAll(path); err != nil {
			result.Failed++
		} else {
			result.DirsRemoved++
		}
	} else {
		result.BytesFreed += info.Size()
		if err := os.Remove(path); err != nil {
			result.Failed++
		} else {
			result.FilesRemoved++
		}
	}
}

// dirSize tính tổng kích thước file trong thư mục (đệ quy).
func dirSize(path string) int64 {
	var total int64
	filepath.WalkDir(path, func(p string, d os.DirEntry, err error) error {
		if err != nil {
			return nil
		}
		if !d.IsDir() {
			if info, err := d.Info(); err == nil {
				total += info.Size()
			}
		}
		return nil
	})
	return total
}

// cleanLegacyTempJunkWithStats dọn rác cũ trong os.TempDir() và cập nhật stats.
func cleanLegacyTempJunkWithStats(result *CleanupJunkResult) {
	tempDir := os.TempDir()
	entries, err := os.ReadDir(tempDir)
	if err != nil {
		return
	}

	sessionPattern := regexp.MustCompile(`^duckdb_session_[0-9a-f-]{36}\.duckdb(\.wal)?$`)
	uploadPattern := regexp.MustCompile(`^duckdb_[0-9a-f-]{36}(_converted)?\.[a-z]+$`)

	for _, entry := range entries {
		name := entry.Name()
		path := filepath.Join(tempDir, name)

		if sessionPattern.MatchString(name) {
			addSizeAndRemove(result, path)
			continue
		}

		if entry.IsDir() && strings.HasPrefix(name, "duckdb_sheet_") {
			addSizeAndRemove(result, path)
			continue
		}

		if uploadPattern.MatchString(name) {
			addSizeAndRemove(result, path)
			continue
		}

		if entry.IsDir() && name == "devtools-duckdb" {
			addSizeAndRemove(result, path)
		}
	}
}