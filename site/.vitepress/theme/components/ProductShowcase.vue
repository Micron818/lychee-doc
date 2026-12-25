<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface ShotView {
  id: string
  label: string
  src: string
  alt: string
  caption: string
}

interface ShowcaseTab {
  id: string
  label: string
  title: string
  description: string
  points: string[]
  views: ShotView[]
  urlLabel: string
}

const tabs: ShowcaseTab[] = [
  {
    id: 'mrp',
    label: 'MRP 计划工作台',
    title: '精确平衡供需，并解释每一条建议的来龙去脉',
    description:
      '按低阶码自顶向下计算净需求，自动扣除待出货占用并避免重复计算供给；每次运算自动冻结快照、供需时间轴与两档例外码。',
    points: ['5 级参数继承与 LFL / FOQ / POQ 批量策略', '建议数量桥与 ACTION / INFO 例外码可查', '区分「有 BOM」半成品与外购原料并一键溯源'],
    urlLabel: 'pp/mrp-runs · 物料需求计划(MRP)',
    views: [
      {
        id: 'mrp-history',
        label: 'MRP 运算结果',
        src: '/images/showcase/pp05-mrp-run-history.webp',
        alt: 'MRP 运行历史与运算结果界面（虚构鞋业示例数据）',
        caption: 'MRP202612160001：采购建议与生产建议全部已转换，可点「溯源分析」反查需求来源。',
      },
    ],
  },
  {
    id: 'pegging',
    label: '全链路溯源',
    title: '10 类单据双向穿透，汇总、拆分与跨层关系一目了然',
    description:
      '基于独立供需边表贯通预告(SFO)、销售(SO)、工厂(FO)、MRP、计划/生产工单、请购(PR)、采购(PO)、委外(OSO)与收货(GR)，可从任一单据查看全链、上游需求或下游供给。',
    points: ['支持 N:1 汇总、1:N 拆分与跨层半成品追踪', '边账同步，直接驱动 MRP 去重与进度回写', '节点详情联动三维资料权限过滤，范围外脱敏'],
    urlLabel: 'sd/sales-orders · 溯源分析',
    views: [
      {
        id: 'so-pegging',
        label: '全链关系图',
        src: '/images/showcase/sd03-sales-order-pegging.webp',
        alt: '销售订单 SNK01-BLK36 全链路溯源关系图（虚构鞋业示例数据）',
        caption: 'SO → FO → MRP → PLO / PO / OSO → MO / GR，一图定位每批鞋面、大底与辅料供给状态。',
      },
    ],
  },
  {
    id: 'outsource',
    label: '委外加工与发料',
    title: '同屏管理委外成品明细与组件配料消耗',
    description:
      '委外加工订单(OSO)将加工成品尺码明细、税码金额与发料组件集中在一张单据中，明确供方自备与厂供物料差异。',
    points: ['成品尺码明细与税额实时汇总', '跟踪组件需求 / 已发 / 已耗数量', '委外仓调拨与倒冲扣料流水留痕'],
    urlLabel: 'scm/outsource-orders · 委外加工订单(OSO)',
    views: [
      {
        id: 'oso-detail',
        label: '委外加工单(OSO)',
        src: '/images/showcase/scm05-outsource-order.webp',
        alt: '委外加工订单 OSO20261216001 委外明细与发料组件（虚构鞋业示例数据）',
        caption: '上半部查看成品 EU 36/38/40 委外数量与税额，下半部跟踪各组件已发/已耗数量。',
      },
      {
        id: 'wm-outsource',
        label: '委外仓流水(WM09)',
        src: '/images/showcase/wm09-stock-tx-outsource.webp',
        alt: '委外仓库存流水（调拨与倒冲扣料记录）',
        caption: 'OS01 委外仓完整记录面料库存调拨入库与完工倒冲扣料，批次与结余清晰可核。',
      },
    ],
  },
  {
    id: 'warehouse',
    label: '仓储与库存分配',
    title: '按仓库与批次精准扣料，实时沉淀库存流水',
    description:
      '工单产量回馈(MOR)自动计算倒扣料数量并落实到线边仓具体批次；半成品仓与原料仓每次入出库均保留交易前后结存。',
    points: ['线边仓按批次核对倒扣料与总领料', '半成品报工入库与领料出库全程追踪', '异常扣料进入独立清单复核处理'],
    urlLabel: 'pp/production-reports · 库存分配与流水',
    views: [
      {
        id: 'mor-assign',
        label: '倒扣料批次分配',
        src: '/images/showcase/pp08-mor-stock-allocation.webp',
        alt: '工单产量回馈倒扣料明细与批次库存分配',
        caption: 'MOR202612170002：橡胶料、胶水、氧化锌均按 LS01 线边仓批次精准分配并完成过账。',
      },
      {
        id: 'wm-wip',
        label: '半成品仓流水',
        src: '/images/showcase/wm09-stock-tx-wip.webp',
        alt: '半成品仓库存流水（报工入库与领料出库）',
        caption: 'WIP01 半成品仓逐笔记录报工入库与领料出库数量、批次及交易前后余额。',
      },
    ],
  },
  {
    id: 'print',
    label: '专业单据打印',
    title: 'HTML5 / Chromium 引擎渲染高清业务单据 PDF',
    description:
      '支持多维规格/尺码矩阵、产品样图、中越双语抬头与多维度汇总金额，覆盖销售、交货、请款、委外与财务收付款单据。',
    points: ['尺码矩阵横排展示，自动汇总数量与税额', '支持嵌入产品样图与签核栏位', '同步支持报表导出中心批量导出'],
    urlLabel: 'pdf/templates · 单据 PDF 打印预览',
    views: [
      {
        id: 'pdf-sales',
        label: '销售明细表',
        src: '/images/showcase/sd03-sales-detail-pdf.webp',
        alt: '销售明细表 PDF 打印预览',
        caption: '按型号/颜色聚合 EU 36/38/40 尺码数量，底部附带产品样图与签核栏。',
      },
      {
        id: 'pdf-dn',
        label: '送货单',
        src: '/images/showcase/sd04-delivery-note-pdf.webp',
        alt: '交货单送货单 PDF 打印预览',
        caption: '中越双语公司抬头，关联客户 PO、客户订单号与内部参号，便于仓库与客户签收。',
      },
      {
        id: 'pdf-billing',
        label: '客户请款明细',
        src: '/images/showcase/sd04-delivery-billing-pdf.webp',
        alt: '客户请款明细 PDF 打印预览',
        caption: '按尺码列示未税、税率、税额与含税合计，含大写金额与付款到期日。',
      },
      {
        id: 'pdf-oso',
        label: '委外加工单',
        src: '/images/showcase/scm05-outsource-order-pdf.webp',
        alt: '委外加工单与汇总发料明细 PDF 打印预览',
        caption: '同页输出加工成品清单、汇总发料明细与产品样图，方便加工厂核对备料。',
      },
      {
        id: 'pdf-receipt',
        label: '收款单',
        src: '/images/showcase/fi3050-receipt-pdf.webp',
        alt: '收款单 PDF 打印预览',
        caption: '直连会计凭证号与发票核销明细，财务对账与签收一次完成。',
      },
    ],
  },
]

