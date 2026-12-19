<script setup lang="ts">
import { useRoute } from 'vitepress'
import { useSidebar } from 'vitepress/theme'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const CONTACT_EMAIL = 'contact@lycheetech.com'
const MAILTO_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Lychee ERP 预约演示')}`
const WECHAT_QR_SRC = '/images/wechat-qr.png'

const { hasSidebar } = useSidebar()
const route = useRoute()

const visible = computed(() => !hasSidebar.value && !route.path.startsWith('/user_training/'))

const qrOpen = ref(false)
const copied = ref(false)
let copyTimer: number | undefined

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && qrOpen.value) {
    qrOpen.value = false
  }
}

async function copyEmail() {
  let ok = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      ok = true
    }
  } catch {
    ok = false
  }
  if (!ok) {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = CONTACT_EMAIL
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      ok = document.execCommand('copy')
      document.body.removeChild(textarea)
    } catch {
      ok = false
    }
  }
  if (!ok) return
  copied.value = true
  if (copyTimer !== undefined) {
    window.clearTimeout(copyTimer)
  }
  copyTimer = window.setTimeout(() => {
    copied.value = false
  }, 1800)
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (copyTimer !== undefined) {
    window.clearTimeout(copyTimer)
  }
})
</script>

<template>
  <footer v-if="visible" class="lychee-footer">
    <div class="lychee-footer-inner">
      <div class="lychee-footer-main">
        <div class="lychee-footer-brand">
          <div class="footer-logo-row">
            <img class="footer-logo logo-light" src="/images/logo.svg" alt="Lychee ERP" />
            <img class="footer-logo logo-dark" src="/images/logo-dark.svg" alt="Lychee ERP" />
            <span class="footer-brand-name">Lychee ERP</span>
          </div>
          <p class="footer-tagline">
            面向制造企业的业财一体 ERP（销售 · 采购与委外 · 计划生产 · 仓储 · 财务）
          </p>
        </div>

        <section id="contact" class="lychee-footer-contact" aria-labelledby="footer-contact-heading">
          <h2 id="footer-contact-heading" class="contact-heading">联系我们 / 预约演示</h2>
          <div class="contact-card">
            <div class="contact-email-col">
              <div class="contact-label">
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>邮件联系</span>
              </div>
              <div class="contact-email-row">
                <a class="contact-email-link" :href="MAILTO_HREF">{{ CONTACT_EMAIL }}</a>
                <button
                  type="button"
                  class="contact-copy-btn"
                  :class="{ 'is-copied': copied }"
                  :aria-label="copied ? '邮箱已复制' : '复制邮箱地址'"
                  @click="copyEmail"
                >
                  <span aria-live="polite">{{ copied ? '已复制' : '复制' }}</span>
                </button>
              </div>
              <p class="contact-hint">请附贵司行业、规模与关注模块，我们将在工作日回复。</p>
            </div>

            <button
              type="button"
              class="contact-qr-btn"
              aria-label="放大查看微信二维码，预约演示或咨询"
              @click="qrOpen = true"
            >
              <span class="contact-qr-frame">
                <img :src="WECHAT_QR_SRC" alt="LycheeTech 微信二维码" loading="lazy" decoding="async" />
              </span>
              <span class="contact-qr-caption">微信扫码咨询<br />点击放大</span>
            </button>
          </div>
        </section>
      </div>

      <div class="lychee-footer-bottom">
        <p class="footer-copyright">Copyright © 2026 LycheeTech</p>
        <nav class="footer-links" aria-label="页脚快捷导航">
          <a href="/intro/">产品介绍</a>
          <span class="footer-link-sep" aria-hidden="true">·</span>
          <a
            href="https://footwear-demo.lycheetech.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            在线演示
          </a>
        </nav>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="qrOpen"
        class="lychee-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="LycheeTech 微信二维码"
        @click.self="qrOpen = false"
      >
        <div class="lychee-lightbox-inner lychee-qr-lightbox-inner">
          <button
            type="button"
            class="lychee-lightbox-close"
            aria-label="关闭二维码预览"
            @click="qrOpen = false"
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
          <div class="lychee-qr-modal-card">
            <img :src="WECHAT_QR_SRC" alt="LycheeTech 微信二维码" />
          </div>
          <p class="lychee-lightbox-caption">微信扫码或长按识别，添加 LycheeTech 预约演示与咨询</p>
        </div>
      </div>
    </Teleport>
  </footer>
