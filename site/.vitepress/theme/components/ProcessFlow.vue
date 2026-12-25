<script setup lang="ts">
import { computed, ref } from 'vue'

interface FlowStep {
  id: string
  index: string
  title: string
  short: string
  summary: string
  docs: string[]
  highlights: string[]
  href: string
  hrefText: string
  iconPath: string
}

withDefaults(
  defineProps<{
    embedded?: boolean
  }>(),
  { embedded: false },
)

const steps: FlowStep[] = [
  {
    id: 'master',
    index: '01',
    title: '主数据打底',
    short: '组织 · 多维变体 · 多级 BOM',
    summary: '统一公司、工厂、客商、物料与记账口径；支持向导式多属性变体批量建档（1～200 SKU）与深层多级 BOM（最高 100 层）。',
    docs: ['公司/工厂', '多维属性', '物料资料', '多级 BOM', '科目确定'],
    highlights: ['向导式批量生成 1～200 个 SKU 变体', 'BOM 矩阵单批 1～200 张 × 50 行，自动重算低阶码'],
    href: '/intro/#模块',
    hrefText: '查看模块能力',
    iconPath:
      'M12 3c4.97 0 9 1.34 9 3s-4.03 3-9 3-9-1.34-9-3 4.03-3 9-3ZM3 6v6c0 1.66 4.03 3 9 3s9-1.34 9-3V6M3 12v6c0 1.66 4.03 3 9 3s9-1.34 9-3v-6',
  },
  {
    id: 'demand',
    index: '02',
    title: '接单与需求',
    short: 'SFO · SO · FO',
    summary: '承接客户预告订单与正式销售订单，拆解为可执行的内部工厂需求并保留完整客户 PO 与规格明细。',
    docs: ['预告订单(SFO)', '销售订单(SO)', '工厂订单(FO)'],
    highlights: ['支持多维规格矩阵与产品样图 PDF 打印', '全链路溯源支持 10 类单据双向穿透'],
    href: '/intro/#销货',
    hrefText: '了解销货链路',
    iconPath: 'M3 3v18h18M7 14l4-4 4 4 6-6M17 8h4v4',
  },
  {
    id: 'mrp',
    index: '03',
    title: 'MRP 运算',
    short: '排程 · 净需求 · 快照解释',
    summary: '按低阶码自顶向下精准平衡供需，自动扣除待出货占用并避免重复计供给，冻结供需时间轴与例外码快照。',
    docs: ['MRP 参数', 'MRP 排程', '物料需求计划(MRP)', '快照与例外码'],
    highlights: ['5 级参数继承与 LFL / FOQ / POQ 批量策略', '冻结数量桥与两档例外码，结论完整可解释'],
    href: '/intro/#计划生产',
    hrefText: '了解计划生产',
    iconPath:
      'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4',
  },
  {
    id: 'execute',
    index: '04',
    title: '执行协同',
    short: 'PO · OSO · MO · MOR',
    summary: '协同推进采购、委外加工与多级半成品工单，区分供方自备与厂供发料组件，管控容差与完工进度。',
    docs: ['采购申请(PR)', '采购订单(PO)', '委外加工(OSO)', '计划/生产工单(PLO/MO)'],
    highlights: ['委外单同屏管理成品明细与发料组件', '用料冻结、倒扣料异常拦截与双模式进度报表'],
    href: '/intro/#采购与委外',
    hrefText: '了解采购与委外',
    iconPath:
      'M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z',
  },
  {
    id: 'warehouse',
    index: '05',
    title: '仓储收发',
    short: 'GR · SI · ST · PI · DN',
    summary: '按启用 MRP 的仓库与批次沉淀每一笔实物流水，覆盖收货、退货、领退料、调拨、盘点与期末关账。',
    docs: ['收货单(GR)', '领料(SI)/退料(SIR)', '调拨(ST)', '盘点(PI)', '交货单(DN)'],
    highlights: ['线边仓、半成品仓、委外仓批次全程留痕', '倒扣料自动按批次分配，短缺归入异常清单复核'],
    href: '/intro/#库存与关账',
    hrefText: '了解库存协作',
    iconPath:
      'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16ZM3.3 7l8.7 5 8.7-5M12 22V12',
  },
  {
    id: 'finance',
    index: '06',
    title: '财务关账',
    short: 'AR/AP · 资产 · 成本 · 结账',
    summary: '业务单据按规则自动过账凭证，贯穿三单匹配与价差/汇差核对、先资金后核销、固定资产与双关账。',
    docs: ['应收/应付发票', '收付款核销', 'GR/IR 余额', '固定资产', '成本结算与结账'],
    highlights: ['三单匹配自动拆分过账价差与汇兑差异', '库存与财务双关账控制，保障成本与账实清晰'],
    href: '/intro/#库存与关账',
    hrefText: '了解财务与关账',
    iconPath:
      'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01',
  },
]

