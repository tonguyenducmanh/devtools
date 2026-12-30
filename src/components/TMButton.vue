<template>
  <button @click="debounceHandleClick" class="tm-button noselect" :class="{
    'tm-button-secondary': type == $tmEnum.buttonType.secondary,
    'tm-button-readonly': readOnly,
    'tm-button-no-margin': noMargin,
    'tm-button-icon': iconClass,
    'tm-button-small': isSmallButton,
  }" :disabled="readOnly" :style="borderRadiusStyle">
    <TMIcon v-if="iconClass" :icon="iconClass" />
    <span v-else>
      {{ label.capitalize() }}
    </span>
  </button>
</template>

<script>
import tmEnum from "@/common/TMEnum.js";
import TMStylePremitiveMixin from "@/mixins/TMStylePremitiveMixin.js";
import _ from "@/common/TMCommonFunction.js";

export default {
  name: "TMButton",
  mixins: [TMStylePremitiveMixin],
  created() {
    this.debounceHandleClick = _.debounce(this.handleClick, 300);
  },
  mounted() { },
  emits: ["click"],
  beforeUnmount() {
    if (this.debounceHandleClick?.cancel) {
      this.debounceHandleClick.cancel();
    }
  },
  props: {
    readOnly: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: "Button",
    },
    type: {
      type: String,
      default: tmEnum.buttonType.primary,
    },
    noMargin: {
      type: Boolean,
      default: false,
    },
    iconClass: {
      type: String,
      default: "",
    },
    isSmallButton: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },
  methods: {
    handleClick(e) {
      let me = this;
      e.preventDefault();
      me.$emit("click", e);
    },
  },
};
</script>
<style lang="scss" scoped>
@use "@/styles/tm_control.scss" as control;

// tdmanh1 30/12/2026 pbi <mã> style theo quy tắc chung trong tm_control.scss
.tm-button {
  @include control.surface;
  @include control.text;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: fit-content;
  height: var(--base-component-height);
  margin: var(--padding);
  padding: 0 var(--padding-x-medium);
  border-color: transparent;
  background-color: var(--btn-primary-bg);
  color: var(--selected-item-text-color);
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.tm-button-secondary {
  border-color: var(--border-color);
  background-color: var(--bg-main-color);
  color: var(--text-primary-color);
}

.tm-button:hover:not(:disabled) {
  @include control.accent;
  border-color: var(--focus-color);
}

// nút chính vốn đã là màu nhấn nên hover thì đậm hơn một chút
.tm-button:not(.tm-button-secondary):hover:not(:disabled) {
  background-color: color-mix(in srgb, var(--btn-primary-bg) 85%, #000);
}

.tm-button:focus-visible {
  @include control.focus-ring;
}

.tm-button-small {
  height: var(--small-component-height);
}

.tm-button-no-margin {
  margin: unset;
}

.tm-button-icon {
  width: var(--base-component-height);
  padding: 0;

  .tm-icon {
    @include control.icon;
  }
}

.tm-button-icon.tm-button-small {
  width: var(--small-component-height);
}

.tm-button-readonly {
  opacity: 0.4;
  cursor: not-allowed;

  .tm-icon {
    cursor: not-allowed;
  }
}
</style>
