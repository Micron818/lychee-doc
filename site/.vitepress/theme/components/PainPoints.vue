<script setup lang="ts">
interface CompareItem {
  label: string
  before: string
  after: string
  detail: string
}

const items: CompareItem[] = [
  {
    label: '资料准确与决策依据',
    before: '基础资料分散、口径不一，进度靠人工拼凑',
    after: '单一主数据与冻结快照，数据可信、决策有据',
    detail: '统一编码、容差与账务口径，配合 MRP 快照、工单齐套汇总、健康巡检与 GR/IR 余额分析，为经营决策提供可靠依据。',
  },
  {
    label: '减库存降报废、增利润',
    before: '靠经验估料易积压，损耗与报废吞噬利润',
    after: '精准净算控库存，容差与预警堵住隐性损耗',
    detail: 'MRP 自动扣除待出货占用与已追溯供给；6 位小数损耗率、冻结容差、倒扣料异常清单与良率/报废记录协同控耗。',
  },
  {
    label: '增强生产与协同效率',
    before: '手工展多层半成品易漏，开工才知缺料停线',
    after: '深层下钻自动算料，跨层追踪与齐套报表直出',
    detail: '最高 100 层半成品 BOM 与动态低阶码自动展开；OrderPegging 跨层追踪自产与委外进度，双模式报表直达协调会。',
  },
  {
    label: '业财同源、安全与治理',
    before: '业务财务各记各账，越权与自提权风险突出',
    after: '自动凭证与双关账，HR/IT 分离与三维权限护航',
    detail: '三单匹配自动拆分价差/汇差、固定资产全生命周期与成本结算；多租户隔离、防自提权硬防线及中/英/越三语协作。',
  },
]
</script>

<template>
  <section class="lychee-section">
    <div class="lychee-section-header">
      <span class="lychee-eyebrow">挑战与核心价值</span>
      <h2>四大经营价值，守护数据可信与利润提升</h2>
      <p>告别数据失真、盲目备料与月底调账拉锯，让组织、业务与财务围绕同一套数字化核心协同。</p>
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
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
