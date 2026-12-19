<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{
  src: string
  alt: string
  caption?: string
}>()

const zoomed = ref(false)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && zoomed.value) {
    zoomed.value = false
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
  <figure class="lychee-figure">
    <button
      type="button"
      class="lychee-figure-btn"
      :aria-label="`放大查看：${alt}`"
      @click="zoomed = true"
    >
      <img :src="src" :alt="alt" loading="lazy" decoding="async" />
    </button>
    <figcaption v-if="caption">{{ caption }}</figcaption>

    <Teleport to="body">
      <div
        v-if="zoomed"
        class="lychee-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="alt"
        @click.self="zoomed = false"
      >
        <div class="lychee-lightbox-inner">
          <button
            type="button"
            class="lychee-lightbox-close"
            aria-label="关闭大图预览"
            @click="zoomed = false"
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
          <img :src="src" :alt="alt" />
          <p class="lychee-lightbox-caption">{{ caption || alt }}</p>
        </div>
      </div>
    </Teleport>
  </figure>
</template>

<style scoped>
.lychee-figure {
  margin: 18px 0 24px;
}

.lychee-figure-btn {
  display: block;
  width: 100%;
  padding: 0;
  border: 1px solid var(--lychee-card-border);
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow: var(--lychee-card-shadow);
  cursor: zoom-in;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.lychee-figure-btn:hover {
  border-color: var(--vp-c-brand-3);
  box-shadow: var(--lychee-card-shadow-hover);
}

.lychee-figure-btn img {
  display: block;
  width: 100%;
  height: auto;
}

.lychee-figure figcaption {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
  text-align: center;
}
</style>