const activeId = ref<string>('mrp')

const activeIndex = computed(() => steps.findIndex((s) => s.id === activeId.value))
const activeStep = computed(() => steps[activeIndex.value] ?? steps[0])

function nodeState(idx: number): 'active' | 'upstream' | 'downstream' | 'idle' {
  if (idx === activeIndex.value) return 'active'
  if (idx === activeIndex.value - 1) return 'upstream'
  if (idx === activeIndex.value + 1) return 'downstream'
  return 'idle'
}
</script>

<template>
  <section class="lychee-section" :class="{ embedded }">
    <div v-if="!embedded" class="lychee-section-header">
      <span class="lychee-eyebrow">数字化核心全景蓝图</span>
      <h2>三层一体，六步贯通端到端业务闭环</h2>
      <p>业务在闭环内高效流转，数据在同源账本中自动沉淀。点击或悬停任意环节，查看对应单据流与关键能力。</p>
    </div>

    <div class="flow-grid" role="tablist" aria-label="端到端业务闭环环节">
      <button
        v-for="(step, idx) in steps"
        :key="step.id"
        type="button"
        role="tab"
        :aria-selected="activeId === step.id"
        class="flow-node"
        :class="nodeState(idx)"
        @click="activeId = step.id"
        @mouseenter="activeId = step.id"
      >
        <div class="flow-node-top">
          <span class="flow-index">{{ step.index }}</span>
          <span class="flow-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path :d="step.iconPath" />
            </svg>
          </span>
        </div>
        <div class="flow-title">{{ step.title }}</div>
        <div class="flow-short">{{ step.short }}</div>
        <span v-if="nodeState(idx) === 'upstream'" class="flow-rel">上游</span>
        <span v-else-if="nodeState(idx) === 'downstream'" class="flow-rel">下游</span>
      </button>
    </div>

    <div class="flow-detail" role="tabpanel">
      <div class="flow-detail-main">
        <div class="flow-detail-head">
          <span class="flow-detail-badge">环节 {{ activeStep.index }}</span>
          <h3>{{ activeStep.title }}</h3>
          <a v-if="!embedded" :href="activeStep.href" class="flow-detail-link">
            {{ activeStep.hrefText }}
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </a>
        </div>
        <p class="flow-detail-summary">{{ activeStep.summary }}</p>
        <div class="flow-docs">
          <span v-for="(doc, i) in activeStep.docs" :key="doc" class="flow-doc-item">
            <span v-if="i > 0" class="flow-doc-sep" aria-hidden="true">→</span>
            <span class="flow-doc-chip">{{ doc }}</span>
          </span>
        </div>
      </div>
      <div class="flow-detail-side">
        <div class="flow-side-label">关键能力</div>
        <ul>
          <li v-for="point in activeStep.highlights" :key="point">{{ point }}</li>
        </ul>
      </div>
    </div>

    <div v-if="embedded" class="flow-foundation">
      <span class="foundation-label">平台支撑底座</span>
      <span class="foundation-item">多公司 / 多工厂 / 多租户</span>
      <span class="foundation-item">HR/IT 职责分离</span>
      <span class="foundation-item">公司/工厂/仓库三维资料权限</span>
      <span class="foundation-item">中 / 英 / 越界面</span>
      <span class="foundation-item">导入导出中心</span>
      <span class="foundation-item">健康巡检与日进度</span>
      <span class="foundation-item">关键状态操作记录</span>
      <span class="foundation-item">HTML5 PDF 单据引擎</span>
    </div>
  </section>
