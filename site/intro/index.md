# 产品介绍

Lychee ERP 面向鞋服及离散制造企业，把销售、采购与委外、计划生产、仓储和财务放在同一套业财一体系统里。主数据打底之后，销货、采购与委外、计划生产并行推进，仓储流水与财务凭证在期末自然汇合，告别跨表格人工对账。

## 业务闭环

点击或悬停以下六个环节，查看对应单据流、关键能力与底层支撑架构：

<ProcessFlow embedded />

| 环节 | 做什么 |
|------|--------|
| 主数据 | 公司、工厂、部门、汇率、尺码组/颜色/产品型号、物料资料、BOM 与客户/供应商 |
| 销货 | 预告订单(SFO)、销售订单(SO)、交货单(DN)、客户退货与应收开票收款 |
| 采购与委外 | 采购申请(PR)、采购订单(PO)、委外加工订单(OSO)发料与回货、收货应付 |
| 计划生产 | 工厂订单(FO)、MRP 排程与运算、计划/生产工单(PLO/MO)、产量回馈(MOR)与倒扣料异常 |
| 仓储管理 | 收货单(GR)、库存领料(SI)/退料(SIR)、调拨(ST)、库存盘点(PI)与进耗存汇总表 |
| 财务与关账 | 总账与应收应付、固定资产、GR/IR 余额分析、成本分摊与会计期间结账 |

## 销货

销售部门承接客户预告订单与正式销售订单，按订单组织出货并输出带尺码矩阵与产品样图的专业单据，财务据此开具应收发票并完成收款核销。

<div class="lychee-doc-flow">
  <span class="step">预告订单(SFO)</span><span class="arrow">→</span>
  <span class="step">销售订单(SO)</span><span class="arrow">→</span>
  <span class="step">交货单(DN)</span><span class="arrow">→</span>
  <span class="step">应收发票</span><span class="arrow">→</span>
  <span class="step">收款核销</span>
</div>

- 支持按型号与颜色聚合尺码数量，直接生成销售明细表、送货单与客户请款明细 PDF。
- 支持从销售订单一键发起**全链路溯源分析**，穿透工厂订单、MRP 建议、工单、委外与采购收货进度。
- 交货过账同步扣减库存现存量，并自动衔接客户退货(CRT)与应收贷项场景。

<ShowcaseFigure
  src="/images/showcase/sd03-sales-order-pegging.webp"
  alt="销售订单全链路溯源关系图（虚构鞋业示例数据）"
  caption="全链路溯源视图：从销售订单(SO)出发，一图串联工厂订单、MRP 建议、生产/委外/采购单与收货单（点击可放大）。"
/>

## 采购与委外

采购根据 MRP 建议或手工需求发起采购申请与采购订单，收货入库后形成应付发票与核销。针对鞋服制造常见的外发工序（如车缝、成型），委外加工订单(OSO)统一管理加工成品、发料组件与回货结案。

<div class="lychee-doc-flow">
  <span class="step">采购申请(PR)</span><span class="arrow">→</span>
  <span class="step">采购订单(PO) / 委外加工(OSO)</span><span class="arrow">→</span>
  <span class="step">调拨发料(ST)</span><span class="arrow">→</span>
  <span class="step">收货单(GR)</span><span class="arrow">→</span>
  <span class="step">应付发票与付款</span>
</div>

- 委外加工单同屏维护加工成品尺码明细、税码税额与发料组件，清晰区分供方自备与厂供物料。
- 委外仓全程记录调拨入库与回货倒冲扣料流水，杜绝外发材料糊涂账。
- 物料采购成本分析与供应商价格/税码判定联动，便于控制采购成本。

<div class="lychee-figure-grid">
  <ShowcaseFigure
    src="/images/showcase/scm05-outsource-order.webp"
    alt="委外加工订单(OSO)明细与发料组件界面"
    caption="委外加工订单(OSO)：上半部成品明细与税额，下半部发料组件已发/已耗跟踪。"
  />
  <ShowcaseFigure
    src="/images/showcase/wm09-stock-tx-outsource.webp"
    alt="委外仓库存流水记录"
    caption="委外仓(OS01)库存流水：调拨入库与完工倒冲扣料逐笔留痕。"
  />
</div>

## 计划生产

物料主数据支持按**款号 + 颜色 + 尺码**批量生成物料变体与 BOM 版本。MRP 排程与运算根据订单、BOM 与实时库存算出净需求，自动区分建议生产与建议采购，落到计划工单、生产工单与产量回馈。

<div class="lychee-doc-flow">
  <span class="step">物料变体 / BOM</span><span class="arrow">→</span>
  <span class="step">工厂订单(FO)</span><span class="arrow">→</span>
  <span class="step">MRP 运算</span><span class="arrow">→</span>
  <span class="step">计划/生产工单(PLO/MO)</span><span class="arrow">→</span>
  <span class="step">产量回馈(MOR)</span>
</div>

- **鞋服行业变体引擎**：向导式按款号批量生成多色多码物料与 BOM 矩阵，大幅减少基础建档工作量。
- **精细化倒扣料**：产量回馈自动按仓库批次分配倒扣料，出现缺料或异常时归入「倒扣料异常处理」清单集中处理。
- **可追溯排产**：每条 MRP 建议与工单均可反查来源订单，计划变更影响范围清晰可见。

