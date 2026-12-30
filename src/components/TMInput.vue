<template>
  <div
    class="tm-input"
    :class="{
      'flex-col': isLabelTop,
      'tm-input-read-only': readOnly,
      'tm-input-no-margin': noMargin,
    }"
  >
    <div class="tm-label" :class="{ 'tm-label-top': isLabelTop }" v-if="label">
      {{ label.capitalize() }}
    </div>
    <input
      :placeholder="placeHolder || $t('i18nCommon.typeInput')"
      :value="modelValue"
      @input="changeInputValue"
      :disabled="readOnly"
      spellcheck="false"
      :type="inputType"
      :name="inputId"
      :ref="inputId"
      :style="borderRadiusStyle"
      autocomplete="off"
      v-click-outside="handleInputClickOutSide"
    />
    <slot></slot>
  </div>
</template>

<script>
import TMStylePremitiveMixin from "@/mixins/TMStylePremitiveMixin.js";

export default {
  name: "TMInput",
  mixins: [TMStylePremitiveMixin],

  created() {},
  mounted() {},
  methods: {},
  computed: {
    inputId() {
      return `tm-input-${this.$.uid}`;
    },
  },
  props: {
    placeHolder: {
      type: [String, Number],
      default: null,
    },
    modelValue: {
      type: [String, Number],
      default: null,
    },
    readOnly: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: null,
    },
    isLabelTop: {
      type: Boolean,
      default: false,
    },
    inputType: {
      type: String,
      default: "text",
      validator: (prop) => ["text", "password", "number"].includes(prop),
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
      let valueEmit = e.target.value;
      // e.target.value luôn trả về giá trị là kiểu text
      if (me.inputType == "number") {
        valueEmit = valueEmit === "" ? 0 : Number(valueEmit);
      }
      me.$emit("update:modelValue", valueEmit);
    },
    handleInputClickOutSide() {
      let me = this;
      me.$emit("clickOutSide");
    },
    focus() {
      let me = this;
      me.$refs[me.inputId].focus();
    },
  },
};
</script>
<style lang="scss" scoped>
@use "@/styles/tm_control.scss" as control;

// tdmanh1 30/12/2026 pbi <mã> style theo quy tắc chung trong tm_control.scss
.tm-input {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  margin: var(--padding);

  .tm-label {
    @include control.label;
    padding-right: var(--padding);
  }

  .tm-label-top {
    padding-bottom: var(--padding-medium);
  }

  input {
    @include control.field;
    width: 100%;
    min-width: 0;
    padding: 0 var(--padding);

    &::placeholder {
      color: var(--text-secondary-color);
      opacity: var(--placeholder-opacity);
    }

    &:hover {
      @include control.field-hover;
    }

    &:focus {
      @include control.field-focus;
      // ô ghép liền với combobox thì viền focus nằm trên viền của ô bên cạnh
      position: relative;
      z-index: 1;
    }
  }
}

.tm-input-read-only input,
.tm-input-read-only input:hover {
  @include control.field-read-only;
}

.tm-input-no-margin {
  margin: unset;
}

/* Chrome, Edge, Safari */
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Firefox */
input[type="number"] {
  -moz-appearance: textfield;
}
</style>
