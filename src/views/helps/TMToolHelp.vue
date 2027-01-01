<template>
  <div class="tm-help">
    <div class="help-content">
      <div v-for="section in sections" :key="section.key" class="help-section">
        <h3 class="section-subtitle">{{ section.title }}</h3>
        <p v-for="line in section.lines" :key="line.key" :class="line.style">
          {{ line.text }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * Hướng dẫn dùng chung cho mọi tool, dựng thẳng từ nội dung i18nHelp của tool đó.
 * Mỗi mục gồm title và các dòng nội dung theo đúng thứ tự khai báo,
 * key có chữ note (không tính notes) thì hiển thị dạng ghi chú.
 * Created by tdmanh1 01/01/2027
 */
export default {
  name: "TMToolHelp",
  props: {
    // tên key của tool trong i18nHelp
    topic: {
      type: String,
      required: true,
    },
  },
  computed: {
    sections() {
      let content = this.$t(`i18nHelp.${this.topic}`);
      return Object.entries(content).map(([sectionKey, section]) => {
        let { title, ...texts } = section;
        let lines = Object.entries(texts).map(([key, text]) => {
          let style = "section-text";
          if (/note(?!s)/i.test(`${sectionKey}.${key}`)) {
            style = "section-note";
          }
          return { key, text, style };
        });
        return { key: sectionKey, title, lines };
      });
    },
  },
};
</script>
