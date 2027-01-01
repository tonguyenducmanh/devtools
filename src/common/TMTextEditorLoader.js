/**
 * Tải TMTextEditor cùng Monaco tách khỏi gói khởi động rồi đăng ký làm component global.
 * Nơi dựng tool và popup chờ hàm này trước khi render nên bên trong vẫn dùng TMTextEditor như component thường.
 * Created by tdmanh1 01/01/2027
 */
let currentApp = null;
let editorPromise = null;

/**
 * @param {Object} app truyền ở lần gọi đầu tiên trong main.js
 */
export function loadTextEditor(app) {
  if (app) {
    currentApp = app;
  }
  if (!editorPromise) {
    editorPromise = registerTextEditor().catch((error) => {
      editorPromise = null;
      throw error;
    });
  }
  return editorPromise;
}

async function registerTextEditor() {
  let [editor] = await Promise.all([
    import("@/components/TMTextEditor.vue"),
    import("@/common/plugin/TMMonacoEditor.js"),
  ]);
  currentApp.component("TMTextEditor", editor.default);
}
