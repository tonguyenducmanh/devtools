import tmEnum from "@/common/TMEnum.js";

/**
 * Config default toàn bộ thiết lập mặc định mà user có thể cấu hình bằng tay
 */
export function getUserSettingDefault() {
  return {
    theme: "github-light",
    appFont: tmEnum.appFont.Default,
    currentLanguage: "vi",
    agentURL: window.__env?.APITesting?.agentServer,
    wrapTab: true,
    wrapText: true,
    showSideBar: true,
    // tdmanh1 31/12/2026 độ rộng (px) user đã kéo của sidebar và subsidebar
    sidebarWidth: 190,
    subSidebarWidth: 300,
    // danh sách công cụ hiển thị ở sidebar hay ở header
    sideBarMenuPosition: tmEnum.sideBarMenuPosition.Sidebar,
    cursorEffect: "off",
  };
}
