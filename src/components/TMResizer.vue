<template>
  <div
    class="tm-resizer"
    :class="[`direction-${direction}`, { dragging: isDragging }]"
    @pointerdown="startDrag"
    @pointermove="onDrag"
    @lostpointercapture="stopDrag"
  >
    <div class="tm-resizer-handle">
      <div class="tm-resizer-line"></div>
    </div>
  </div>
</template>

<script>
/**
 * Thanh kéo thả đổi kích thước 2 vùng cạnh nhau.
 * tdmanh1 31/12/2026 chuyển sang pointer event kèm pointer capture để kéo ngang qua iframe
 * không bị khựng, trả thêm số px đã kéo và sự kiện bắt đầu, kết thúc kéo
 */
export default {
  name: "TMResizer",
  emits: ["resizeStart", "resize", "resizeEnd"],
  props: {
    /**
     * Hướng resize: horizontal (ngang) hoặc vertical (dọc)
     */
    direction: {
      type: String,
      default: "horizontal",
      validator: (v) => ["horizontal", "vertical"].includes(v),
    },

    /**
     * Giá trị min cho phần bên trái/trên (%)
     */
    minSize: {
      type: Number,
      default: 5,
    },

    /**
     * Giá trị max cho phần bên trái/trên (%)
     */
    maxSize: {
      type: Number,
      default: 95,
    },
  },

  data() {
    return {
      isDragging: false,
      startPos: 0,
      currentSize: 50, // Giá trị mặc định 50%
    };
  },

  computed: {
    isHorizontal() {
      return this.direction === "horizontal";
    },
  },

  methods: {
    getPointerPos(e) {
      if (this.isHorizontal) {
        return e.clientX;
      }
      return e.clientY;
    },

    startDrag(e) {
      // chỉ nhận chuột trái, ngón tay hoặc bút đầu tiên
      if (e.button !== 0 || !e.isPrimary) return;

      this.isDragging = true;
      this.startPos = this.getPointerPos(e);

      // Giữ con trỏ ở thanh kéo, kể cả khi rê ra ngoài hoặc đi qua iframe
      this.$el.setPointerCapture(e.pointerId);

      // Tránh select text khi drag
      document.body.style.userSelect = "none";

      this.$emit("resizeStart");
    },

    onDrag(e) {
      if (!this.isDragging) return;

      // Lấy vị trí hiện tại
      const currentPos = this.getPointerPos(e);

      // Lấy container cha
      const container = this.$el.parentElement;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const containerSize = this.isHorizontal
        ? containerRect.width
        : containerRect.height;

      // Tính toán vị trí của resizer trong container
      const resizerPos = this.isHorizontal
        ? currentPos - containerRect.left
        : currentPos - containerRect.top;

      // Chuyển đổi sang %
      let newSize = (resizerPos / containerSize) * 100;

      // Giới hạn trong khoảng min-max
      newSize = Math.max(this.minSize, Math.min(this.maxSize, newSize));

      this.currentSize = newSize;

      // Emit sự kiện resize
      this.$emit("resize", {
        leftSize: newSize,
        rightSize: 100 - newSize,
        delta: currentPos - this.startPos,
      });
    },

    stopDrag() {
      if (!this.isDragging) return;

      this.isDragging = false;
      document.body.style.userSelect = "";
      this.$emit("resizeEnd");
    },
  },

  beforeUnmount() {
    // Cleanup khi component bị destroy
    this.stopDrag();
  },
};
</script>

<style scoped>
.tm-resizer {
  position: relative;
  background: transparent;
  z-index: 5;
  flex-shrink: 0;
  /* kéo dài hết chiều ngang vị trí để thanh kéo luôn tràn hết panel,
  nhiều nơi parent dùng align-items: center nên không set sẽ bị co lại */
  align-self: stretch;
  /* để thao tác vuốt trên màn hình cảm ứng là kéo, không phải cuộn trang */
  touch-action: none;
}

/* Horizontal resizer - thanh dọc, kéo theo chiều ngang */
.direction-horizontal {
  width: 8px;
  cursor: col-resize;
  display: flex;
  align-items: center;
  justify-content: center;
}

.direction-horizontal .tm-resizer-handle {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.direction-horizontal .tm-resizer-line {
  width: 2px;
  height: 100%;
  background: var(--border-color);
  border-radius: 2px;
}

/* Vertical resizer - thanh ngang, kéo theo chiều dọc */
.direction-vertical {
  height: 8px;
  cursor: row-resize;
  display: flex;
  align-items: center;
  justify-content: center;
}

.direction-vertical .tm-resizer-handle {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.direction-vertical .tm-resizer-line {
  width: 100%;
  height: 2px;
  background: var(--border-color);
  border-radius: 2px;
}

/* Hover states - chỉ đổi màu, không đổi kích thước */
.tm-resizer:hover .tm-resizer-line,
.tm-resizer.dragging .tm-resizer-line {
  background: var(--focus-color);
}

/* Active dragging state */
.tm-resizer.dragging {
  background: rgba(var(--focus-color, 66, 133, 244), 0.1);
}
</style>
