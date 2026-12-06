package api_app

import (
	"net/http"
	"tm_config"
	"tm_core_service/internal/database"
	"tm_core_service/internal/database/duckdb"
	"tm_core_service/internal/middleware"
	"tm_core_service/internal/router"
	"tm_core_service/internal/service"
	"tm_core_service/tm_common"
)

// build dữ liệu database
func InitDatabase() {
	database.InitDatabase()
}

// khởi chạy api app
func RunAPIApp() {
	port := tm_config.GetConfigGlobal().APIConfig.Port
	mockPort := tm_config.GetConfigGlobal().MockAPIConfig.Port

	// Chuẩn bị duckdb_data/ + dọn dữ liệu tạm còn lại của lần chạy trước.
	// Chỉ cảnh báo nếu thất bại: tool DuckDB sẽ báo lỗi cụ thể khi user thực sự dùng.
	if err := duckdb.InitDataDirs(); err != nil {
		tm_common.LogError("Không khởi tạo được thư mục dữ liệu DuckDB: " + err.Error())
	}

	app := http.NewServeMux()

	addRoute(app)

	// Khởi tạo mock API service trên port riêng và tự động start tất cả mock APIs
	service.InitMockAPIService(mockPort)

	// inject 1 số kịch bản chung toàn chương tình vào handler
	var handler = tm_common.BuildHanlderAPICommon(app)

	// Xâu chuỗi Middlewares: CORS -> Router
	finalHandler := middleware.ApplyCORS(handler)

	addr := tm_common.BuildRunningAddressServer("Server Agent API", &port)

	if err := http.ListenAndServe(addr, finalHandler); err != nil {
		panic(err)
	}
}

// thêm các route xử lý nghiệp vụ
func addRoute(app *http.ServeMux) {
	// Inject router cho từng nghiệp vụ
	router.InjectCommonRouter(app)
	router.InjectAPITestingRouter(app)
	router.InjectMockAPIRouter(app)
	router.InjectFileOpsRouter(app)
	
	router.InjectAppDataMiner(app)
	router.InjectRDPRouter(app)
	router.InjectRDPConnectionRouter(app)
	router.InjectPostgreSQLRouter(app)
	router.InjectUltraViewerRouter(app)
	router.InjectDuckDBRouter(app)
}