</template>

<style scoped>
.lychee-section {
  max-width: 1152px;
  margin: 0 auto;
  padding: 64px 24px 0;
}

.lychee-section.embedded {
  max-width: none;
  padding: 12px 0 8px;
}

.lychee-section-header {
  text-align: center;
  max-width: 680px;
  margin: 0 auto 36px;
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

.flow-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}

.flow-node {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 14px 14px 16px;
  border: 1px solid var(--lychee-card-border);
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

.flow-node:hover {
  transform: translateY(-2px);
  border-color: var(--vp-c-brand-3);
}

.flow-node.upstream,
.flow-node.downstream {
  border-color: rgba(0, 86, 179, 0.36);
  background-color: var(--vp-c-bg);
}

.dark .flow-node.upstream,
.dark .flow-node.downstream {
  border-color: rgba(59, 158, 255, 0.42);
}

.flow-node.active {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg);
  box-shadow: 0 10px 24px rgba(0, 86, 179, 0.14);
  transform: translateY(-2px);
}

.dark .flow-node.active {
  box-shadow:
    0 10px 26px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(59, 158, 255, 0.35);
}

.flow-node-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.flow-index {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.flow-node.active .flow-index {
  color: var(--vp-c-brand-1);
}

.flow-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.flow-node.active .flow-icon {
  background-color: var(--vp-c-brand-1);
  color: #ffffff;
}

.flow-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--vp-c-text-1);
}

.flow-short {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}

.flow-rel {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  display: none;
}

.flow-detail {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
  gap: 24px;
  margin-top: 16px;
  padding: 22px 24px;
  border: 1px solid var(--lychee-card-border);
  border-radius: 14px;
  background-color: var(--vp-c-bg-soft);
  box-shadow: var(--lychee-card-shadow);
}

.flow-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.flow-detail-badge {
  padding: 2px 9px;
  border-radius: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
}

.flow-detail-head h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.flow-detail-link {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.flow-detail-link:hover {
  text-decoration: underline;
}

.flow-detail-summary {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.flow-docs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.flow-doc-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.flow-doc-chip {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--lychee-card-border);
  background-color: var(--vp-c-bg);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.flow-doc-sep {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.flow-detail-side {
  padding-left: 20px;
  border-left: 1px solid var(--vp-c-divider);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.flow-side-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-3);
  margin-bottom: 8px;
  letter-spacing: 0.04em;
}

.flow-detail-side ul {
  margin: 0;
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
}

.flow-foundation {
  margin-top: 12px;
  padding: 12px 16px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.foundation-label {
  font-weight: 600;
  color: var(--vp-c-brand-1);
  padding-right: 4px;
}

.foundation-item {
  padding: 2px 9px;
  border-radius: 6px;
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--lychee-card-border);
}

@media (max-width: 1024px) {
  .flow-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .lychee-section {
    padding: 48px 24px 0;
  }

  .lychee-section-header h2 {
    font-size: 23px;
  }

  .flow-detail {
    grid-template-columns: 1fr;
    padding: 18px;
    gap: 16px;
  }

  .flow-detail-side {
    padding-left: 0;
    padding-top: 14px;
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }
}

@media (max-width: 560px) {
  .flow-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .flow-detail-link {
    margin-left: 0;
  }
}
</style>
