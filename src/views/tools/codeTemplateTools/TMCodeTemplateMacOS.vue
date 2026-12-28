<template>
  <TMCodeTemplateTool
    :language="'shell'"
    :templatesFull="getTemplate()"
    :i18nNamespace="'i18nTemplate.macOSTemplate'"
  ></TMCodeTemplateTool>
</template>

<script>
import TMCodeTemplateTool from "@/views/tools/codeTemplateTools/TMCodeTemplateTool.vue";
import TMToolBase from "@/views/tools/base/TMToolBase.vue";
import templates from "@/templates/macos/templates.js";

export default {
  extends: TMToolBase,
  name: "TMCodeTemplateMacOS",
  components: { TMCodeTemplateTool },
  created() {},
  computed: {},
  methods: {
    getTemplate() {
      return templates || [];
    },
  },
  data() {
    return {};
  },
};
</script>

<style scoped lang="scss"></style>
