# MRP 可用库存扣减待出货占用

> 编写日期：2026-12-09  
> 状态：已实现。12-11 再修订：供需接口不再带回例外，供需抽屉也不跳到例外页签；例外页签档位留空、不按档位过滤。  
> 现有供需规则见 [01-current-capability.md](./01-current-capability.md) §4.3。解释快照的表、元素和例外沿用 [03-explainability.md](./03-explainability.md)；该文文首仍写「未实现」，表和界面已经落地，本文按落地后的快照写。

销售订单已经完工入库、还没出货的数量，留在仓库里给出货，不进入 MRP 可用库存。别的投产单不能用这批数量来抵消自己的缺口。

`reserved_quantity` 继续只锁调拨和发料。本次不在库存行上写销售预留。

---

## 1. 问题

MRP202612090001 对 `Z01027-A`（工厂 8，成品仓 F1-K03，参与 MRP）的结果是：现存量 11,918 参与净算，工厂订单需求 17,750，建议生产 5,832。工单未完工 6,082 被记成 `RECEIPT_COVERED_BY_FACTORY_ORDER`，不参与净算。

| 单据 | 数量 | 日期 | 进度 |
|---|---:|---|---|
| SO2026110395 明细 2469 | 18,000 | 销售预计交货 2026-12-09 | 已交货 0。追溯到 FO202611300012 明细 2793 |
| FO202611300012 明细 2793 | 18,000 | 投产交期 2026-12-09 | 状态 `IN_PROGRESS`。已分配 18,000，已完工 11,918 |
| MO202612030001 | 计划 18,000 | 完工日 2026-12-09 | 状态 `IN_PROGRESS`。已完工 11,918，未完工 6,082。四笔入库合计 11,918 |
| 库存 F1-K03 | 实物 11,918 | | 预留、冻结、质检都是 0 |
| SO2026120022 明细 2601 | 17,750 | 销售预计交货为空 | 已交货 0。追溯到 FO202612050001 明细 2933 |
| FO202612050001 明细 2933 | 17,750 | 投产交期 2026-12-05 | 状态 `CONFIRMED`。已分配 0，已完工 0 |

现有规则把这三件事叠在一起：

1. 工厂订单开量是 `quantity - allocatedQuantity`。明细 2793 已全部分配到工单，开量是 0，不再形成需求。
2. 工单未清里已被工厂订单追溯覆盖的部分不计供给。`stillCovered = max(0, 18000 - 11918) = 6082`，未清 6,082 的结余是 0。
3. 已完工的 11,918 留在仓库可用量里。可用量 = physical − reserved − blocked − qa。预留是 0，所以 11,918 全部进入净算，先冲掉明细 2933 的 17,750，建议只剩 5,832。

11,918 是 SO2026110395 的完工入库，该销售订单还一双都没出。它不应当作自由供给。

物料参数是逐批、提前期 0、安全库存 0、取整倍数 1。扣掉这 11,918 之后，建议生产就是 17,750。工单上剩余的 6,082 仍由原追溯覆盖，不为 SO2026110395 再开一张建议。

---

## 2. 范围

| 纳入 | 不纳入 |
|---|---|
| 进入净算之前，按工厂 + 物料扣减待出货占用 | 改 `MrpTimePhasedPlanner` 的日期净算、批量、提前期、安全库存下限 |
| 工厂订单明细上，已被销售订单追溯接走、且尚未交货的已完工。表头仍是 `FORECAST` 的接管也占用 | 把已分配完的工厂订单重新算回需求 |
| 合批完工时，按工厂订单明细的未完工上限依次回填 `completed_quantity` | 把结余为 0 的工单、委外未清加回供给 |
| 解释：现存量一行记下仓库可用量和未计入的占用，并按销售明细写例外 | 改 `stock_on_hand.reserved_quantity`，或按批次把库存行挂到某一张销售订单 |
| 供需表显示已有的 `grossQuantity`、`excludedQuantity`。例外只在例外页签查看 | 还留在预测追溯上的完工，以及没有销售订单追溯的手工投产完工。这两类仍全部可用 |
| `RemoteSalesOrderItemDTO` 补上已交货数量 | 销售预计交货日为空时，转投产把交期写成当天。见第 8 节 |

已落库的 MRP202612090001 不回写。下次运算才使用新的可用库存。

---

## 3. 决定

