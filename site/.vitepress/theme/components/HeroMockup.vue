<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const primaryImage = {
  src: '/images/showcase/sd03-sales-order-workbench.webp',
  alt: 'Lychee ERP 销售订单(SO) 工作台界面（虚构鞋业示例数据）',
}

const floatingImage = {
  src: '/images/showcase/sd03-sales-detail-pdf.webp',
  alt: 'Lychee ERP 销售明细表 PDF 打印预览（尺码矩阵与产品样图）',
}

const activePreview = ref<{ src: string; alt: string } | null>(null)

function openPreview(item: { src: string; alt: string }) {
  activePreview.value = item
}

function closePreview() {
  activePreview.value = null
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activePreview.value) {
    closePreview()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="lychee-hero-mockup">
    <div class="mockup-window">
      <div class="frame-chrome">
        <div class="chrome-dots" aria-hidden="true">
          <span class="dot red" />
          <span class="dot yellow" />
          <span class="dot green" />
        </div>
        <div class="chrome-path">sd/sales-orders · 销售订单(SO)</div>
        <button
          type="button"
          class="chrome-zoom"
          aria-label="放大查看销售订单工作台截图"
          @click="openPreview(primaryImage)"
        >
          <svg
            viewBox="0 0 24 24"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
          </svg>
          <span>放大</span>
        </button>
      </div>
      <button
        type="button"
        class="mockup-body"
        aria-label="放大查看销售订单工作台截图"
        @click="openPreview(primaryImage)"
      >
        <img :src="primaryImage.src" :alt="primaryImage.alt" loading="eager" decoding="async" />
      </button>
    </div>

    <button
      type="button"
      class="mockup-float"
      aria-label="放大查看销售明细表 PDF 打印预览"
      @click="openPreview(floatingImage)"
    >
      <div class="float-head">
        <span class="float-dot" aria-hidden="true" />
        <span>单据 PDF 预览 · 尺码矩阵</span>
      </div>
      <img :src="floatingImage.src" :alt="floatingImage.alt" loading="eager" decoding="async" />
    </button>

    <Teleport to="body">
      <div
        v-if="activePreview"
        class="lychee-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="activePreview.alt"
        @click.self="closePreview"
      >
        <div class="lychee-lightbox-inner">
          <button
            type="button"
            class="lychee-lightbox-close"
            aria-label="关闭大图预览"
            @click="closePreview"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <img :src="activePreview.src" :alt="activePreview.alt" />
          <p class="lychee-lightbox-caption">{{ activePreview.alt }}</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.lychee-hero-mockup {
  position: relative;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 12px 16px 36px 8px;
}

.mockup-window {
  border: 1px solid var(--lychee-card-border);
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow:
    0 20px 50px rgba(15, 23, 42, 0.14),
    0 4px 12px rgba(0, 86, 179, 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.mockup-window:hover {
  transform: translateY(-2px);
  box-shadow:
    0 24px 56px rgba(15, 23, 42, 0.18),
    0 6px 16px rgba(0, 86, 179, 0.12);
}

.dark .mockup-window {
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(59, 158, 255, 0.16);
}

.frame-chrome {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  background-color: #f8fafc;
}

.dark .frame-chrome {
  background-color: #1e293b;
  border-bottom-color: rgba(148, 163, 184, 0.18);
}

.chrome-dots {
  display: inline-flex;
  gap: 6px;
  flex-shrink: 0;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
}

.dot.red {
  background-color: #ef4444;
  opacity: 0.78;
}

.dot.yellow {
  background-color: #f59e0b;
  opacity: 0.78;
}

.dot.green {
  background-color: #10b981;
  opacity: 0.78;
}

.chrome-path {
  flex: 1;
  min-width: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chrome-zoom {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid var(--lychee-card-border);
  background-color: var(--vp-c-bg);
  font-size: 12px;
  line-height: 1.2;
  font-weight: 500;
  color: var(--vp-c-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s ease;
}

.chrome-zoom:hover {
  border-color: var(--vp-c-brand-3);
  color: var(--vp-c-brand-1);
}

.mockup-body {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background-color: #f8fafc;
  line-height: 0;
  cursor: zoom-in;
}

.mockup-body img {
  display: block;
  width: 100%;
  height: auto;
}

.mockup-float {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 52%;
  max-width: 300px;
  padding: 0;
  border: 1px solid var(--lychee-card-border);
  border-radius: 10px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow:
    0 16px 38px rgba(15, 23, 42, 0.2),
    0 2px 8px rgba(15, 23, 42, 0.08);
  cursor: zoom-in;
  text-align: left;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.mockup-float:hover {
  transform: translateY(-4px) scale(1.015);
  box-shadow:
    0 22px 46px rgba(15, 23, 42, 0.26),
    0 4px 12px rgba(0, 86, 179, 0.14);
}

.dark .mockup-float {
  border-color: rgba(148, 163, 184, 0.28);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.65);
}

.float-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  background-color: #f8fafc;
  font-size: 11px;
  font-weight: 500;
  color: #334155;
}

.float-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background-color: #c81e1e;
}

.mockup-float img {
  display: block;
  width: 100%;
  height: auto;
}

@media (max-width: 959px) {
  .lychee-hero-mockup {
    max-width: 560px;
    padding: 8px 8px 28px;
  }

  .mockup-float {
    width: 48%;
  }
}

@media (max-width: 640px) {
  .lychee-hero-mockup {
    padding: 4px 0 0;
  }

  .mockup-float {
    position: static;
    width: 100%;
    max-width: none;
    margin-top: 12px;
  }
}
</style>
