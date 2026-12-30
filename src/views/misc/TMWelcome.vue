<template>
  <div class="tm-welcome">
    <div
      class="tm-welcome-author"
      role="img"
      :aria-label="authorName"
      v-html="authorLogo"
    ></div>
  </div>
</template>

<script>
import authorLogo from "@/assets/logos/author.svg?raw";

/**
 * Màn hình khi chưa mở tool nào, chỉ hiện tên tác giả.
 * Chữ dựng từ hình khối trong author.svg nên không phải nạp thêm font,
 * đổi tên tác giả trong config.js thì phải vẽ lại file author.svg.
 * Mỗi chữ gồm nét mảnh, chấm tròn và khối đặc, --delay trong svg là lúc mảnh đó bắt đầu xuất hiện.
 * Created by tdmanh1 30/12/2026 pbi <mã> bỏ chatbot, đưa tên tác giả trở lại màn welcome
 */
export default {
  name: "TMWelcome",
  data() {
    return {
      authorLogo,
    };
  },
  computed: {
    authorName() {
      return this.$tmUtility.getAuthorApp();
    },
  },
};
</script>

<style lang="scss" scoped>
.tm-welcome {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.tm-welcome-author {
  width: min(72%, 980px);
  color: var(--text-primary-color);
  user-select: none;

  :deep(svg) {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  :deep(.author-accent) {
    color: var(--focus-color);
    fill: currentColor;
  }

  :deep(.author-line),
  :deep(.author-guide) {
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-dasharray: 1 2;
  }

  // đường gióng chỉ hiện lúc dựng chữ rồi biến mất
  :deep(.author-guide) {
    stroke-width: 1;
    opacity: 0;
  }

  :deep(.author-dot),
  :deep(.author-drop) {
    transform-box: fill-box;
    transform-origin: center;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .tm-welcome-author {
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in-out: cubic-bezier(0.76, 0, 0.24, 1);

    :deep(.author-guide) {
      animation: tm-author-guide 2.6s var(--ease-in-out) both;
    }

    :deep(.author-line) {
      animation: tm-author-draw 1.4s var(--ease-in-out) var(--delay) both;
    }

    :deep(.author-grow),
    :deep(.author-rise) {
      animation: tm-author-grow 1.3s var(--ease-out) calc(var(--delay) + 0.25s) both;
    }

    :deep(.author-turn) {
      animation: tm-author-turn 1.4s var(--ease-out) calc(var(--delay) + 0.25s) both;
    }

    :deep(.author-dot) {
      animation: tm-author-dot 0.9s var(--ease-out) calc(var(--delay) + 0.3s) both;
    }

    :deep(.author-drop) {
      animation: tm-author-drop 1.2s var(--ease-out) 1.8s both;
    }

    // dựng xong thì lâu lâu chữ o và khối giữa chữ h xoay êm một vòng
    :deep(.author-spin) {
      animation: tm-author-spin 9s var(--ease-in-out) 4s infinite;
    }
  }
}

@keyframes tm-author-guide {
  0% {
    opacity: 0.35;
    stroke-dashoffset: 1;
  }
  45%,
  60% {
    opacity: 0.35;
    stroke-dashoffset: 0;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: -1;
  }
}

@keyframes tm-author-draw {
  0% {
    opacity: 0;
    stroke-dashoffset: 1;
  }
  5% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
  }
}

@keyframes tm-author-grow {
  from {
    transform: scaleY(0);
  }
}

@keyframes tm-author-turn {
  from {
    transform: rotate(-90deg) scale(0);
  }
}

@keyframes tm-author-dot {
  from {
    transform: scale(0);
  }
}

@keyframes tm-author-drop {
  from {
    opacity: 0;
    transform: translateY(-70px) scale(0);
  }
}

@keyframes tm-author-spin {
  0% {
    transform: none;
  }
  25%,
  100% {
    transform: rotate(360deg);
  }
}
</style>