<div class="lychee-figure-grid">
  <ShowcaseFigure
    src="/images/showcase/mm08-material-variants.webp"
    alt="向导式按款号批量生成物料变体"
    caption="物料资料变体生成：勾选颜色与尺码组合，一键创建 SKU 物料档案。"
  />
  <ShowcaseFigure
    src="/images/showcase/pp01-bom-variants.webp"
    alt="按款号矩阵批量生成 BOM"
    caption="BOM 变体矩阵预览：自动识别新建格子并跳过已存在版本。"
  />
</div>

## 库存与关账

仓储部门执行收货、领退料、调拨与盘点，所有库存交易沉淀到仓库与批次维度的流水及进耗存汇总表。财务模块直连业务单据生成会计凭证，联动应收应付核销、GR/IR 余额分析、成本分摊与期末结账。

<div class="lychee-doc-flow">
  <span class="step">收发 / 调拨 / 盘点</span><span class="arrow">→</span>
  <span class="step">进耗存汇总表</span><span class="arrow">→</span>
  <span class="step">自动会计凭证</span><span class="arrow">→</span>
  <span class="step">GR/IR 分析与成本分摊</span><span class="arrow">→</span>
  <span class="step">库存与会计期间结账</span>
</div>

- **业务凭证自动过账**：应收/应付发票、收付款核销与库存异动按「科目确定」规则自动生成分录，保持业财同源。
- **GR/IR 余额分析**：实时对比暂估入库与发票冲销借贷合计，精准定位未清收货单。
- **成本核算与固定资产**：内置成本核算策略、成本分摊、资产类别与自动折旧，完整支撑制造企业月结。

<div class="lychee-figure-grid">
  <ShowcaseFigure
    src="/images/showcase/fi3010-ar-invoice-je.webp"
    alt="应收发票自动生成的会计凭证分录"
    caption="应收发票自动过账凭证：按款色码明细拆解收入与销项税额。"
  />
  <ShowcaseFigure
    src="/images/showcase/fi3060-grir-balance.webp"
    alt="GR/IR 余额分析页面"
    caption="GR/IR 余额分析：实时核对借贷合计、净贷方余额与未清收货单数。"
  />
</div>

## 模块

系统按制造企业职责划分为九大核心模块，菜单与权限可按岗位精细授权：

<div class="lychee-table-wrap">
  <table class="lychee-module-table">
    <thead>
      <tr>
        <th>分组</th>
        <th>模块</th>
        <th>核心能力与行业特色</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td rowspan="2" class="lychee-group-cell">基础与主数据</td>
        <td class="lychee-module-cell">基础资料 (BASIS)</td>
        <td>公司、工厂、部门、汇率等多组织与基础参数管理</td>
      </tr>
      <tr>
        <td class="lychee-module-cell">物料管理 (MM)</td>
        <td>物料类别/分层分类、单位换算、<strong>尺码组/颜色/产品型号</strong>、变体生成与工厂物料</td>
      </tr>
      <tr>
        <td rowspan="4" class="lychee-group-cell">核心业务链</td>
        <td class="lychee-module-cell">销售管理 (SD)</td>
        <td>客户资料、预告订单(SFO)、销售订单(SO)、交货单(DN)、全链路溯源与双语打印</td>
      </tr>
      <tr>
        <td class="lychee-module-cell">采购管理 (SCM)</td>
        <td>供应商与物料供应商、采购申请(PR)、采购订单(PO)、<strong>委外加工订单(OSO)</strong></td>
      </tr>
      <tr>
        <td class="lychee-module-cell">生产计划 (PP)</td>
        <td>BOM 矩阵生成、工厂订单(FO)、MRP 参数/排程/运算、工单(PLO/MO)、产量回馈(MOR)与<strong>倒扣料异常处理</strong></td>
      </tr>
      <tr>
        <td class="lychee-module-cell">仓储管理 (WM)</td>
        <td>仓库管理、收货(GR)、退货(PRT/CRT)、领退料(SI/SIR)、调拨(ST)、现存量/流水、盘点(PI)、期末结账与进耗存汇总表</td>
      </tr>
      <tr>
        <td class="lychee-group-cell">财务与成本</td>
        <td class="lychee-module-cell">财务会计 (FI)</td>
        <td>总账与日记账、应收应付及收付款核销、<strong>固定资产与折旧</strong>、科目确定与税码判定、<strong>GR/IR 余额分析</strong>、物料采购成本分析、<strong>成本分摊与成本结算</strong></td>
      </tr>
      <tr>
        <td rowspan="2" class="lychee-group-cell">平台与支撑</td>
        <td class="lychee-module-cell">报表中心 (RPT)</td>
        <td>导出中心、导入中心、<strong>管理监测</strong>与 HTML5/Chromium 高清 PDF 单据引擎</td>
      </tr>
      <tr>
        <td class="lychee-module-cell">系统管理 (ADM)</td>
        <td>用户、角色、菜单、权限、租户与系统选项管理</td>
      </tr>
    </tbody>
  </table>
</div>

各模块的具体操作步骤，登录系统后从右上角账户菜单的「帮助」进入。

## 怎么进入系统

::: info 已有企业账号
本站仅提供公开产品介绍。请使用贵司专属地址打开并登录系统，本站不列出各公司的内部访问地址。
:::

::: tip 在线演示环境（虚构鞋业数据）
想先体验完整业务流程？请访问 [footwear-demo.lycheetech.com](https://footwear-demo.lycheetech.com)。演示环境预置虚构鞋业示例资料（含款色码变体、销售订单、MRP、委外加工、库存分配与财务核销），与任何正式企业的业务数据无关。
:::

## 界面与操作手册语言

系统界面支持中文、英文与越南文切换。操作手册以中文编写，越南文按相同目录后续补齐，不单独维护英文版手册。

<BottomCta hide-intro-link />
