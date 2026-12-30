<template>
  <div
    class="tm-combobox-option"
    :class="{ selected, disabled: option.disabled }"
    @click="handleSelect"
    :style="option.customStyle"
  >
    <slot>{{ option.label.capitalize() }}</slot>
  </div>
</template>

<script>
export default {
  name: "TMComboBoxOption",
  props: {
    option: {
      type: Object,
      required: true,
    },
    selected: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    handleSelect() {
      if (this.option.disabled) return;
      this.$emit("select", this.option.value);
    },
  },
};
</script>

<style lang="scss" scoped>
@use "@/styles/tm_control.scss" as control;

.tm-combobox-option {
  padding: var(--padding-medium) var(--padding);
  border-radius: var(--border-radius-inner);
  cursor: pointer;

  &.selected {
    color: var(--focus-color);
    font-weight: 600;
  }

  &:hover:not(.disabled) {
    @include control.accent;
  }

  &.disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}
</style>