| # | 决定 |
|---|---|
| 1 | 仓库可用量的口径：启用且 `isMrpRelevant` 的仓库，physical − reserved。待检量另作 MRP 供给，不进入本可用量，待出货占用也不扣待检量。停用仓、不参与 MRP 的仓仍不计入 |
| 2 | 实际扣减 = `min(占用合计, max(0, 仓库可用量))`。进入净算的可用库存 = 仓库可用量 − 实际扣减。仓库可用量为负时实际扣减是 0，负数原样进入净算 |
| 3 | 先在一张工厂订单明细内把已完工分给挂在它上面的销售追溯，再按销售明细、工厂汇总。同一销售明细的已交货只减一次，并按工厂 id 分到各厂 |
| 4 | 工厂订单状态是 `CONFIRMED` / `IN_PROGRESS` / `COMPLETED`，且存在 `pegged_quantity > 0` 的 `SALES_ORDER → FACTORY_ORDER` 追溯，才参与占用。不看表头 `source_type`。`takeoverFromForecast` 不改表头，表头仍是 `FORECAST` 时，被销售订单接走的那一段完工要占用。`COMPLETED` 仍不形成需求。`DRAFT` / `CLOSED` / `CANCELLED` 不占用 |
| 5 | 销售明细状态是 `CONFIRMED` 或 `DELIVERED` 才占用。`DRAFT` / `CLOSED` / `CANCELLED` 不占用。状态看明细上的 `order_status` |
| 6 | 一张工厂订单明细的已完工里，超出销售追溯合计的部分不占用。预测追溯上还没被接走的完工可以满足后续销售订单。没有销售订单追溯的手工投产同样不占用 |
| 7 | 工厂订单开量、工单和委外的 `surplusOpenQuantity` 都不改。待出货占用只从可用库存里拿走已经入库的数量 |
| 8 | 现存量仍是一行 `ON_HAND`，`participates=true`。`quantity` 是进入净算的可用库存。`gross_quantity` 是仓库可用量，`excluded_quantity` 是实际扣掉的占用。参与净算的供给继续满足 `gross_quantity - excluded_quantity = quantity` |
| 9 | 实际扣减为 0 时视同没有扣减。现存量与今天相同：`quantity` 等于仓库可用量，`gross_quantity` 和 `excluded_quantity` 留空，不写例外。仓库可用量为负、待出货占用大于 0 时也如此 |
| 10 | 例外码 `ON_HAND_HELD_FOR_SHIPMENT`，档位 `INFO`。一笔销售明细一行。例外页签默认不按档位过滤，档位留空就是不过滤，可改成只看 `ACTION` 或 `INFO` |
| 11 | `mrp_material_plans.on_hand_quantity` 改为进入净算的可用库存。未进净算时仍为空。`COVERED_BY_SUPPLY` 的 `related_quantity` 继续用这个数 |

---

## 4. 占用

销售订单追溯是 `demand_type=SALES_ORDER`、`demand_id` 为销售明细 id、`supply_type=FACTORY_ORDER`、`supply_id` 为工厂订单明细 id。`pegged_quantity` 是这一段转入或接管的数量。`pegged_quantity <= 0` 的行忽略。一条工厂订单明细可以被多张销售明细接管，完工只有一份，不能按每张销售明细各用一遍 `completed_quantity`。

对每张符合第 3 节第 4 条的工厂订单明细，先去掉销售明细状态不是 `CONFIRMED` / `DELIVERED` 的追溯，再计算。已关闭或已取消的追溯不进入合计，也不能先分走完工。

```text
销售追溯合计 = 剩下的销售追溯 pegged_quantity 之和
可分配完工 = min(completed_quantity, 销售追溯合计)
```

`可分配完工` 按销售订单号、销售明细 id 升序分给这些追溯，每一段不超过自己的 `pegged_quantity`。分完为止。超出销售追溯合计的完工留在原处，不占用。

同一销售明细在同一工厂上的各段相加，得到该明细在该工厂的归集完工。销售明细可以拆到多个工厂，`delivered_quantity` 没有工厂。已交货不追出库来源，先抵该明细已经归集到销售订单的完工：按工厂 id 升序，每厂最多抵掉该厂的归集完工。

```text
本厂占用 = max(0, 本厂归集完工 − 分到本厂的已交货)
```

先用自由库存把这张销售明细交掉一部分时，已交货同样先抵归集完工。随后才入库的同等数量不再占用，回到可用库存。全厂运算和单厂运算用同一次分配。单厂运算也要看到该销售明细在其他工厂的归集完工，否则已交货会在每个厂各减一遍，两个口径对不上。扣库存时只用本厂的占用。

