<template>
  <div
    v-show="hasActiveAction && isLayoutLoaded"
    class="tm-floating-toolbar"
    :class="{
      'tm-floating-toolbar-dragging': isDragging,
      'tm-floating-toolbar-vertical': isVertical,
    }"
    :style="toolbarStyle"
  >
    <div
      ref="dragHandle"
      class="tm-floating-toolbar__btn tm-floating-toolbar__drag-handle"
      v-tooltip="dragTooltip"
      @pointerdown="startDrag"
      @pointermove="onDrag"
      @pointerup="stopDrag"
      @pointercancel="stopDrag"
    >
      <TMIcon icon="tm-drag-icon" />
    </div>
    <button
      type="button"
      class="tm-floating-toolbar__btn"
      v-tooltip="directionTooltip"
      :aria-label="directionTooltip"
      @mousedown.prevent
      @click="toggleDirection"
    >
      <TMIcon icon="tm-toolbar-direction-icon" />
    </button>
    <!-- mousedown.prevent để bấm nút không làm mất focus và vùng chọn của ô nhập liệu -->
    <button
      v-for="action in actions"
      :key="action.key"
      type="button"
      class="tm-floating-toolbar__btn"
      :class="{ 'tm-floating-toolbar__btn-active': action.active }"
      v-tooltip="getActionTooltip(action)"
      :aria-label="action.tooltip"
      :aria-pressed="action.active"
      :disabled="action.disabled"
      @mousedown.prevent
      @mouseleave="clickedKey = null"
      @click="runAction(action, $event)"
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
    /**
     * danh sách nút, mỗi phần tử gồm key, icon, tooltip, disabled, run
     * tdmanh1 31/12/2026 thêm active cho nút dạng bật tắt, nút thường thì không truyền
     */
    actions: {
      type: Array,
      default: () => [],
    },
    /** khoảng cách tới mép phải khi chưa kéo */
    rightOffset: {
      type: Number,
      default: 8,
    },
    /**
     * hướng mặc định khi người dùng chưa tự chọn, true thì xếp dọc và ban đầu nằm bên trái,
     * false thì xếp ngang và nằm bên phải
     */
    vertical: {
      type: Boolean,
      default: false,
    },
    /** khóa cố định để lưu hướng và vị trí, không truyền thì không lưu */
    cacheKey: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      // null nghĩa là chưa kéo, thanh công cụ nằm ở góc trên bên phải, dạng dọc thì góc trên bên trái
      position: null,
      isDragging: false,
      // tdmanh1 31/12/2026 người dùng chủ động kéo tràn cạnh dưới hoặc cạnh phải của khung
      isOverflow: false,
      isVertical: this.vertical,
      // đọc cache xong mới hiện để thanh công cụ không nháy từ mặc định sang hướng và vị trí đã lưu
      isLayoutLoaded: false,
      // nút vừa bấm, ẩn tooltip của nút này tới khi chuột rời đi
      clickedKey: null,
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
    directionTooltip() {
      if (this.isVertical) {
        return this.$t("i18nCommon.tmfulltab.switchToHorizontal");
      }
      return this.$t("i18nCommon.tmfulltab.switchToVertical");
    },
    toolbarStyle() {
      if (this.position) {
        return {
          left: `${this.position.left}px`,
          top: `${this.position.top}px`,
          right: "auto",
        };
      }
      if (this.isVertical) {
        return { left: `${EDGE_GAP}px` };
      }
      // tdmanh1 31/12/2026 trừ cả phần chừa bên phải để danh sách nút xuống hàng thay vì tràn qua mép trái
      //return { right: `${this.rightOffset}px` };
      return {
        right: `${this.rightOffset}px`,
        maxWidth: `calc(100% - ${this.rightOffset + EDGE_GAP}px)`,
      };
    },
  },
  created() {
    this.loadLayout();
  },
  activated() {
    // cùng một tool có thể mở ở nhiều tab, quay lại tab thì lấy hướng và vị trí mới nhất đã lưu từ tab khác
    this.loadLayout();
  },
  mounted() {
    // khung chứa hoặc thanh công cụ đổi kích thước thì kéo thanh công cụ về trong khung,
    // tdmanh1 31/12/2026 nếu người dùng đã chủ động kéo tràn thì chỉ giữ cho nút kéo còn hiện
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
    /**
     * Lấy hướng và vị trí người dùng đã chọn ở chỗ này, chưa từng chọn hoặc cache lỗi thì giữ mặc định của màn.
     * Vị trí nằm ngoài khung thì resizeObserver tự kéo về trong khung khi thanh công cụ hiện ra.
     * Created by tdmanh1 30/12/2026 pbi <mã> lưu hướng và vị trí thanh công cụ
     */
    async loadLayout() {
      if (!this.cacheKey) {
        this.isLayoutLoaded = true;
        return;
      }
      try {
        let layout = await this.$tmCache.get(
          this.$tmEnum.cacheConfig.FloatingToolbarLayout,
          { id: this.cacheKey },
        );
        if (typeof layout?.isVertical === "boolean") {
          this.isVertical = layout.isVertical;
        }
        let position = layout?.position;
        if (Number.isFinite(position?.left) && Number.isFinite(position?.top)) {
          this.position = { left: position.left, top: position.top };
          this.isOverflow = layout.isOverflow === true;
        }
      } catch (error) {
        console.error("Load toolbar layout failed:", error);
      } finally {
        this.isLayoutLoaded = true;
      }
    },
    /**
     * Lưu hướng và vị trí hiện tại, position null nghĩa là chưa kéo
     * Created by tdmanh1 30/12/2026 pbi <mã> lưu hướng và vị trí thanh công cụ
     */
    async saveLayout() {
      if (!this.cacheKey) {
        return;
      }
      try {
        await this.$tmCache.set(
          this.$tmEnum.cacheConfig.FloatingToolbarLayout,
          //{ isVertical: this.isVertical, position: this.position },
          {
            isVertical: this.isVertical,
            position: this.position,
            isOverflow: this.isOverflow,
          },
          { id: this.cacheKey },
        );
      } catch (error) {
        console.error("Save toolbar layout failed:", error);
      }
    },
    toggleDirection() {
      this.isVertical = !this.isVertical;
      this.saveLayout();
    },
    /**
     * Bấm xong thì ẩn tooltip để không che menu mở ra ngay dưới nút
     * Created by tdmanh1 30/12/2026 pbi <mã> ẩn tooltip sau khi bấm nút
     */
    getActionTooltip(action) {
      if (this.clickedKey === action.key) {
        return "";
      }
      return action.tooltip;
    },
    runAction(action, event) {
      this.clickedKey = action.key;
      action.run(event);
    },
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
      // đang kéo thì cho tràn, vị trí mới quyết định có còn tràn hay không
      this.isOverflow = true;
      this.moveTo(
        e.clientX - parentRect.left - this.dragOffsetX,
        e.clientY - parentRect.top - this.dragOffsetY,
      );
      this.isOverflow = this.isOutOfParent();
    },
    stopDrag() {
      if (!this.isDragging) {
        return;
      }
      this.isDragging = false;
      this.saveLayout();
    },
    /**
     * Đặt vị trí thanh công cụ, luôn giới hạn trong khung chứa.
     * tdmanh1 31/12/2026 khi isOverflow thì được tràn cạnh dưới và cạnh phải giống cửa sổ Windows,
     * chỉ cần nút kéo còn nằm trọn trong khung để kéo ngược lại được
     */
    moveTo(left, top) {
      let parentEl = this.$el.parentElement;
      // đang bị ẩn (tab không active) thì kích thước bằng 0, giữ nguyên vị trí cũ
      if (!parentEl?.clientWidth || !this.$el.offsetWidth) {
        return;
      }
      //let maxLeft = parentEl.clientWidth - this.$el.offsetWidth - EDGE_GAP;
      //let maxTop = parentEl.clientHeight - this.$el.offsetHeight - EDGE_GAP;
      let visibleWidth = this.$el.offsetWidth;
      let visibleHeight = this.$el.offsetHeight;
      if (this.isOverflow) {
        let handleEl = this.$refs.dragHandle;
        visibleWidth = handleEl.offsetLeft + handleEl.offsetWidth;
        visibleHeight = handleEl.offsetTop + handleEl.offsetHeight;
      }
      let maxLeft = parentEl.clientWidth - visibleWidth - EDGE_GAP;
      let maxTop = parentEl.clientHeight - visibleHeight - EDGE_GAP;
      this.position = {
        left: Math.max(EDGE_GAP, Math.min(left, maxLeft)),
        top: Math.max(EDGE_GAP, Math.min(top, maxTop)),
      };
    },
    /**
     * Vị trí hiện tại có làm thanh công cụ tràn ra ngoài khung chứa không
     * Created by tdmanh1 31/12/2026
     */
    isOutOfParent() {
      let parentEl = this.$el.parentElement;
      if (!parentEl || !this.position) {
        return false;
      }
      return (
        this.position.left + this.$el.offsetWidth > parentEl.clientWidth ||
        this.position.top + this.$el.offsetHeight > parentEl.clientHeight
      );
    },
  },
};
</script>

