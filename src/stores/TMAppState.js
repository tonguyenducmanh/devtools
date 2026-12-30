import { reactive } from "vue";

export const appState = reactive({
  zenMode: false,
  // "header" → menu công cụ nằm trên thanh header (App.vue không render sidebar)
  // "sidebar" → cột dọc bên trái        "right" → cột dọc bên phải
  sideBarMenuPosition: "sidebar",
  // đã đồng ý điều khoản sử dụng chưa, chưa đồng ý thì chưa hiện màn welcome
  // tdmanh1 30/12/2026 pbi <mã>
  agreementAccepted: false,
  // tdmanh1 31/12/2026 độ rộng (px) của sidebar và subsidebar, mọi tool dùng chung.
  // Giá trị đã lưu được nạp ở TMAppStartup
  sidebarWidth: 190,
  subSidebarWidth: 300,
});
