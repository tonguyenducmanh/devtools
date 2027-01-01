<template>
  <div class="flex tm-text-manipulation">
    <div class="flex flex-col container">
      <div class="mb-medium tm-input-source">
        <TMTextEditor
          :toolbarCacheKey="$options.name + '_input'"
          :placeHolder="$t('i18nCommon.textManipulation.inputSource')"
          v-model="inputSource"
          class="tm-input-source-textbox"
        >
        </TMTextEditor>
        <div class="tm-row-num">
          {{ totalRow }}
        </div>
        <div class="flex tm-seperate">
          <TMInput
            v-model="columnSeperator"
            :label="$t('i18nCommon.textManipulation.columnSeperator')"
            placeHolder=" "
            class="tm-column-seperate"
          />
          <TMInput
            v-model="rowSeperator"
            :label="$t('i18nCommon.textManipulation.rowSeperator')"
            placeHolder=" "
            class="tm-column-seperate"
          />
        </div>
      </div>

      <div class="mb-medium tm-input-source">
        <TMTextEditor
          :toolbarCacheKey="$options.name + '_expression'"
          :placeHolder="$t('i18nCommon.textManipulation.expressionSource')"
          v-model="expressionSource"
          class="tm-input-source-textbox"
        ></TMTextEditor>
        <div class="flex tm-seperate">
          <TMInput
            v-model="outputRowSeperator"
            :label="$t('i18nCommon.textManipulation.rowSeperator')"
            placeHolder=" "
            class="tm-column-seperate"
          />
        </div>
      </div>
      <div class="tm-input-source">
        <TMTextEditor
          :toolbarCacheKey="$options.name + '_output'"
          :placeHolder="$t('i18nCommon.textManipulation.outputSource')"
          v-model="outputSource"
          :readOnly="true"
        ></TMTextEditor>
      </div>
      <!-- tdmanh1 01/01/2027 thanh thao tác dùng style chung trong tm_tool.scss -->
      <div class="tm-action-bar tm-action-bar-bottom">
        <TMButton
          @click="manipulate"
          :label="$t('i18nCommon.textManipulation.manipulate')"
        ></TMButton>
        <TMButton
          @click="handleCopyResult"
          :type="$tmEnum.buttonType.secondary"
          :label="$t('i18nCommon.jsonToPostgreSQL.copy')"
        ></TMButton>
        <TMButton
          @click="applyExample"
          :type="$tmEnum.buttonType.secondary"
          :label="$t('i18nCommon.example')"
        ></TMButton>
      </div>
    </div>
    <TMSubSidebar
      v-model="currentConfigLayout.isShowSidebar"
      @toggleSidebar="toggleSidebar"
    >
      <template v-slot:main>
        <TMToolHelp topic="textManipulation" />
      </template>
    </TMSubSidebar>
  </div>
</template>