同一工厂、同一物料上的销售明细占用相加，得到占用合计。实际扣减 = `min(占用合计, max(0, 仓库可用量))`。仓库可用量为负时不扣。仓库不够时，按销售订单号、销售明细 id 升序分配实际扣减；分到 0 的明细不写例外。例外上的数量之和等于现存量的 `excluded_quantity`。

`RemoteSalesOrderItemDTO` 增加 `deliveredQuantity`。`getSalesOrderItems` 填销售明细的 `delivered_quantity`。该 DTO 的 `orderStatus` 改为明细的 `order_status`。确认、反确认和关闭今天是表头与明细一起写的，工厂订单转入时「明细必须是 `CONFIRMED`」的检查结果不变。`FactoryOrderServiceImplSourceCompanyTest`、`FactoryOrderServiceImplSourceSalesOrderTest` 里的构造要跟着改。

完工数用工厂订单明细上的 `completed_quantity`。生产入库和委外完工都写这个字段。

同一张工单或委外收货合批了多张工厂订单明细时，`FactoryOrderProgressServiceImpl` 今天把本次数量全部加到查出来的第一张明细上，其余保持 0。占用会漏掉没被写上的那些明细。本次改为：

- 正数：相关明细按交期、id 升序。每张先补到不超过自己的 `quantity`，剩余再给下一张。全部达到 `quantity` 之后仍有剩余，加到这个顺序的最后一张，避免完工丢失。
- 负数：按同一顺序的反序扣，每张不低于 0。扣完为止。
- 只有一张明细时，结果与今天相同。表头状态仍按每张明细的 `completed_quantity` 与 `quantity` 比较，合批收完后可以变成 `COMPLETED`。

`FactoryOrderProgressServiceImplTest` 补两张明细分摊和冲销的例子。现有单张明细冲销仍成立。

---

## 5. 净算与解释

`loadOnHand` 在仓库可用量按工厂 + 物料加总之后减去实际扣减。扣减结果先按工厂 + 物料暂存，再把进入净算的数量交给 `processMaterial` 和 `MrpTimePhasedPlanner`。

暂存不写例外，也不写现存量元素。`sumAvailableQuantities` 会带出本次没有任何需求的物料；那些物料不进入 `processMaterial`，没有物料快照，也没有 `ON_HAND` 行。若在 `loadOnHand` 里直接 `addException`，例外没有对应的 `excluded_quantity`，点开供需也是空的。这和 [03-explainability.md](./03-explainability.md) 决定 16 一致。

只有物料进入 `processMaterial`、写下 `ON_HAND` 时，才把暂存里的毛数量、未计入和 `ON_HAND_HELD_FOR_SHIPMENT` 写上。只被期间或无日期排除、最终没有进入净算的物料，可用库存仍留空，不写这条例外。`addOnHand` 增加毛数量和未计入两个参数；没有占用时这两个参数为空，行内容与今天相同。

现存量元素：

| 情形 | `quantity` | `gross_quantity` | `excluded_quantity` | 预计可用量的起点 |
|---|---:|---:|---:|---|
| 无占用 | 仓库可用量 | 空 | 空 | 仓库可用量 |
| 有占用 | 进入净算的可用库存 | 仓库可用量 | 实际扣减 | 进入净算的可用库存 |

数量为 0 的现存量仍然参与，预计可用量从 0 往下滚。不把这一行标成未参与。

`ON_HAND_HELD_FOR_SHIPMENT`：

| 列 | 值 |
|---|---|
| `source_type` | `SALES_ORDER` |
| `source_id` | 销售明细 id |
| `source_order_no` | 销售订单号 |
| `quantity` | 该明细分到的实际扣减 |
| `related_quantity` | 该明细的待出货占用（分仓库上限之前的数） |

归并键与 `RECEIPT_COVERED_BY_FACTORY_ORDER` 相同：工厂、物料、码、`source_type`、`source_id`。正常路径每个明细只写一次。

第 1 节那次运算若按本规则重跑，`Z01027-A` 的供需是：

| 元素 | 参与 | 净数量 | 原数量 | 扣除 | 预计可用量 |
|---|---|---:|---:|---:|---:|
| 现存量 2026-12-09 | 是 | 0 | 11,918 | 11,918 | 0 |
| 需求 FO202612050001，2026-12-05 | 是 | 17,750 | | | −17,750 |
| 计划收货 | 是 | 17,750 | | | 0 |
| 预计入库 MO202612030001 | 否 | | 6,082 | 6,082 | 空 |