const activeTabId = ref<string>(tabs[0].id)
const activeViewMap = ref<Record<string, string>>(
  Object.fromEntries(tabs.map((t) => [t.id, t.views[0].id])),
)
const lightboxItem = ref<ShotView | null>(null)

const activeTab = computed(() => tabs.find((t) => t.id === activeTabId.value) ?? tabs[0])

const activeView = computed(() => {
  const id = activeViewMap.value[activeTab.value.id]
  return activeTab.value.views.find((v) => v.id === id) ?? activeTab.value.views[0]
})

function selectView(viewId: string) {
  activeViewMap.value[activeTab.value.id] = viewId
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && lightboxItem.value) {
    lightboxItem.value = null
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
  <section class="lychee-section showcase-section">
    <div class="lychee-section-header">
      <span class="lychee-eyebrow">真实系统界面预览</span>
      <h2>所见即所得，基于虚构鞋业示例环境截取</h2>
      <p>以下界面均截自公开演示环境（<code>footwear-demo.lycheetech.com</code>），点击图片可放大查看细节。</p>
    </div>

    <div class="showcase-tabs" role="tablist" aria-label="系统核心界面切换">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTabId === tab.id"
        class="showcase-tab"
        :class="{ active: activeTabId === tab.id }"
        @click="activeTabId = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="showcase-card" role="tabpanel">
      <div class="showcase-meta">
        <div class="showcase-meta-text">
          <h3>{{ activeTab.title }}</h3>
          <p>{{ activeTab.description }}</p>
        </div>
        <ul class="showcase-points">
          <li v-for="pt in activeTab.points" :key="pt">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m5 12 5 5L20 7" />
            </svg>
            <span>{{ pt }}</span>
          </li>
        </ul>
      </div>

      <div v-if="activeTab.views.length > 1" class="showcase-subtabs" role="tablist" aria-label="子视图切换">
        <button
          v-for="view in activeTab.views"
          :key="view.id"
          type="button"
          role="tab"
          :aria-selected="activeView.id === view.id"
          class="subtab-pill"
          :class="{ active: activeView.id === view.id }"
          @click="selectView(view.id)"
        >
          {{ view.label }}
        </button>
      </div>

      <div class="showcase-frame">
        <div class="frame-chrome">
          <div class="chrome-dots" aria-hidden="true">
            <span class="dot red" />
            <span class="dot yellow" />
            <span class="dot green" />
          </div>
          <div class="chrome-path">{{ activeTab.urlLabel }}</div>
          <button
            type="button"
            class="chrome-zoom"
            aria-label="放大查看当前截图"
            @click="lightboxItem = activeView"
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
          class="frame-stage"
          :aria-label="`放大查看${activeView.label}`"
          @click="lightboxItem = activeView"
        >
          <img
            :key="activeView.src"
            :src="activeView.src"
            :alt="activeView.alt"
            loading="lazy"
            decoding="async"
          />
        </button>
      </div>

      <p class="showcase-caption">{{ activeView.caption }}</p>
    </div>

    <Teleport to="body">
      <div
        v-if="lightboxItem"
        class="lychee-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="lightboxItem.alt"
        @click.self="lightboxItem = null"
      >
        <div class="lychee-lightbox-inner">
          <button
            type="button"
            class="lychee-lightbox-close"
            aria-label="关闭大图预览"
            @click="lightboxItem = null"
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
          <img :src="lightboxItem.src" :alt="lightboxItem.alt" />
          <p class="lychee-lightbox-caption">{{ lightboxItem.caption }}</p>
        </div>
      </div>
    </Teleport>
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
  max-width: 720px;
  margin: 0 auto 28px;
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

.lychee-section-header code {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  padding: 2px 6px;
  border-radius: 5px;
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--lychee-card-border);
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.showcase-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
}

