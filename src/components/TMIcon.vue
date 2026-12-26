<template>
  <!-- Nhúng thẳng thẻ <svg> vào DOM (giống youtube.com), không dùng mask/sprite -->
  <component :is="tag" class="tm-icon" :class="icon" v-html="svg"></component>
</template>

<script>
// mỗi icon là 1 file svg riêng, được bundle dạng chuỗi ngay lúc build
const ICONS = import.meta.glob("../assets/icons/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

export default {
  name: "TMIcon",
  props: {
    /** css class của icon, vd "tm-copy-icon" -> assets/icons/copy.svg */
    icon: {
      type: String,
      default: null,
    },
    tag: {
      type: String,
      default: "span",
    },
  },
  computed: {
    svg() {
      let name = this.icon?.match(/\btm-([a-z0-9-]+)-icon\b/)?.[1];
      return ICONS[`../assets/icons/${name}.svg`] ?? "";
    },
  },
};
</script>
