<script setup lang="ts">
interface CompareItem {
  label: string
  before: string
  after: string
  detail: string
}

const items: CompareItem[] = [
  {
    label: '算料与计划',
    before: 'Excel 手工算料易漏料、难溯源',
    after: 'MRP 一键展开净需求，直达来源订单',
    detail: '自动衔接 BOM、现存量与在途单据，区分采购建议与生产建议并支持全链溯源图。',
  },
  {
    label: '委外与仓储',
    before: '委外发料糊涂账，批次扣料难核对',
    after: '发料、倒冲消耗与回货全链路留痕',
    detail: '委外仓、线边仓与半成品仓实时沉淀流水，倒扣料自动按批次分配并支持异常处理。',
  },
  {
    label: '业财与关账',
    before: '月底库存与财务对不上，反复手工调账',
    after: '业务单据直连凭证与会计期间关账',
    detail: '应收应付、收付款核销、GR/IR 余额分析与成本分摊同源联动，加快期末结账。',
  },
]
</script>

<template>
  <section class="lychee-section">
    <div class="lychee-section-header">
      <span class="lychee-eyebrow">核心价值对比</span>
      <h2>解决制造企业最常见的三类协作痛点</h2>
      <p>告别跨表格人工传递与月底对账拉锯，让业务与财务围绕同一套单据协作。</p>
    </div>

    <div class="pain-grid">
      <article v-for="item in items" :key="item.label" class="pain-card">
        <div class="pain-tag">{{ item.label }}</div>

        <div class="pain-row before">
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
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6M9 9l6 6" />
          </svg>
          <span>{{ item.before }}</span>
        </div>

        <div class="pain-row after">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m8 12 2.8 2.8L16 9.5" />
          </svg>
          <span>{{ item.after }}</span>
        </div>

        <p class="pain-detail">{{ item.detail }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.lychee-section {
  max-width: 1152px;
  margin: 0 auto;
  padding: 72px 24px 0;
}

.lychee-section-header {
  text-align: center;
  max-width: 680px;
  margin: 0 auto 32px;
}

.lychee-eyebrow {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  margin-bottom: 12px;
}

.lychee-section-header h2 {
  margin: 0 0 12px;
  font-size: 28px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
  text-wrap: balance;
}

.lychee-section-header p {
  margin: 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  text-wrap: balance;
}

.pain-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.pain-card {
  display: flex;
  flex-direction: column;
  padding: 22px;
  border: 1px solid var(--lychee-card-border);
  border-radius: 14px;
  background-color: var(--vp-c-bg-soft);
  box-shadow: var(--lychee-card-shadow);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.pain-card:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-3);
  box-shadow: var(--lychee-card-shadow-hover);
}

.pain-tag {
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background-color: var(--vp-c-bg);
  border: 1px solid var(--lychee-card-border);
  margin-bottom: 14px;
}

.pain-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13.5px;
  line-height: 1.5;
}

.pain-row svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.pain-row.before {
  background-color: var(--lychee-c-accent-soft);
  color: var(--vp-c-text-2);
  margin-bottom: 8px;
  text-decoration: line-through;
  text-decoration-color: rgba(200, 30, 30, 0.35);
}

.pain-row.before svg {
  color: var(--lychee-c-accent);
}

.pain-row.after {
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-weight: 600;
  margin-bottom: 14px;
}

.pain-row.after svg {
  color: var(--vp-c-brand-1);
}

.pain-detail {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

@media (max-width: 900px) {
  .pain-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .lychee-section {
    padding: 52px 24px 0;
  }

  .lychee-section-header h2 {
    font-size: 23px;
  }
}
</style>