例外一条：`ON_HAND_HELD_FOR_SHIPMENT`，来源 SO2026110395，`quantity=11918`，`related_quantity=11918`。另有今天已经会写的 `RECEIPT_COVERED_BY_FACTORY_ORDER`。没有为 SO2026110395 再产生建议。

供需表四列：`grossQuantity` 列名「原数量」，`excludedQuantity` 列名「扣除」，`quantity` 列名「净数量」，`projectedAvailable` 列名「预计可用量」。单元格看字段值：`null` 显示空，`0` 显示 0。没有占用的现存量前两列是 `null`。预计入库整笔计入时 `excludedQuantity` 仍是 0，单元格显示 0，不把 0 隐藏掉。不参与净算的预计入库 `quantity` 为空，净数量列留空，未清在原数量。行标签是「不参与」，与「扣除」分开。抬头「可用库存」绑定 `onHandQuantity`，显示进入净算的数。英文 Original、Deducted、Net、Projected available，行标签 Not participating。越南文 Số lượng gốc、Khấu trừ、Số lượng ròng、Tồn dự kiến，行标签 Không tham gia。

供需接口不带回例外。`MrpMaterialPlanDetailResponse` 只有 `plan` 和 `elements`，`empty()` 的 `elements` 仍是空列表。供需抽屉不展示例外，也不提供跳到例外页签的入口。例外页签档位留空，不另做「全部」选项；选了才按 `ACTION` 或 `INFO` 过滤。点例外上的物料打开供需的行为不变。

列注释改成「进入净算的可用库存，等于仓库可用量减去待出货占用；未进净算则为空」。用一条只改注释的 Liquibase，并同步 `system_design/database/sql/schema_tables/PP/mrp_material_plans.sql`。[03-explainability.md](./03-explainability.md) §4.1 里「运算当时的可用库存」改为指向本文。`PP_schema_design.md` 没有展开这列，不用改。不新增表，不新增元素类型。

例外码加在 `MrpExceptionCode`，放在 `RECEIPT_COVERED_BY_FACTORY_ORDER` 之后。`code` 列宽 50，这个名字放得下。枚举类已经导出，不用改 `EnumController`。三语 `enums*.properties` 在与英文文件相同的位置增加：

| 语系 | 文案 |
|---|---|
| 默认英文 | On-hand held for unshipped sales order |
| `zh_CN` | 可用库存被未出货的销售订单占用 |
| `vi` | Tồn khả dụng đang giữ cho đơn bán chưa giao |

供需四列和行标签的文案在上一节，键是 `pages.pp.mrpRuns.plan.grossQuantity`、`excludedQuantity`、`quantity`、`projectedAvailable`、`notParticipating`。

---

## 6. 改动位置

| 事项 | 位置 |
|---|---|
| 仓库可用量 | 继续 `StockOnHandRepository.sumAvailableQuantities`，公式不动 |
| 待出货占用 | `lychee-erp-pp` 里按第 4 节在内存计算。工厂订单和追溯在 pp，不按 `source_type` 过滤。读取这些明细时也不能按本次运算的 `factoryId` 把其他工厂滤掉：已交货要先看同一销售明细在各工厂的归集完工，分完之后再只扣本厂库存。已交货和明细状态经 `RemoteSalesOrderService.getSalesOrderItems` 读取，pp 不直接查 `sales_order_items` |
| 合批完工回填 | `FactoryOrderProgressServiceImpl.updateFactoryOrderProgress` |
| 扣减后写入净算 | `MrpCalculationEngine.loadOnHand` 只改返回给净算的数量，并把毛数量、未计入、例外草稿按工厂 + 物料暂存 |
| 现存量元素与例外 | 进入 `processMaterial` 时由 `MrpExplanationBook.addOnHand` 写入。签名带上毛数量和未计入 |
| 供需里的例外 | 不放进 `MrpMaterialPlanDetailResponse`。`MaterialPlanDrawer` 不展示例外，也不跳到例外页签 |
| 已交货 | `RemoteSalesOrderItemDTO` 与 `SalesOrderServiceImpl.getSalesOrderItems` |

占用计算做成纯函数，输入是工厂订单完工、追溯数量、销售明细状态和已交货、仓库可用量。第 7 节的数量例子测这个函数，不靠整次 MRP 集成测试。

---

## 7. 验收

