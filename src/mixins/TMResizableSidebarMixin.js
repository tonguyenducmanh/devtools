import { appState } from "@/stores/TMAppState.js";

// số px rê tay được bỏ qua, tránh bấm nhẹ vào thanh kéo cũng làm ẩn hoặc mở
const DRAG_TOLERANCE = 10;

/**
 * Kéo thả độ rộng cho sidebar và subsidebar, dùng kèm TMResizer.
 * Độ rộng nằm ở appState nên mọi nơi dùng chung một giá trị.
 *
 * Component dùng mixin phải khai báo:
 * - sidebarWidthKey: tên field độ rộng, giống nhau ở appState và user setting
 * - sidebarMinWidth: độ rộng nhỏ nhất (px), kéo hẹp hơn mức này thì ẩn
 * - isSidebarOnRight: sidebar nằm bên phải thanh kéo hay không
 * - isSidebarOpen: sidebar đang mở hay ẩn
 * - getSidebarMaxWidth(): độ rộng lớn nhất (px)
 * - setSidebarOpen(isOpen): đổi trạng thái mở, ẩn trong lúc kéo
 * - saveSidebarOpen(): lưu trạng thái mở, ẩn sau khi kéo xong
 * Created by tdmanh1 31/12/2026
 */
export default {
  data() {
    return {
      dragStartWidth: 0,
      dragStartOpen: true,
    };
  },
  computed: {
    sidebarWidthStyle() {
      let width = Math.max(
        appState[this.sidebarWidthKey],
        this.sidebarMinWidth,
      );
      return { width: `${width}px` };
    },
  },
  methods: {
    onSidebarResizeStart() {
      let me = this;
      me.dragStartWidth = appState[me.sidebarWidthKey];
      me.dragStartOpen = me.isSidebarOpen;
    },

    /**
     * @param {object} sizes do TMResizer trả về, dùng delta là số px đã kéo
     */
    onSidebarResize({ delta }) {
      let me = this;
      let maxWidth = me.getSidebarMaxWidth();
      // cửa sổ hẹp thì độ rộng lớn nhất có thể nhỏ hơn độ rộng nhỏ nhất
      let minWidth = Math.min(me.sidebarMinWidth, maxWidth);
      // đang ẩn thì chỉ cần kéo ra một chút là mở với độ rộng nhỏ nhất
      let newWidth = 0;
      let openThreshold = DRAG_TOLERANCE;
      if (me.dragStartOpen) {
        newWidth = Math.min(me.dragStartWidth, maxWidth);
        newWidth = Math.max(newWidth, minWidth);
        openThreshold = minWidth - DRAG_TOLERANCE;
      }
      if (me.isSidebarOnRight) {
        newWidth -= delta;
      } else {
        newWidth += delta;
      }

      let isOpen = newWidth >= openThreshold;
      if (isOpen !== me.isSidebarOpen) {
        me.setSidebarOpen(isOpen);
      }

      if (isOpen) {
        newWidth = Math.min(newWidth, maxWidth);
        newWidth = Math.max(newWidth, minWidth);
        appState[me.sidebarWidthKey] = Math.round(newWidth);
      } else {
        // độ rộng dùng chung nên khi kéo để ẩn thì trả lại độ rộng cũ,
        // tránh làm hẹp sidebar của các tool khác
        appState[me.sidebarWidthKey] = me.dragStartWidth;
      }
    },

    async onSidebarResizeEnd() {
      let me = this;
      let width = appState[me.sidebarWidthKey];
      let isOpenChanged = me.isSidebarOpen !== me.dragStartOpen;
      // lưu lần lượt vì saveUserSettings đọc rồi ghi lại toàn bộ setting
      if (width !== me.dragStartWidth) {
        await me.$tmUtility.saveUserSettings(me.sidebarWidthKey, width);
      }
      if (isOpenChanged) {
        await me.saveSidebarOpen();
      }
    },
  },
};
