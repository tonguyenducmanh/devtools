<template>
  <!-- chưa hỏi gì: tiêu đề và ô nhập nằm giữa màn hình. Hỏi rồi: ô nhập xuống
  đáy, câu hỏi nằm bên phải, câu trả lời bên trái, tin mới đẩy tin cũ lên -->
  <div class="tm-welcome" :class="{ 'tm-welcome--empty': !messages.length }">
    <div v-if="!messages.length" class="tm-welcome-title">
      {{ $t("i18nCommon.welcomeScreen.title") }}
    </div>

    <div v-else ref="history" class="tm-welcome-history" @scroll="onScroll">
      <div class="tm-welcome-column tm-welcome-messages" aria-live="polite">
        <template v-for="(message, index) in messages" :key="index">
          <div v-if="message.local" class="tm-welcome-question">
            {{ message.text }}
          </div>
          <div v-else class="tm-welcome-answer">
            <div class="tm-welcome-avatar" v-html="toolLogo"></div>
            <div class="tm-welcome-answer-text">{{ message.text }}</div>
          </div>
        </template>
        <div v-if="pendingCount > 0" class="tm-welcome-answer">
          <div
            class="tm-welcome-avatar tm-welcome-avatar--thinking"
            v-html="toolLogo"
          ></div>
          <div class="tm-welcome-thinking">
            {{ $t("i18nCommon.welcomeScreen.thinking") }}...
          </div>
        </div>
      </div>
    </div>

    <div class="tm-welcome-column tm-welcome-composer">
      <div class="tm-welcome-box">
        <textarea
          ref="input"
          v-model="question"
          class="tm-welcome-input"
          rows="1"
          :placeholder="$t('i18nCommon.welcomeScreen.placeholder')"
          @keydown.enter.exact="onEnter"
        ></textarea>
        <button
          class="tm-welcome-send"
          type="button"
          v-tooltip="$t('i18nCommon.welcomeScreen.send')"
          :disabled="!question.trim()"
          @click="ask"
        >
          <TMIcon icon="tm-send-icon" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import toolLogo from "@/assets/logos/tool-app.svg?raw";

/**
 * Thời gian "giả vờ suy nghĩ" trước khi trả lời (ms)
 */
const REPLY_DELAY = 2000;
/**
 * Tốc độ hiện dần từng chữ của câu trả lời (ms mỗi chữ)
 */
const WORD_DELAY = 45;

export default {
  name: "TMWelcome",
  data() {
    return {
      toolLogo,
      question: "",
      // câu hỏi: { local, text }, trả lời: { local, replyIndex, shownWords }
      messageList: [],
      pendingCount: 0,
      lastReplyIndex: null,
      // các câu chưa dùng tới, hết thì nạp lại để không lặp liên tục
      remainingReplies: [],
    };
  },
  computed: {
    messages() {
      // câu trả lời chỉ lưu vị trí để đổi ngôn ngữ thì nội dung đổi theo
      let replies = this.$t("i18nCommon.welcomeScreen.replies");
      return this.messageList.map((message) => {
        if (message.local) return message;
        let words = replies[message.replyIndex].split(" ");
        return { local: false, text: words.slice(0, message.shownWords).join(" ") };
      });
    },
  },
  watch: {
    question() {
      this.$nextTick(this.resizeInput);
    },
    // đang xem ở cuối thì tự cuộn theo tin mới, đang lướt lên đọc thì để yên
    messages() {
      if (this.isPinnedToBottom) this.$nextTick(this.scrollToBottom);
    },
  },
  methods: {
    onEnter(event) {
      // đang gõ dở tiếng Việt (IME) thì chưa gửi
      if (event.isComposing) return;
      event.preventDefault();
      this.ask();
    },
    ask() {
      let text = this.question.trim();
      if (!text) return;
      this.question = "";
      this.messageList.push({ local: true, text });
      this.pendingCount++;
      this.isPinnedToBottom = true;
      this.$refs.input.focus();
      this.timers.push(setTimeout(this.answer, REPLY_DELAY));
    },
    answer() {
      this.pendingCount--;
      let replyIndex = this.pickReplyIndex();
      let total = this.$t("i18nCommon.welcomeScreen.replies")[replyIndex].split(
        " ",
      ).length;
      this.messageList.push({ local: false, replyIndex, shownWords: 1 });
      let message = this.messageList[this.messageList.length - 1];
      let timer = setInterval(() => {
        message.shownWords++;
        if (message.shownWords >= total) clearInterval(timer);
      }, WORD_DELAY);
      this.timers.push(timer);
    },
    /**
     * Bốc ngẫu nhiên 1 câu troll, không trùng câu vừa trả lời
     */
    pickReplyIndex() {
      if (!this.remainingReplies.length) {
        let total = this.$t("i18nCommon.welcomeScreen.replies").length;
        this.remainingReplies = [...Array(total).keys()].filter(
          (index) => index !== this.lastReplyIndex,
        );
      }
      let position = Math.floor(Math.random() * this.remainingReplies.length);
      this.lastReplyIndex = this.remainingReplies.splice(position, 1)[0];
      return this.lastReplyIndex;
    },
    resizeInput() {
      let input = this.$refs.input;
      if (!input) return;
      input.style.height = "auto";
      input.style.height = `${input.scrollHeight}px`;
    },
    onScroll() {
      let history = this.$refs.history;
      this.isPinnedToBottom =
        history.scrollHeight - history.scrollTop - history.clientHeight <= 20;
    },
    scrollToBottom() {
      let history = this.$refs.history;
      if (history) history.scrollTop = history.scrollHeight;
    },
  },
  created() {
    // không cần reactive
    this.timers = [];
    this.isPinnedToBottom = true;
  },
  mounted() {
    this.$refs.input.focus();
  },
  beforeUnmount() {
    // clearTimeout huỷ được cả interval
    this.timers.forEach(clearTimeout);
  },
};
</script>