1. 用第 1 节的数量重跑。进入净算的可用库存是 0，建议生产 17,750，pegging 到 FO202612050001 明细 2933。MO202612030001 的 6,082 仍不参与，例外仍是 `RECEIPT_COVERED_BY_FACTORY_ORDER`。另有一条 `ON_HAND_HELD_FOR_SHIPMENT` 指向 SO2026110395。现存量 `quantity=0`，`gross_quantity=11918`，`excluded_quantity=11918`，预计可用量从 0 滚到 −17,750，再被计划收货打回 0。物料快照的 `on_hand_quantity` 是 0。
2. 同一销售明细已交货 5,000，已完工仍是 11,918，仓库可用量 6,918，另有与该订单无关的可用库存 2,000，合计 8,918。待出货占用 = 11,918 − 5,000 = 6,918。进入净算的可用库存是 2,000。17,750 的缺口建议 15,750。
3. 已交货大于已完工。占用是 0，仓库可用量全部进入净算，不写 `ON_HAND_HELD_FOR_SHIPMENT`。
4. 工厂订单改为 `CLOSED` 或 `CANCELLED`，或销售明细改为 `CLOSED` 或 `CANCELLED`。原来的 11,918 重新全部可用。同一张工厂订单明细上同时有已关闭追溯 60 和确认中追溯 40，完工 60 时，确认中的明细分得 40。
5. 工厂订单表头仍是 `FORECAST`，完工 100，销售追溯 60，预测追溯还留 40，已交货 0。占用 60，可用库存保留 40。没有销售订单追溯的预测或手工完工，占用是 0。
6. 一张工厂订单明细完工 150，两张销售追溯各 100。可分配完工 150，订单号较小的明细得 100，另一张得 50。不把 150 各算一遍。
7. 一张销售明细拆成两张工厂订单，已完工 10,000 和 8,000，已转入各为 10,000 和 8,000，已交货 5,000，两张都在同一工厂。占用是 13,000，不是每张各减一遍 5,000。
8. 同一销售明细在工厂 1 归集完工 600、工厂 2 归集完工 400，已交货 500，工厂 1 的 id 更小。工厂 1 占用 100，工厂 2 占用 400。只跑工厂 2 时占用仍是 400，不是 `max(0, 400 − 500)`。
9. 销售明细只转入 600，已交货 400 来自当时的自由库存，之后工厂订单才完工 600。占用是 200。
10. 两个销售明细的占用分别是 10,000 和 5,000，仓库可用量只有 8,000。订单号较小的明细实际扣减 8,000，`related_quantity` 仍是它自己的占用；另一明细不写例外。现存量未计入 8,000，进入净算的数量是 0。仓库可用量为 −10、占用为 100 时，实际扣减是 0：进入净算的数量仍是 −10，`gross_quantity` 和 `excluded_quantity` 留空，不写例外。
11. 合批收货 150，两张工厂订单明细数量都是 100、交期较早的在前。完工写成 100 和 50。再冲销 60 时，按反序先扣第二张 50，再扣第一张 10。只有一张明细时，冲销结果与改动前相同。
12. 全厂运算时，占用只扣本工厂的仓库可用量。另一工厂的同物料库存不变。有库存、有占用、但这次没有进入净算的物料，不写 `ON_HAND_HELD_FOR_SHIPMENT`，也没有现存量元素。
13. 没有销售订单完工的物料，可用库存与改动前一致。`MrpRelevantOnHandIT` 仍是只计参与 MRP 的启用仓库。
14. 安全库存、批量和提前期仍作用在扣完占用之后的可用库存上。第 1 节的物料安全库存是 0、逐批，建议量等于缺口 17,750。
15. 表上原数量 11,918、扣除 11,918、净数量 0；抬头可用库存是 0。预计入库 `excludedQuantity = 0` 的单元格显示 0，两列为 `null` 的单元格留空。不参与净算的预计入库净数量列留空，行标签是「不参与」。例外页签档位留空时列出 `ACTION` 和 `INFO`，能看到这条 `INFO`。

---

## 8. 本次不改

SO2026120022 没有销售预计交货日，转投产时交期被写成了转入当天，所以 FO202612050001 的交期是 2026-12-05，这次运算会继续把它当成需求。代码在 `FactoryOrderServiceImpl`：销售预计交货日为空则 `dueDate = LocalDate.now()`。

这不是 11,918 被扣掉的原因。只改这个默认值，挡不住其他有交期的需求来用这批库存；FO202612050001 的交期也已经写成了 2026-12-05，改默认值不会改这张单。没有交期的销售订单要不要进入 MRP，另案处理。