<style lang="scss" scoped>
@use "@/styles/tm_control.scss" as control;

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
  // tdmanh1 31/12/2026 khung quá nhỏ, xuống hàng hết mức vẫn không đủ chỗ thì mới cuộn
  max-height: calc(100% - 12px);
  overflow: auto;
  scrollbar-width: none;
  padding: 2px;
  border: 1px solid var(--focus-color);
  border-radius: var(--border-radius);
  background-color: var(--bg-main-color);
  color: var(--text-primary-color);
  // tdmanh1 30/12/2026 pbi <mã> đổ bóng giống tooltip trong tm_tooltip.scss
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  user-select: none;
}

// tdmanh1 30/12/2026 pbi <mã> xếp nút theo chiều dọc, vẫn nổi và kéo được như dạng ngang
.tm-floating-toolbar-vertical {
  // tdmanh1 31/12/2026 khung thấp hơn danh sách nút thì tự tách thêm cột.
  // Dùng writing-mode thay cho flex-direction column vì với column, trình duyệt
  // không tự nới chiều rộng của khung khi tách cột nên các nút bị tràn ra ngoài
  // flex-direction: column;
  // flex-wrap: nowrap;
  // max-height: calc(100% - 16px);
  // overflow-y: auto;
  // scrollbar-width: none;
  writing-mode: vertical-lr;
  width: auto;
  height: max-content;

  .tm-floating-toolbar__btn {
    // flex-shrink: 0;
    writing-mode: horizontal-tb;
  }
}

.tm-floating-toolbar__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--small-component-height);
  height: var(--small-component-height);
  padding: 0;
  border: none;
  border-radius: var(--border-radius-inner);
  background-color: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    transform 0.1s ease;

  &:hover:not(:disabled),
  &:focus-visible {
    background-color: var(--focus-color);
    color: var(--selected-item-text-color);
  }

  &:active:not(:disabled) {
    @include control.pressed;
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

// tdmanh1 31/12/2026 nút dạng bật tắt đang bật
.tm-floating-toolbar__btn-active:not(:hover):not(:focus-visible) {
  @include control.accent-soft;
}

.tm-floating-toolbar__drag-handle {
  cursor: grab;
  touch-action: none;
}

.tm-floating-toolbar-dragging .tm-floating-toolbar__drag-handle {
  cursor: grabbing;
}
</style>
