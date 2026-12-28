<script setup lang="ts">
withDefaults(
  defineProps<{
    hideIntroLink?: boolean
  }>(),
  { hideIntroLink: false },
)
</script>

<template>
  <section class="lychee-cta-wrap">
    <div class="lychee-cta">
      <div class="lychee-cta-copy">
        <span class="cta-eyebrow">在线体验</span>
        <h2>鞋业示例环境，预约演示走通业务闭环</h2>
        <p>
          演示环境预置虚构鞋业示例数据（款色码变体、销售订单、MRP、委外加工、库存分配与财务核销），
          仅面向预约客户发放临时演示账号或由顾问陪同演示，不开放自助注册，与任何正式企业数据无关。
          已有企业账号请通过贵司专属地址登录。
        </p>
      </div>
      <div class="lychee-cta-actions">
        <a class="cta-btn primary" href="#contact">
          <span>预约演示</span>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14m0 0-5-5m5 5 5-5" />
          </svg>
        </a>
        <a v-if="!hideIntroLink" class="cta-btn secondary" href="/intro/">
          <span>了解产品架构</span>
        </a>
        <a v-else class="cta-btn secondary" href="/">
          <span>返回首页</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lychee-cta-wrap {
  max-width: 1152px;
  margin: 0 auto;
  padding: 72px 24px 0;
}

.lychee-cta {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 36px 40px;
  border-radius: 18px;
  border: 1px solid rgba(0, 86, 179, 0.18);
  background:
    radial-gradient(circle at 92% 18%, rgba(200, 30, 30, 0.08) 0%, transparent 42%),
    linear-gradient(135deg, rgba(0, 86, 179, 0.08) 0%, rgba(26, 115, 232, 0.04) 60%, var(--vp-c-bg-soft) 100%);
  box-shadow: var(--lychee-card-shadow);
}

.dark .lychee-cta {
  border-color: rgba(59, 158, 255, 0.28);
  background:
    radial-gradient(circle at 92% 18%, rgba(240, 82, 82, 0.12) 0%, transparent 42%),
    linear-gradient(135deg, rgba(59, 158, 255, 0.14) 0%, rgba(43, 134, 230, 0.06) 60%, var(--vp-c-bg-soft) 100%);
}

.lychee-cta-copy {
  max-width: 620px;
}

.cta-eyebrow {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  margin-bottom: 10px;
}

.lychee-cta-copy h2 {
  margin: 0 0 10px;
  font-size: 24px;
  line-height: 1.35;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
  text-wrap: balance;
}

.lychee-cta-copy p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.lychee-cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 11px 22px;
  border-radius: 999px;
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.18s ease, background-color 0.18s ease, border-color 0.18s ease;
  white-space: nowrap;
}

.cta-btn:hover {
  transform: translateY(-1px);
}

.cta-btn.primary {
  background-color: var(--vp-c-brand-1);
  color: #ffffff;
  border: 1px solid transparent;
  box-shadow: 0 8px 20px rgba(0, 86, 179, 0.24);
}

.cta-btn.primary:hover {
  background-color: var(--vp-c-brand-2);
}

.cta-btn.secondary {
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--lychee-card-border);
}

.cta-btn.secondary:hover {
  border-color: var(--vp-c-brand-3);
  color: var(--vp-c-brand-1);
}

@media (max-width: 768px) {
  .lychee-cta-wrap {
    padding: 52px 24px 0;
  }

  .lychee-cta {
    padding: 26px 22px;
  }

  .lychee-cta-copy h2 {
    font-size: 20px;
  }

  .lychee-cta-actions {
    width: 100%;
  }

  .cta-btn {
    flex: 1;
  }
}
</style>