</template>

<style scoped>
.lychee-footer {
  margin-top: 0;
  border-top: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-soft);
}

.lychee-footer-inner {
  max-width: 1152px;
  margin: 0 auto;
  padding: 48px 24px 28px;
}

.lychee-footer-main {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 32px 48px;
  padding-bottom: 32px;
}

.lychee-footer-brand {
  max-width: 400px;
}

.footer-logo-row {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.footer-logo {
  width: 28px;
  height: 28px;
  display: block;
}

.footer-logo.logo-dark {
  display: none;
}

:global(.dark) .footer-logo.logo-light {
  display: none;
}

:global(.dark) .footer-logo.logo-dark {
  display: block;
}

.footer-brand-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--vp-c-text-1);
}

.footer-tagline {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.lychee-footer-contact {
  flex: 1;
  min-width: 300px;
  max-width: 560px;
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}

.contact-heading {
  margin: 0 0 12px;
  padding: 0;
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  letter-spacing: -0.01em;
}

.contact-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid var(--lychee-card-border);
  background-color: var(--vp-c-bg);
  box-shadow: var(--lychee-card-shadow);
}

.contact-email-col {
  min-width: 0;
  flex: 1;
}

.contact-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.contact-email-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin-bottom: 8px;
}

.contact-email-link {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  word-break: break-all;
}

.contact-email-link:hover {
  color: var(--vp-c-brand-2);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.contact-copy-btn {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--lychee-card-border);
  background-color: var(--vp-c-bg-soft);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}

.contact-copy-btn:hover {
  border-color: var(--vp-c-brand-3);
  color: var(--vp-c-brand-1);
}

.contact-copy-btn.is-copied {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.contact-hint {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.contact-qr-btn {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: zoom-in;
  color: var(--vp-c-text-2);
  transition: transform 0.18s ease, color 0.18s ease;
}

.contact-qr-btn:hover {
  transform: translateY(-1px);
  color: var(--vp-c-brand-1);
}

.contact-qr-frame {
  display: block;
  width: 84px;
  padding: 4px;
  border-radius: 10px;
  background-color: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.1);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.contact-qr-btn:hover .contact-qr-frame {
  border-color: var(--vp-c-brand-3);
  box-shadow: 0 6px 16px rgba(0, 86, 179, 0.14);
}

.contact-qr-frame img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 6px;
}

.contact-qr-caption {
  font-size: 11.5px;
  line-height: 1.35;
  text-align: center;
}

.lychee-footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}

.footer-copyright {
  margin: 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.footer-links {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.footer-links a {
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.16s ease;
}

.footer-links a:hover {
  color: var(--vp-c-brand-1);
}

.footer-link-sep {
  color: var(--vp-c-text-3);
}

.lychee-qr-lightbox-inner {
  max-width: min(400px, 88vw);
}

.lychee-qr-modal-card {
  padding: 10px;
  border-radius: 14px;
  background-color: #ffffff;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
}

.lychee-qr-modal-card img {
  display: block;
  width: min(340px, 80vw);
  max-height: calc(88vh - 104px);
  height: auto;
  border-radius: 8px;
  box-shadow: none;
}

@media (max-width: 768px) {
  .lychee-footer-inner {
    padding: 36px 24px 24px;
  }

  .lychee-footer-main {
    gap: 24px;
    padding-bottom: 24px;
  }

  .lychee-footer-contact {
    width: 100%;
    min-width: 0;
    max-width: none;
  }

  .contact-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .contact-qr-btn {
    flex-direction: row;
    align-items: center;
    gap: 12px;
  }

  .contact-qr-frame {
    width: 76px;
  }

  .contact-qr-caption {
    text-align: left;
    font-size: 12.5px;
  }

  .lychee-footer-bottom {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
