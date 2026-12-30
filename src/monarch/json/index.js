import { createJSONActions } from "./TMJSONActions.js";
import { deserializeJSONText } from "./TMJSONUtils.js";

/**
 * Language feature cho JSON.
 *
 * Contract chung (xem TMLanguageFeatureRegistry.js):
 * - languages: các language id Monaco mà feature này áp dụng.
 * - getActions(context): danh sách action descriptor cho context menu.
 * - preview.transform(text): biến đổi text gốc thành text chỉ-đọc để xem trước.
 * - preview.tooltipKey: key i18n cho tooltip của nút xem trước trên thanh công cụ nổi.
 * tdmanh1 31/12/2026 bỏ footerControls, nút xem trước do TMTextEditor tự thêm khi feature có preview
 */
const jsonEditorFeature = {
  id: "json",
  languages: ["json"],
  getActions: createJSONActions,
  preview: {
    transform: deserializeJSONText,
    tooltipKey: "i18nCommon.TMTextEditor.jsonPreviewTooltip",
  },
};

export default jsonEditorFeature;
