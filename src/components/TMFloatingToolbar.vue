<template>
  <div
    v-show="hasActiveAction"
    class="tm-floating-toolbar"
    :class="{ 'tm-floating-toolbar-dragging': isDragging }"
    :style="toolbarStyle"
  >
    <div
      class="tm-floating-toolbar__btn tm-floating-toolbar__drag-handle"
      v-tooltip="dragTooltip"
      @pointerdown="startDrag"
      @pointermove="onDrag"
      @pointerup="stopDrag"
      @pointercancel="stopDrag"
    >
      <TMIcon icon="tm-drag-icon" />
    </div>
    <!-- mousedown.prevent để bấm nút không làm mất focus và vùng chọn của ô nhập liệu -->
    <button
      v-for="action in actions"
      :key="action.key"
      type="button"
      class="tm-floating-toolbar__btn"
      v-tooltip="action.tooltip"
      :aria-label="action.tooltip"
      :disabled="action.disabled"
      @mousedown.prevent
      @click="action.run"
    >
      <TMIcon :icon="action.icon" />
    </button>
  </div>
</template>

<script>
// khoảng cách tối thiểu giữa thanh công cụ và mép khung chứa
const EDGE_GAP = 4;

/**
 * Thanh nút thao tác nổi, kéo thả được trong phạm vi phần tử cha (phần tử cha phải có position relative).
 * Component không biết nghiệp vụ, danh sách nút do nơi dùng truyền vào qua actions.
 * Created by tdmanh1 30/12/2026 pbi <mã> bổ sung thanh nút thao tác cho TMTextEditor
 */
export default {
  name: "TMFloatingToolbar",
  props: {
    /** danh sách nút, mỗi phần tử gồm key, icon, tooltip, disabled, run */
    actions: {
      type: Array,
      default: () => [],
    },
    /** khoảng cách tới mép phải khi chưa kéo */
    rightOffset: {
      type: Number,
      default: 8,
    },
  },
  data() {
    return {
      // null nghĩa là chưa kéo, thanh công cụ nằm ở góc trên bên phải
      position: null,
      isDragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0,
    };
  },
  computed: {
    /**
     * Còn ít nhất một nút bấm được thì mới hiện thanh công cụ.
     * Created by tdmanh1 30/12/2026 pbi <mã> ẩn thanh công cụ khi mọi nút đều bị vô hiệu hóa
     */
    hasActiveAction() {
      return this.actions.some((action) => !action.disabled);
    },
    dragTooltip() {
      // đang kéo thì ẩn tooltip để không che nội dung
      if (this.isDragging) {
        return "";
      }
      return this.$t("i18nCommon.tmfulltab.dragToolbar");
    },
    toolbarStyle() {
      if (this.position) {
        return {
          left: `${this.position.left}px`,
          top: `${this.position.top}px`,
          right: "auto",
        };
      }
      return { right: `${this.rightOffset}px` };
    },
  },
  mounted() {
    // khung chứa hoặc thanh công cụ đổi kích thước thì kéo thanh công cụ về trong khung
    this.resizeObserver = new ResizeObserver(() => {
      if (this.position) {
        this.moveTo(this.position.left, this.position.top);
      }
    });
    this.resizeObserver.observe(this.$el);
    this.resizeObserver.observe(this.$el.parentElement);
  },
  beforeUnmount() {
    this.resizeObserver.disconnect();
  },
  methods: {
    startDrag(e) {
      if (e.button !== 0) {
        return;
      }
      e.preventDefault();
      let toolbarRect = this.$el.getBoundingClientRect();
      this.dragOffsetX = e.clientX - toolbarRect.left;
      this.dragOffsetY = e.clientY - toolbarRect.top;
      this.isDragging = true;
      // giữ luồng sự kiện kể cả khi con trỏ đi ra ngoài nút hoặc ngoài cửa sổ
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onDrag(e) {
      if (!this.isDragging) {
        return;
      }
      let parentRect = this.$el.parentElement.getBoundingClientRect();
      this.moveTo(
        e.clientX - parentRect.left - this.dragOffsetX,
        e.clientY - parentRect.top - this.dragOffsetY,
      );
    },
    stopDrag() {
      this.isDragging = false;
    },
    /**
     * Đặt vị trí thanh công cụ, luôn giới hạn trong khung chứa
     */
    moveTo(left, top) {
      let parentEl = this.$el.parentElement;
      // đang bị ẩn (tab không active) thì kích thước bằng 0, giữ nguyên vị trí cũ
      if (!parentEl?.clientWidth || !this.$el.offsetWidth) {
        return;
      }
      let maxLeft = parentEl.clientWidth - this.$el.offsetWidth - EDGE_GAP;
      let maxTop = parentEl.clientHeight - this.$el.offsetHeight - EDGE_GAP;
      this.position = {
        left: Math.max(EDGE_GAP, Math.min(left, maxLeft)),
        top: Math.max(EDGE_GAP, Math.min(top, maxTop)),
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.tm-floating-toolbar {
  position: absolute;
  top: 8px;
  // thấp hơn find widget của Monaco để không che hộp tìm kiếm
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  box-sizing: border-box;
  width: max-content;
  max-width: calc(100% - 8px);
  padding: 2px;
  border: 1px solid var(--focus-color);
  border-radius: var(--border-radius);
  background-color: var(--bg-main-color);
  color: var(--text-primary-color);
  // tdmanh1 30/12/2026 pbi <mã> đổ bóng giống tooltip trong tm_tooltip.scss
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  user-select: none;
}

.tm-floating-toolbar__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--small-component-height);
  height: var(--small-component-height);
  padding: 0;
  border: none;
  border-radius: var(--border-radius);
  background-color: transparent;
  color: inherit;
  cursor: pointer;

  &:hover:not(:disabled),
  &:focus-visible {
    background-color: var(--focus-color);
    color: var(--selected-item-text-color);
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .tm-icon {
    width: 16px;
    height: 16px;
  }
}

.tm-floating-toolbar__drag-handle {
  cursor: grab;
  touch-action: none;
}

.tm-floating-toolbar-dragging .tm-floating-toolbar__drag-handle {
  cursor: grabbing;
}
</style>
