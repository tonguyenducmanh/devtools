<template>
  <!-- Trigger vô hình ở mép phải, fixed riêng -->
  <div
    v-if="zenMode"
    class="tm-sub-sidebar-zen-trigger"
    @mouseenter="onZenMouseEnter"
    @mouseleave="onZenMouseLeave"
  ></div>
  <!--
    Trong zen mode, toàn bộ wrapper được fixed bên phải và trượt ra/vào.
    Các slot (menu, main) bên trong .tm-sub-sidebar-content được cuộn theo.
  -->
  <div
    ref="wrapper"
    class="flex flex-col tm-sub-sidebar-wrapper"
    :class="{
      'tm-sub-sidebar-wrapper--zen': zenMode,
      'tm-sub-sidebar-wrapper--zen-hover': zenHover,
    }"
    @mouseenter="onZenMouseEnter"
    @mouseleave="onZenMouseLeave"
  >
    <!-- phần nội dung sidebar -->
    <div
      class="flex tm-sub-sidebar"
      :class="{
        'tm-sub-sidebar-collaspe': !modelValue,
        'tm-sub-sidebar-zen': zenMode,
      }"
    >
      <!-- tdmanh1 31/12/2026 thanh ngăn cách main area và sidebar area, kéo để đổi độ rộng,
      kéo nhỏ hết cỡ thì ẩn
      <div v-show="showContent" class="divide"></div>
      -->
      <TMResizer
        v-if="!zenMode"
        direction="horizontal"
        v-tooltip="resizerTooltip"
        @resizeStart="onSidebarResizeStart"
        @resize="onSidebarResize"
        @resizeEnd="onSidebarResizeEnd"
      />
      <div
        v-show="showContent"
        class="flex flex-col tm-sub-sidebar-content"
        :style="sidebarWidthStyle"
      >
        <div v-show="$slots.menu" class="tm-sidebar-menu">
          <slot name="menu" />
        </div>
        <slot name="main" />
      </div>
      <!-- tdmanh1 31/12/2026 thay nút ẩn hiện bằng TMResizer ở trên
      <TMToggleArea
        v-if="!zenMode"
        :class="{ 'tm-sub-sidebar-collaspe-toggle': !modelValue }"
        :collapsed="!modelValue"
        v-tooltip="modelValue ? computedHideTooltip : computedShowTooltip"
        edge="right"
        @toggle="toggleSidebar"
      />
      -->
    </div>
    <!-- hết phần nội dung sidebar -->
  </div>
</template>