.showcase-tab {
  padding: 9px 18px;
  border: 1px solid var(--lychee-card-border);
  border-radius: 999px;
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.showcase-tab:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-3);
}

.showcase-tab.active {
  color: #ffffff;
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-1);
  box-shadow: 0 6px 16px rgba(0, 86, 179, 0.22);
}

.showcase-card {
  border: 1px solid var(--lychee-card-border);
  border-radius: 16px;
  background-color: var(--vp-c-bg-soft);
  padding: 24px;
  box-shadow: var(--lychee-card-shadow);
}

.showcase-meta {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
  align-items: center;
  margin-bottom: 18px;
}

.showcase-meta-text h3 {
  margin: 0 0 6px;
  font-size: 19px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  text-wrap: balance;
}

.showcase-meta-text p {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.showcase-points {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.showcase-points li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.showcase-points svg {
  flex-shrink: 0;
  color: var(--vp-c-brand-1);
}

.showcase-subtabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.subtab-pill {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--lychee-card-border);
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;
}

.subtab-pill:hover {
  border-color: var(--vp-c-brand-3);
  color: var(--vp-c-brand-1);
}

.subtab-pill.active {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.showcase-frame {
  border: 1px solid var(--lychee-card-border);
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
}

.dark .showcase-frame {
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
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

.frame-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 16 / 9.2;
  padding: 0;
  border: 0;
  background-color: #ffffff;
  cursor: zoom-in;
  overflow: hidden;
}

.frame-stage img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.showcase-caption {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  text-align: center;
}

@media (max-width: 768px) {
  .lychee-section {
    padding: 52px 24px 0;
  }

  .lychee-section-header h2 {
    font-size: 23px;
  }

  .lychee-section-header code {
    font-size: 12.5px;
  }

  .showcase-tabs {
    justify-content: flex-start;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 4px;
    padding-right: 28px;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    -webkit-mask-image: linear-gradient(to right, #000 0%, #000 88%, transparent 100%);
    mask-image: linear-gradient(to right, #000 0%, #000 88%, transparent 100%);
  }

  .showcase-tabs::-webkit-scrollbar {
    display: none;
  }

  .showcase-card {
    padding: 16px;
  }

  .showcase-meta {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .frame-stage {
    aspect-ratio: 16 / 10.5;
  }
}
</style>
