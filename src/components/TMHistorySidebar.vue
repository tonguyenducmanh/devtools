<template>
  <div class="flex flex-col tm-history-wrapper">
    <div v-if="historyItems && historyItems.length > 0" class="flex flex-col tm-history-filter">
      <div class="flex tm-history-filter-header">
        <TMButton :noMargin="true" :type="$tmEnum.buttonType.secondary" :readOnly="!canAddKeyword"
          :label="$t('i18nCommon.history.filterAdd')" @click="addKeyword"></TMButton>
        <TMComboBox class="flex-one" v-model="searchOperator" :options="operatorOptions" :width="100"
          :usingStylePercent="true" :noMargin="true" />
      </div>
      <div class="flex tm-history-filter-row" v-for="(keyword, index) in keywords" :key="index">
        <div class="tm-history-filter-input">
          <TMInput v-model="keyword.value" :placeHolder="$t('i18nCommon.history.filterPlaceholder')" :noMargin="true" />
        </div>
        <TMIcon tag="div" v-if="keywords.length > 1" icon="tm-close-icon" v-tooltip="$t('i18nCommon.apiTesting.delete')"
          @click="removeKeyword(index)" />
      </div>
    </div>

    <div v-if="filteredHistoryItems && filteredHistoryItems.length > 0" class="flex flex-col tm-history-container"
      :style="styleHistoryContainer">
      <div class="flex flex-col tm-history">
        <template v-for="(item, index) in filteredHistoryItems">
          <div class="flex tm-history-item" @click="applyHistoryText(item.historyId)">
            <div class="text-nowrap">
              <span class="text-nowrap" :style="{ 'max-width': maxWidthHistory }" v-tooltip="item.textContent">{{
                item.textContent }}</span>
            </div>

            <TMIcon tag="div" icon="tm-close-icon" v-tooltip="$t('i18nCommon.apiTesting.delete')"
              @click.stop.prevent="deleteHistoryItem(item.historyId)" />
          </div>
        </template>
      </div>
    </div>
    <div v-else class="tm-history-empty">
      <span>{{
        historyItems && historyItems.length > 0
          ? $t("i18nCommon.history.filterEmptyResult")
          : $t("i18nCommon.history.emptyMessage")
      }}</span>
    </div>
    <div v-if="historyItems && historyItems.length > 0" class="flex tm-history-filter-footer">
      <TMButton :noMargin="true" :readOnly="!hasValidKeywords" @click="clearAllSearch"
        :type="$tmEnum.buttonType.secondary" :label="$t('i18nCommon.history.filterClear')"></TMButton>
      <TMButton :noMargin="true" @click="clearAllHistory" :type="$tmEnum.buttonType.secondary" :label="deleteAllLabel">
      </TMButton>
    </div>
  </div>
</template>

<script>
import TMHistory from "./TMHistory.vue";

const OPERATOR = {
  AND: "AND",
  OR: "OR",
};

export default {
  extends: TMHistory,
  name: "TMHistorySidebar",
  created() {
    let me = this;
    me.isHistoryVisible = true; // luôn hiện
  },
  mounted() {
    let me = this;
    me.prepareData();
  },
  methods: {},
  props: {
    maxWidthHistory: {
      type: String,
      default: "215px",
    },
  },
  data() {
    return {
      keywords: [{ value: "" }],
      searchOperator: OPERATOR.AND,
    };
  },
  computed: {
    operatorOptions() {
      return [
        {
          value: OPERATOR.AND,
          label: this.$t("i18nCommon.history.filterAnd"),
        },
        { value: OPERATOR.OR, label: this.$t("i18nCommon.history.filterOr") },
      ];
    },
    filteredHistoryItems() {
      let me = this;
      let terms = me.getValidKeywords();
      if (!terms || terms.length === 0) {
        return me.historyItems;
      }
      return (me.historyItems || []).filter((item) => {
        let text = me.getItemSearchText(item);
        if (me.searchOperator === OPERATOR.OR) {
          return terms.some((term) => me.isMatchText(text, term));
        }
        return terms.every((term) => me.isMatchText(text, term));
      });
    },
    canAddKeyword() {
      let me = this;
      let last = (me.keywords || [])[me.keywords.length - 1];
      return !!(last && last.value && last.value.trim().length > 0);
    },
    hasValidKeywords() {
      let me = this;
      return me.getValidKeywords().length > 0;
    },
    deleteAllLabel() {
      let me = this;
      let total = me.historyItems?.length || 0;
      if (total > 0) {
        return me.$t("i18nCommon.history.deleteAllWithCount").format(total);
      }
      return me.$t("i18nCommon.deleteAll");
    },
  },
  methods: {
    addKeyword() {
      let me = this;
      me.keywords.push({ value: "" });
    },
    removeKeyword(index) {
      let me = this;
      me.keywords.splice(index, 1);
    },
    clearAllSearch() {
      let me = this;
      me.keywords = [{ value: "" }];
      me.searchOperator = OPERATOR.AND;
    },
    getValidKeywords() {
      let me = this;
      return (me.keywords || [])
        .map((k) => (k.value || "").trim())
        .filter((t) => t.length > 0);
    },
    isMatchText(text, keyword) {
      if (!text || !keyword) return false;
      return text.toLowerCase().includes(keyword.toLowerCase());
    },
    getItemSearchText(item) {
      let me = this;
      let text = (item && item.textContent) || "";
      if (item && item.source) {
        let sourceText =
          typeof item.source === "string"
            ? item.source
            : JSON.stringify(item.source);
        text += "\n" + sourceText;
      }
      return text;
    },
  },
};
</script>
<style lang="scss" scoped>
.tm-history-wrapper {
  min-height: 0;
  width: 100%;
  height: 100%;
  margin-top: var(--padding);
}

.tm-history-filter {
  width: 100%;
  gap: var(--padding);
  padding-bottom: var(--padding);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: var(--padding);
  flex-shrink: 0;

  .tm-history-filter-header {
    justify-content: space-between;
    align-items: center;
    width: 100%;
    gap: var(--padding);
  }

  .tm-history-filter-row {
    align-items: center;
    gap: var(--padding);
    width: 100%;

    .tm-history-filter-input {
      flex: 1;
      min-width: 0;
    }

    .tm-close-icon {
      cursor: pointer;
      flex-shrink: 0;
    }
  }
}

.tm-history-container {
  position: relative;
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  justify-content: flex-start;
  width: 100%;

  .tm-history {
    width: 100%;

    .tm-history-item {
      cursor: pointer;
      height: 30px;
      width: 100%;
      padding: var(--padding);
      border-radius: var(--border-radius);
      justify-content: space-between;
    }

    .tm-history-item:hover {
      background-color: var(--focus-color);
      color: var(--selected-item-text-color);
    }
  }
}

.tm-close-icon {
  cursor: pointer;
}

.tm-history-empty {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

.tm-history-filter-footer {
  justify-content: flex-end;
  align-items: center;
  gap: var(--padding);
  margin-bottom: var(--padding);
}

.text-nowrap {
  // tdmanh1 31/12/2026 chữ giãn theo độ rộng sidebar thay vì cố định
  // max-width: 230px;
  flex: 1;
  min-width: 0;

  div {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
