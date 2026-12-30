<template>
  <span
    class="tm-checkbox-container"
    :class="{
      'tm-checkbox-read-only': readOnly,
      'tm-checkbox-no-margin': noMargin,
    }"
  >
    <label
      class="tm-label no-select"
      :class="{ 'tm-label-checked': modelValue }"
    >
      <input
        type="checkbox"
        :checked="modelValue"
        @input="changeInputValue"
        :disabled="readOnly || variant == $tmEnum.checkboxType.switch"
        :name="inputId"
      />
      <span
        v-if="variant == $tmEnum.checkboxType.checkbox"
        class="flex tm-checkbox-visible"
      >
        <span class="tm-checkbox">
          <span v-if="modelValue" class="tm-checkbox-active"></span>
        </span>
        <span class="tm-label-content">{{ label.capitalize() }}</span>
      </span>
      <span
        v-else-if="variant == $tmEnum.checkboxType.switch"
        class="flex tm-checkbox-visible tm-switch-layout"
      >
        <span class="tm-label-content">{{ label.capitalize() }}</span>
        <button
          type="button"
          class="tm-theme-toggle-switch"
          :class="{ 'tm-switch-dark': modelValue }"
          @click.prevent="toggleSwitch"
        >
          <span class="tm-switch-track">
            <span class="tm-switch-thumb"></span>
          </span>
        </button>
      </span>
    </label>
  </span>
</template>

<script>
import tmEnum from "@/common/TMEnum.js";

export default {
  name: "TMCheckbox",
  created() {},
  mounted() {},
  methods: {},
  computed: {
    inputId() {
      return `tm-radio-group-${this.$.uid}`;
    },
  },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    readOnly: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: null,
    },
    variant: {
      type: Number,
      default: tmEnum.checkboxType.checkbox,
    },
    width: {
      type: String,
      default: "100%",
    },
    noMargin: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      value: null,
    };
  },
  watch: {},
  methods: {
    changeInputValue(e) {
      let me = this;
      me.$emit("update:modelValue", e.target.checked);
      me.$emit("change", e.target.checked);
    },
    toggleSwitch() {
      let me = this;
      if (!me.readOnly) {
        const newValue = !me.modelValue;
        me.$emit("update:modelValue", newValue);
        me.$emit("change", newValue);
      }
    },
  },
};
</script>
<style lang="scss" scoped>
@use "@/styles/tm_control.scss" as control;

// tdmanh1 30/12/2026 pbi <mã> style theo quy tắc chung trong tm_control.scss, trạng thái bật dùng màu nhấn
.tm-checkbox-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  padding: var(--padding);
  box-sizing: border-box;

  .tm-label {
    @include control.text;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    cursor: pointer;
  }

  input {
    position: absolute;
    width: 0;
    opacity: 0;
  }

  .tm-checkbox-visible {
    align-items: center;
    justify-content: flex-start;
    gap: var(--padding);
    width: 100%;

    &.tm-switch-layout {
      display: flex;
      justify-content: space-between;
    }
  }

  .tm-label-content {
    white-space: nowrap;
  }

  .tm-checkbox {
    @include control.surface;
    @include control.icon;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease;
  }

  .tm-label:hover .tm-checkbox,
  .tm-label:hover .tm-switch-track {
    border-color: var(--focus-color);
  }

  .tm-theme-toggle-switch {
    position: relative;
    flex-shrink: 0;
    width: 36px;
    height: 20px;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    cursor: pointer;

    .tm-switch-track {
      @include control.surface;
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 10px;
      background-color: var(--bg-layer-color);
      transition:
        background-color 0.2s ease,
        border-color 0.2s ease;
    }

    .tm-switch-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background-color: var(--text-secondary-color);
      transition:
        transform 0.2s ease,
        background-color 0.2s ease;
    }

    &.tm-switch-dark {
      .tm-switch-track {
        border-color: var(--focus-color);
        background-color: var(--focus-color);
      }

      .tm-switch-thumb {
        transform: translateX(16px);
        background-color: var(--selected-item-text-color);
      }
    }
  }
}

.tm-checkbox-no-margin {
  padding: unset;
  margin: unset;
}

.tm-label-checked .tm-checkbox {
  border-color: var(--focus-color);
  background-color: var(--focus-color);
}

.tm-checkbox-active {
  width: 9px;
  height: 5px;
  border-width: 0 0 2px 2px;
  border-style: solid;
  border-color: var(--selected-item-text-color);
  transform: rotate(-45deg) translate(1px, -1px);
}

.tm-label input:focus-visible + .tm-checkbox-visible {
  .tm-checkbox,
  .tm-switch-track {
    @include control.focus-ring;
  }
}

.tm-theme-toggle-switch:focus-visible .tm-switch-track {
  @include control.focus-ring;
}

.tm-checkbox-read-only {
  opacity: 0.4;

  .tm-label,
  .tm-checkbox,
  .tm-theme-toggle-switch {
    cursor: not-allowed;
  }
}
</style>