<script>
import mock from "@/common/mock/TMMockTextManipulation.js";
import TMToolBase from "@/views/tools/base/TMToolBase.vue";
import TMSubSidebar from "@/components/TMSubSidebar.vue";
// tdmanh1 01/01/2027 dùng một component hướng dẫn chung cho mọi tool
import TMToolHelp from "@/views/helps/TMToolHelp.vue";
export default {
  extends: TMToolBase,
  name: "TMTextManipulation",
  components: { TMSubSidebar, TMToolHelp },
  data() {
    return {
      keyCacheLayout: this.$tmEnum.cacheConfig.TextManipulationConfigLayout,
      currentConfigLayout: {
        isShowSidebar: true,
      },
      inputSource: "",
      expressionSource: "",
      columnSeperator: ",",
      rowSeperator: "\\n",
      outputRowSeperator: "\\n",
      breakLineDisplay: "\\n",
      breakLineDisplayActual: "\n",
      defaultRowSeperator: "\n",
      defaultColSeperator: ",",
      defaultOutputRowSeperator: "\n",
      outputSource: "",
    };
  },
  computed: {
    rowSeperatorActual() {
      let me = this;
      let result = me.rowSeperator;
      if (result == me.breakLineDisplay) {
        result = me.breakLineDisplayActual;
      }
      if (!result) {
        result = me.defaultRowSeperator;
      }
      return result;
    },
    outputRowSeperatorActual() {
      let me = this;
      let result = me.outputRowSeperator;
      if (result == me.breakLineDisplay) {
        result = me.breakLineDisplayActual;
      }
      if (!result) {
        result = me.defaultOutputRowSeperator;
      }
      return result;
    },
    colSeperatorActual() {
      let me = this;
      let result = me.columnSeperator;
      if (result == me.breakLineDisplay) {
        result = me.breakLineDisplayActual;
      }
      if (!result) {
        result = me.defaultColSeperator;
      }
      return result;
    },
    totalRow() {
      let me = this;
      let total = 0;
      let textRow = me.$t("i18nCommon.textManipulation.rowNum");
      if (me.inputSource && me.rowSeperatorActual) {
        let arr = me.inputSource.split(me.rowSeperatorActual);
        total = arr.length;
      }
      return `${textRow}: ${total}`;
    },
  },
  created() {
    let me = this;
  },
  methods: {
    beforeManipulate() {
      let me = this;
      if (!me.rowSeperator) {
        me.rowSeperator = mock.rowSeperator;
      }
      if (!me.columnSeperator) {
        me.columnSeperator = mock.columnSeperator;
      }
    },
    manipulate() {
      let me = this;
      try {
        me.beforeManipulate();
        if (me.inputSource) {
          me.outputSource = "";
          let arrInput = me.inputSource.split(me.rowSeperatorActual);
          let arrResult = [];
          if (arrInput && arrInput.length > 0) {
            arrInput.forEach((inputItem) => {
              let res = me.manipulateByRow(inputItem);
              if (res) {
                arrResult.push(res);
              }
            });
          }
          if (arrResult && arrResult.length > 0) {
            me.outputSource = arrResult.join(me.outputRowSeperatorActual);
          }
        }
        me.$tmToast.success(me.$t("i18nCommon.toastMessage.success"));
      } catch (error) {
        me.$tmToast.error(me.$t("i18nCommon.toastMessage.error"));
      }
    },
    manipulateByRow(inputItem) {
      let me = this;
      let result = "";
      if (inputItem && me.expressionSource && me.colSeperatorActual) {
        let arrInput = inputItem.split(me.colSeperatorActual);
        result = me.expressionSource;
        result = me.replaceMarkText(arrInput, result);
      }
      return result;
    },
    handleCopyResult() {
      this.$tmUtility.copyToClipboard(this.outputSource);
    },
    applyExample() {
      this.inputSource = mock.inputSource;
      this.expressionSource = mock.expressionSource;
      this.columnSeperator = mock.columnSeperator;
      this.rowSeperator = mock.rowSeperator;
      this.outputRowSeperator = mock.outputRowSeperator;
      this.outputSource = "";
      this.$tmToast.success(
        this.$t("i18nCommon.toastMessage.applyMockSuccess"),
      );
    },
    /**
     * Biến đổi text theo cấu hình có sẵn
     */
    replaceMarkText(arrInput, result) {
      if (arrInput && arrInput.length > 0) {
        for (let i = arrInput.length - 1; i >= 0; i--) {
          let currentText = arrInput[i];
          if (currentText) {
            // viết hoa văn bản
            let expressionUpper = `$${i}.upper`;
            let textUpper = currentText.toUpperCase();
            result = result.replaceAll(expressionUpper, textUpper);

            // viết thường văn bản
            let expressionLower = `$${i}.lower`;
            let textLower = currentText.toLowerCase();
            result = result.replaceAll(expressionLower, textLower);

            // snake case văn bản
            let expressionSnake = `$${i}.snake`;
            let textSnake = currentText.split(" ").join("_").toLowerCase();
            result = result.replaceAll(expressionSnake, textSnake);

            // trim văn bản
            let expressionTrim = `$${i}.trim`;
            let textTrim = currentText.trim();
            result = result.replaceAll(expressionTrim, textTrim);

            // thay thế $0, $1 -> $n bằng text của user
            let expressionReplace = `$${i}`;
            result = result.replaceAll(expressionReplace, currentText);
          }
        }
      }
      return result;
    },
  },
};
</script>

<style scoped lang="scss">
.tm-text-manipulation {
  width: 100%;
  height: 100%;
}
.container {
  width: 100%;
  height: 100%;
  flex: 1;
}
.tm-input-source {
  position: relative;
  width: 100%;
  height: 100%;
  .tm-input-source-textbox {
    position: relative;
    // chừa chỗ phía dưới để cuộn hết nội dung thì dòng cuối không nằm dưới các ô tùy chọn
    :deep(textarea) {
      padding-bottom: calc(var(--base-component-height) + 2 * var(--padding));
    }
  }
  .tm-row-num {
    position: absolute;
    bottom: 1px;
    // tdmanh1 30/12/2026 pbi <mã> chuyển số dòng xuống góc dưới bên trái để không đè lên nội dung và thanh công cụ
    //right: var(--padding);
    left: 1px;
    padding: 0 calc(var(--padding) - 1px);
    line-height: calc(var(--base-component-height) + 2 * var(--padding));
    border-radius: var(--border-radius-component);
    background-color: var(--bg-main-color);
    font-size: var(--font-size-medium-rare);
  }
  .tm-row-num:hover {
    opacity: 0.5;
  }
  .tm-seperate {
    position: absolute;
    // lùi 1px để nền không đè lên viền của ô nhập
    bottom: 1px;
    right: 1px;
    width: fit-content;
    border-radius: var(--border-radius-component);
    background-color: var(--bg-main-color);
    :deep(.tm-input .tm-label:hover) {
      opacity: 0.5;
    }
    :deep(.tm-input input) {
      width: 40px;
    }
  }
}
</style>
