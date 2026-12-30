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
 * Mở đầu như đang vẽ trong công cụ thiết kế: thước kẻ, đường gióng, con trỏ kéo vùng chọn, rồi chữ được dựng trong vùng đó.
 * Trong svg, --delay là lúc mảnh đó bắt đầu xuất hiện.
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
    fill: var(--focus-color);
  }

  :deep(.author-line),
  :deep(.author-guide) {
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-dasharray: 1 2;
  }

  :deep(.author-dot),
  :deep(.author-drop),
  :deep(.author-handle) {
    transform-box: fill-box;
    transform-origin: center;
  }

  // thước, đường gióng, vùng chọn và con trỏ chỉ có trong đoạn mở đầu
  :deep(.author-guide),
  :deep(.author-ruler),
  :deep(.author-frame),
  :deep(.author-cursor) {
    opacity: 0;
  }

  :deep(.author-guide) {
    stroke-width: 1.2;
  }

  :deep(.author-guide-accent) {
    stroke: var(--focus-color);
  }

  :deep(.author-ruler) {
    font-size: 13px;

    path {
      fill: none;
      stroke: currentColor;
      stroke-width: 1.2;
    }
  }

  :deep(.author-area) {
    fill: var(--focus-color);
    fill-opacity: 0.07;
    stroke: var(--focus-color);
    stroke-width: 1.5px;
    vector-effect: non-scaling-stroke;
  }

  :deep(.author-handle) {
    fill: var(--bg-main-color);
    stroke: var(--focus-color);
    stroke-width: 2.5;
  }

  :deep(.author-size) {
    fill: var(--focus-color);
    stroke: var(--bg-main-color);
    stroke-width: 8;
    paint-order: stroke;
    font-size: 16px;
  }

  :deep(.author-cursor) {
    fill: var(--text-primary-color);
    stroke: var(--bg-main-color);
    stroke-width: 3;
    stroke-linejoin: round;
    paint-order: stroke;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .tm-welcome-author {
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

    // đoạn mở đầu
    :deep(.author-ruler) {
      animation: tm-author-show 4.6s linear both;
    }

    :deep(.author-wipe-x) {
      animation: tm-author-wipe-x 1.4s var(--ease-in-out) both;
    }

    :deep(.author-wipe-y) {
      animation: tm-author-wipe-y 1.4s var(--ease-in-out) both;
    }

    :deep(.author-guide) {
      animation: tm-author-guide 3.4s var(--ease-in-out) var(--delay) both;
    }

    :deep(.author-frame) {
      animation: tm-author-show 3.6s linear 0.7s both;
    }

    // vùng chọn và con trỏ phải cùng thời lượng, cùng nhịp thì con trỏ mới bám đúng góc
    :deep(.author-area) {
      animation: tm-author-area 1.1s var(--ease-in-out) 0.8s both;
    }

    :deep(.author-cursor) {
      animation:
        tm-author-cursor 1.1s var(--ease-in-out) 0.8s both,
        tm-author-cursor-out 0.9s var(--ease-in-out) 2.3s forwards;
    }

    :deep(.author-handle) {
      animation: tm-author-scale 0.7s var(--ease-out) var(--delay) both;
    }

    :deep(.author-size) {
      animation: tm-author-fade 0.4s ease-out 1.8s both;
    }

    // dựng chữ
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
      animation: tm-author-scale 0.9s var(--ease-out) calc(var(--delay) + 0.3s) both;
    }

    :deep(.author-drop) {
      animation: tm-author-drop 1.2s var(--ease-out) 3.3s both;
    }

    // dựng xong thì lâu lâu chữ o và khối giữa chữ h xoay êm một vòng
    :deep(.author-spin) {
      animation: tm-author-spin 9s var(--ease-in-out) 7s infinite;
    }
  }
}

@keyframes tm-author-show {
  0%,
  100% {
    opacity: 0;
  }
  6%,
  86% {
    opacity: 1;
  }
}

@keyframes tm-author-wipe-x {
  from {
    transform: scaleX(0);
  }
}

@keyframes tm-author-wipe-y {
  from {
    transform: scaleY(0);
  }
}

@keyframes tm-author-guide {
  0% {
    opacity: 0.45;
    stroke-dashoffset: 1;
  }
  35%,
  65% {
    opacity: 0.45;
    stroke-dashoffset: 0;
  }
  99% {
    opacity: 0.45;
    stroke-dashoffset: -1;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: -1;
  }
}

@keyframes tm-author-area {
  from {
    transform: scale(0);
  }
}

@keyframes tm-author-cursor {
  0% {
    opacity: 0;
    transform: translate(var(--from-x), var(--from-y));
  }
  12% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

@keyframes tm-author-cursor-out {
  from {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: translate(70px, 50px);
  }
}

@keyframes tm-author-fade {
  from {
    opacity: 0;
  }
}

@keyframes tm-author-scale {
  from {
    transform: scale(0);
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
