<template>
  <div class="tm-radio" :class="{ 'tm-radio-disabled': disabled }">
    <input
      type="radio"
      class="tm-radio-input"
      :id="inputId"
      :value="value"
      :name="name"
      :checked="modelValue === value"
      @change="handleChange"
      :disabled="disabled"
    />
    <label class="tm-radio-label" v-if="label" :for="inputId">{{
      label.capitalize()
    }}</label>
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: "TMRadio",
  props: {
    value: {
      type: [String, Number, Boolean, Object],
      required: true,
    },
    label: {
      type: String,
      default: null,
    },
    name: {
      type: String,
      required: true,
    },
    modelValue: {
      type: [String, Number, Boolean, Object],
      default: null,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    inputId() {
      return `tm-radio-${this.$.uid}`;
    },
  },
  methods: {
    handleChange(event) {
      this.$emit("update:modelValue", this.value);
    },
  },
};
</script>

<style lang="scss" scoped>
.tm-radio {
  display: inline-flex;
  align-items: center;
  margin-right: var(--padding-medium);
  white-space: nowrap;
  cursor: pointer;
  user-select: none; // Ngăn việc chọn text khi click

  .tm-radio-input {
    appearance: none;
    width: 16px;
    height: 16px;
    border: 1px solid var(--border-color);
    border-radius: 50%;
    background-color: var(--bg-main-color);
    cursor: pointer;
    outline: none;
    position: relative;
    transition: border-color 0.2s ease;

    &:hover {
      border-color: var(--focus-color);
    }

    &:checked {
      border: 1px solid var(--focus-color);
      background-color: var(--focus-color);

      &::before {
        content: "";
        display: block;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: var(--bg-main-color);
      }
    }
  }

  .tm-radio-label {
    margin-left: var(--padding);
    font-size: var(--font-size-medium-rare);
    color: var(--text-primary-color);
    cursor: pointer; // Thêm cursor pointer cho label
  }
}
.tm-radio-disabled {
  opacity: 0.4; // Giảm độ sáng của radio khi disabled
  cursor: not-allowed;
}
</style>