<style lang="scss" scoped>
.tm-welcome {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.tm-welcome--empty {
  justify-content: center;
  gap: var(--padding-large);
}

.tm-welcome-title {
  padding: 0 var(--padding);
  font-size: 32px;
  text-align: center;
}

.tm-welcome-column {
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 0 var(--padding-large);
}

.tm-welcome-history {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.tm-welcome-messages {
  display: flex;
  flex-direction: column;
  gap: var(--padding-large);
  padding-top: var(--padding-large);
  padding-bottom: var(--padding-large);
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* câu hỏi: bong bóng nền nhạt bên phải, góc trên phải vuông hơn */
.tm-welcome-question {
  align-self: flex-end;
  max-width: 80%;
  padding: var(--padding-x-medium) var(--padding-large);
  border-radius: 24px var(--border-radius-component) 24px 24px;
  background-color: var(--bg-layer-color);
}

/* câu trả lời: không bong bóng, chữ nằm cạnh avatar */
.tm-welcome-answer {
  display: flex;
  align-items: flex-start;
  gap: var(--padding-large);
}

.tm-welcome-avatar {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;

  :deep(svg) {
    width: 20px;
    height: 20px;
  }
}

.tm-welcome-avatar--thinking::after {
  content: "";
  position: absolute;
  inset: 0;
  border: 2px solid transparent;
  border-top-color: var(--focus-color);
  border-radius: 50%;
  animation: tm-welcome-spin 0.9s linear infinite;
}

.tm-welcome-answer-text {
  min-width: 0;
  padding-top: var(--padding-medium);
}

.tm-welcome-thinking {
  padding-top: var(--padding-medium);
  color: var(--text-secondary-color);
  animation: tm-welcome-pulse 1.2s ease-in-out infinite;
}

.tm-welcome-composer {
  padding-bottom: var(--padding-large);
}

.tm-welcome-box {
  display: flex;
  align-items: flex-end;
  gap: var(--padding);
  padding: var(--padding-x-medium) var(--padding-x-medium)
    var(--padding-x-medium) var(--padding-large);
  border: 1px solid var(--border-color);
  border-radius: 32px;
  background-color: var(--bg-layer-color);
  box-shadow: var(--box-shadow);
}

.tm-welcome-input {
  flex: 1;
  min-width: 0;
  max-height: 160px;
  padding: var(--padding) 0;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--text-primary-color);
  font-family: var(--main-font);
  font-size: var(--font-size-medium);
  line-height: 1.5;
}

.tm-welcome-send {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background-color: var(--focus-color);
  color: var(--selected-item-text-color);
  cursor: pointer;

  &:disabled {
    background-color: transparent;
    color: var(--text-secondary-color);
    cursor: default;
  }
}

@keyframes tm-welcome-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes tm-welcome-pulse {
  50% {
    opacity: 0.4;
  }
}
</style>