<script>
// tdmanh1 31/12/2026 thay TMToggleArea bằng TMResizer (đăng ký global)
//import TMToggleArea from "@/components/TMToggleArea.vue";
import TMResizableSidebarMixin from "@/mixins/TMResizableSidebarMixin.js";
import { appState } from "@/stores/TMAppState.js";
export default {
  name: "TMSubSidebar",
  //components: { TMToggleArea },
  mixins: [TMResizableSidebarMixin],
  emits: ["update:modelValue", "toggleSidebar"],
  props: {
    modelValue: {
      type: Boolean,
      default: true,
    },
    showTooltip: {
      type: String,
      default: null,
    },
    hideTooltip: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      open: false,
      zenHover: false,
      zenHideTimer: null,
      sidebarWidthKey: "subSidebarWidth",
      sidebarMinWidth: 300,
      isSidebarOnRight: true,
    };
  },
  beforeUnmount() {
    clearTimeout(this.zenHideTimer);
  },
  methods: {
    onZenMouseEnter() {
      clearTimeout(this.zenHideTimer);
      this.zenHover = true;
    },
    onZenMouseLeave() {
      clearTimeout(this.zenHideTimer);
      this.zenHideTimer = setTimeout(() => {
        this.zenHover = false;
      }, 400);
    },
    // tdmanh1 31/12/2026 thay nút ẩn hiện bằng thanh kéo độ rộng
    // async toggleSidebar() {
    //   let me = this;
    //   me.$emit("update:modelValue", !me.modelValue);
    //   me.$emit("toggleSidebar");
    // },
    getSidebarMaxWidth() {
      return this.$refs.wrapper.parentElement.clientWidth / 2;
    },
    setSidebarOpen(isOpen) {
      this.$emit("update:modelValue", isOpen);
    },
    saveSidebarOpen() {
      // tool cha nghe sự kiện này để lưu currentConfigLayout
      this.$emit("toggleSidebar");
    },
  },
  computed: {
    zenMode() {
      return appState.zenMode;
    },
    showContent() {
      return appState.zenMode || this.modelValue;
    },
    isSidebarOpen() {
      return this.modelValue;
    },
    resizerTooltip() {
      if (this.modelValue) {
        return this.computedHideTooltip;
      }
      return this.computedShowTooltip;
    },
    computedShowTooltip() {
      let me = this;
      if (me.showTooltip) {
        return me.showTooltip;
      } else {
        return me.$t("i18nCommon.subSidebar.showTooltip");
      }
    },
    computedHideTooltip() {
      let me = this;
      if (me.hideTooltip) {
        return me.hideTooltip;
      } else {
        return me.$t("i18nCommon.subSidebar.hideTooltip");
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.tm-sub-sidebar-wrapper {
  height: 100%;
  // tdmanh1 31/12/2026 không để main area ép nhỏ, cũng không chiếm quá nửa tool khi thu nhỏ cửa sổ
  // (cộng thêm phần lề và thanh kéo nằm ngoài độ rộng nội dung)
  flex-shrink: 0;
  max-width: calc(50% + 2 * var(--padding));
}

.tm-sub-sidebar {
  flex: 1;
  min-height: 0;
  position: relative;
  max-width: 100%;
  margin-left: var(--padding);
  .tm-sub-sidebar-content {
    // tdmanh1 31/12/2026 độ rộng lấy từ sidebarWidthStyle
    // width: 300px;
    min-width: 0;
    height: 100%;
    position: relative;
    padding-left: var(--padding);
  }
  // tdmanh1 31/12/2026 TMResizer thay cho thanh ngăn cách cũ
  // .divide {
  //   width: var(--padding);
  //   height: 100%;
  //   background-color: var(--bg-layer-color);
  //   border-radius: var(--border-radius);
  // }
}
.tm-sub-sidebar-zen {
  margin-left: unset;
  .tm-sub-sidebar-content {
    padding-left: unset;
  }
}
.tm-sub-sidebar-collaspe {
  margin-left: unset;
}
// tdmanh1 31/12/2026 không còn nút ẩn hiện
// .tm-sub-sidebar-collaspe-toggle {
//   margin-right: var(--padding);
// }
.tm-sidebar-menu {
  width: 100%;
  // background-color: var(--bg-layer-color);
  border-radius: var(--border-radius);
}

// Zen hover trigger: fixed ở mép phải, chỉ vài px
.tm-sub-sidebar-zen-trigger {
  position: fixed;
  right: 0;
  top: 0;
  width: var(--padding);
  height: 100vh;
  z-index: 99;
}

// Zen mode: floating panel with background, gaps, rounded corners
.tm-sub-sidebar-wrapper--zen {
  position: fixed;
  right: var(--padding);
  top: 50px;
  height: calc(100vh - 100px);
  z-index: 100;
  transform: translateX(calc(100% + var(--padding)));
  transition:
    transform 0.3s ease-in-out,
    opacity 0.3s ease-in-out;
  opacity: 0.6;
  background-color: var(--bg-main-color);
  border-radius: var(--border-radius);
  overflow: hidden;
  padding: var(--padding);

  // tdmanh1 31/12/2026 zen mode không render TMResizer nên không cần ẩn
  // .divide {
  //   display: none;
  // }

  &:hover,
  &.tm-sub-sidebar-wrapper--zen-hover {
    transform: translateX(0);
    opacity: 1;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
  }
}
</style>
