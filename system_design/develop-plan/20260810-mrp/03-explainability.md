# MRP 运算可解释性

> 编写日期：2026-11-29  
> 状态：设计，未实现  
> 对应 [02-evolution-plan.md](./02-evolution-plan.md) Phase 6 里的「例外视图」和「结果层供需投影」。本次与上次建议的差异比对、模拟 Run 仍留在演进计划，不在本文。

计划员打开的是**这一次运算冻住的供需和判定**，不是运算之后又会变的库存、BOM 和 MRP 参数。

规范 ERP 的对照：SAP 用 MRP 清单（MD05）保存上次运算看到的元素和例外消息，库存/需求清单（MD04）才是当前数据。Dynamics 365 的净需求（ReqTrans）同样留下上次主计划的每一行数量和批量调整。本文取这个结构，不改现有净算规则。

---

## 1. 现在为什么对不上

引擎只在有缺口时写 `MrpResult`，并在有建议时写 `OrderPegging`。判定过程留在内存里。

| 计划员看到的 | 运算当时实际发生的 | 代码 |
|---|---|---|
| 建议是生产，且「仅制程」；过后打开 BOM 已是审核状态 | 按**计划开工日**只认 `APPROVED` 且落在 `validFrom`/`validTo` 内的 BOM。查不到则 `hasBom=false`，不展开子件。结果上没有查询日、候选 BOM、当时状态 | `MrpCalculationEngine.approvedBom`、`processMaterial` 里 `bomOpt.isEmpty()` 则跳过展开 |
| 物料没有任何需生产、需采购 | 净需求被期初可用和预计入库盖住时直接返回，物料不落结果。预计入库按日期加总，来源单号丢掉 | `processMaterial` 中 `supplies.isEmpty()`；`buildReceiptIndex` |
| 工厂订单在，结果没有 | 需求日晚于计划期间则种子阶段丢弃，不留记录。已确认计划订单当时没有可展开 BOM 时，子件需求同样直接跳过 | `isBeyondHorizon`；`seedFirmedPlannedOrderComponentDemands` |
| 建议量大于缺口，或同一天拆成多张 | 净需求经过固定批量、期间合并、取整倍数、最小批量、最大批量。最大批量封顶后，循环为剩余缺口再开一张 | `LotSizingStrategy.applyCommonRules`；`MrpTimePhasedPlanner` 的 `while` |
| 开工日、BOM 查询日和参数页对不上 | 提前期来自五层解析。第 2–5 层会被改写成当前工厂和物料，调用方看不到命中的是哪一行。没有参数行时用硬编码默认：逐批、提前期 0、安全库存 0、取整倍数 1 | `MrpParameterServiceImpl.getEffectiveParameter` |
| 组件需求和 BOM 用量不一致 | 组件量 = 父件建议量 × 用量 × (1 + 损耗率/100)，保留 6 位小数 | `MrpBomExplosion.componentQuantity` |
| 工单/委外未清还有数量，却又出现采购建议 | 已由工厂订单追溯覆盖的部分不计供给，只把结余算进预计入库 | `MrpScheduledReceiptServiceImpl.surplusOpenQuantity` |

`mrp_results.has_bom` 的列注释写成相对运算日。代码用的是计划开工日（建议日减向上取整后的提前期）。实现时把注释改成与代码一致，解释以快照里的查询日为准。

`OrderPegging` 继续回答「这张建议供给哪张需求」。它回答不了「这张需求为什么没有建议」，也回答不了「建议量为什么不是净需求」。

---

## 2. 范围

| 纳入 | 不纳入 |
|---|---|
| 进入净算的每个工厂 + 物料一条物料快照，包括净需求为零的 | 用当前库存、当前 BOM、当前参数重算一遍来解释历史 Run |
| 时间轴上的供需元素：期初可用、需求、预计入库、计划收货，以及该行之后的预计可用量 | 实时库存/需求清单（对照 SAP MD04）。本文只做运算快照 |
| 例外码：数据问题（BOM、未展开、期间、无日期的供给）和数量规则（批量、安全库存、提前期为 0） | 行动消息：把现有采购订单/工单提前、推迟或取消。那要改净算，单独立项 |
| 每张建议的数量桥：净需求怎样变成 `requiredQuantity` | Run 之间的建议差异比对 |
| 参数命中层级和当时用到的参数值 | 模拟 Run（`runMode=SIMULATION` 仍按演进计划后置） |
| BOM 判定快照、展开损耗、供给结余 | 新的追溯表。需求与建议的挂钩仍用 `OrderPegging` |
| 挂在现有 MRP Run 详情上，权限沿用 `/pp/mrp-runs:read` | 新菜单。不自动转单，不改 LLC、批量、清理、转单规则 |

低阶码不合法仍抛 `IllegalStateException`，运算失败。这种不降级成例外行。

---

## 3. 已锁定的决定

| # | 决定 |
|---|---|
| 1 | 解释数据属于 `MrpRun`。计划员查看某次 Run 时，只读该 Run 的快照 |
| 2 | 快照在同一次运算事务里写入。运算失败回滚，不留半套解释 |
| 3 | 下次再生运算**不删**上一笔 Run 的解释。删除 Run 时级联删除。上一笔 Run 在该工厂已没有任何 `MrpResult` 时，可以删掉它的解释，避免只剩空跑快照 |
| 4 | 全厂 Run（`factoryId` 为空）的快照按结果行上的工厂分开存，删除规则仍按 Run |
| 5 | 净算公式不变。快照记录计算已经使用的输入和中间量 |
| 6 | 例外不写死中文句子。存枚举码和结构化事实，文案走 `enum.MrpExceptionCode.*`，三语 |
| 7 | BOM 是否展开仍只认计划开工日的已审核且有效的 BOM。快照额外记下没被采用的候选，供事后阅读 |
| 8 | 安全库存继续是预计可用量的下限，不做成独立需求行。物料快照上保存当时的安全库存数量 |
| 9 | 完全已分配的工厂订单行（开量 ≤ 0）、组件已发完的工单行，不进快照、不进例外。它们不是需求 |
| 10 | 例外分两档。默认列表只显示 `ACTION`。`INFO` 在物料供需里能看到，列表里可筛 |
| 11 | `hasBom` 保留，供结果列表和仅制程标记使用。原因以例外为准 |
| 12 | 数量桥只在产生了 `MrpResult` 时写入。净需求为零的物料没有数量桥，用元素和 `COVERED_BY_SUPPLY` 解释 |

---

## 4. 数据

四张表，都带 `tenant_id`（`@TenantId`）、`mrp_run_id`、`factory_id`、`material_id`。不在 DTO 里暴露 `tenantId`。

Liquibase：`lychee-erp/src/main/resources/db/changelog/v2/2026/1129-01-mrp-explainability.sql`。同步 `system_design/database/sql/schema_tables/PP/` 下四张表的当前结构，以及 `PP_schema_design.md`。

### 4.1 `mrp_material_plans`

一个 Run、一个工厂、一个物料一行。只要该物料进入了 `processMaterial`，或在种子阶段被明确排除，就写。

| 列 | 说明 |
|---|---|
| `on_hand_quantity` | 运算当时 `getTotalAvailableQuantity` 的值。排除类物料没有这一步时为空 |
| `safety_stock_quantity` | 当时生效参数上的值 |
| `manufactured` | 当时 `isManufactured`。建议类型由此决定，与 BOM 无关 |
| `low_level_code` | 运算使用的低阶码 |
| `parameter_id` | 命中的 `mrp_parameters.id`。硬编码默认时为空 |
| `parameter_level` | `FACTORY_MATERIAL` / `MATERIAL` / `FACTORY` / `GLOBAL` / `HARDCODED` |
| `lot_sizing_procedure` | `LFL` / `FOQ` / `POQ` |
| `min_lot_size` / `max_lot_size` / `rounding_value` / `fixed_lot_size` | 当时的值。最大批量为 0 表示不封顶 |
| `period_days` / `lead_time_days` | 当时的值 |

`getEffectiveParameter` 改为返回「层级 + 来源 id + 参数值」。第 2–5 层在克隆前记下源行 id。计算仍用同一套数值，批量结果不得因这次改动变化。

### 4.2 `mrp_plan_elements`

时间轴上的一行。

| 列 | 说明 |
|---|---|
| `element_type` | `ON_HAND` / `DEMAND` / `SCHEDULED_RECEIPT` / `PLANNED_RECEIPT` |
| `element_date` | 期初可用用 Run 的 `runDate`；需求用需求日；预计入库用入库日；计划收货用建议日（`requiredDate`） |
| `quantity` | 正数。方向由 `element_type` 决定：需求是扣减，其余是增加 |
| `projected_available` | 按下面的顺序应用到本行之后的预计可用量 |
| `participates` | 参与净算为 true。被排除的需求或供给为 false，不计入预计可用量 |
| `source_type` / `source_id` / `source_order_no` | 来源单据。期初可用三者为空。类型沿用 `PeggingOrderType`；没有单据来源时 `source_type` 为空 |
| `mrp_result_id` | 仅 `PLANNED_RECEIPT` |
| `gross_quantity` | 供给：订单未清数量。需求：种子上的数量。与 `quantity` 不同时表示被结余规则改过 |
| `excluded_quantity` | 未计入的数量。供给结余场景是已追溯到工厂订单的部分 |
| `parent_mrp_result_id` | 展开出来的组件需求，指向父件建议 |
| `bom_id` / `usage_quantity` / `scrap_rate` / `parent_quantity` | 组件需求的展开事实。`quantity` 已是损耗之后的值 |
| `sort_no` | 同一物料内的显示顺序 |

同一天的顺序与净算一致，预计可用量按这个顺序滚动：

1. `ON_HAND`
2. 日期从早到晚
3. 同一天：`SCHEDULED_RECEIPT`，然后 `DEMAND`，然后 `PLANNED_RECEIPT`
4. 同类型再按 `source_id`

`participates=false` 的行插在同一天同类型的末尾，不改变预计可用量。计划收货写入之后，预计可用量回到安全库存之上，计划员能看见「缺口发生在建议之前」。

预计入库必须保留来源身份。`buildReceiptIndex` 可以继续为净算按日加总，快照使用加总之前的明细。

### 4.3 `mrp_lot_steps`

一张 `MrpResult` 一组，`step_no` 从 1 递增。第一步一定是净需求。后面的步骤只在数量发生变化时写入。

| `step_code` | 何时写 | 数量含义 |
|---|---|---|
| `NET` | 总是 | 该张建议覆盖的净需求（含安全库存下限；期间批量则是窗口净需求） |
| `PERIOD_WINDOW` | `POQ` 且窗口净需求 ≠ 当天净需求 | 输入是当天净需求，输出是窗口净需求 |
| `FIXED_LOT` | `FOQ` 且固定批量的整数倍 ≠ 净需求 | 输出 = 固定批量 × 向上取整的倍数 |
| `ROUNDING` | 取整倍数向上后变了 | 输出是取整后的数量 |
| `MIN_LOT` | 被抬到最小批量 | 输出是最小批量 |
| `MAX_LOT` | 被最大批量封顶 | 输出是本张的批量。剩余缺口由下一张建议继续 |

步骤顺序与代码一致：窗口或固定批量，然后取整，然后最小，然后最大。参数值不在步骤上重复，读物料快照。

提前期不进数量桥。`PLANNED_RECEIPT` 元素带 `element_date`（建议日）。`MrpResult.plannedStartDate` 仍是建议日减 `ceil(lead_time_days)`。物料快照上有当时的提前期。

### 4.4 `mrp_exceptions`

| 列 | 说明 |
|---|---|
| `severity` | `ACTION` / `INFO` |
| `code` | 下表 |
| `mrp_result_id` / `mrp_plan_element_id` | 能挂上就挂，否则为空 |
| `lookup_date` | BOM 查询日，即计划开工日。非 BOM 类为空 |
| `bom_id` / `bom_version` / `bom_status` / `valid_from` / `valid_to` | 没被采用的候选。没有候选时只有 `lookup_date` |
| `source_type` / `source_id` / `source_order_no` | 被排除的需求或供给 |
| `quantity` / `related_quantity` | 码自己的两个数，见下表。没有第二数时 `related_quantity` 为空 |

同一 Run、同一物料、同一码、同一来源只写一行。

BOM 候选在内存里决定，禁止按每张建议再查一次库。自制件在处理该物料前装入它的全部 BOM 版本。对每个计划开工日 D：

1. 存在 `APPROVED` 且 `validFrom ≤ D` 且（`validTo` 为空或 `≥ D`）：采用版本号最大的一笔。`hasBom=true`。不写 BOM 例外。
2. 否则若存在 `APPROVED` 但有效期盖不住 D：`BOM_NOT_EFFECTIVE`。候选取版本号最大的那笔已审核 BOM。
3. 否则若存在 `DRAFT` 或 `OBSOLETE`：`BOM_NOT_APPROVED`。候选优先 `DRAFT`、版本号最大；没有草稿再用废弃。
4. 否则：`NO_BOM`。
5. 采用了 BOM 但启用子件为空：`BOM_NO_ACTIVE_ITEMS`，`hasBom` 仍为 true（BOM 存在），不展开。

第 2–5 种同时写 `NO_DEPENDENT_DEMAND` 到这张建议上。已确认计划订单展开失败时没有 `MrpResult`，`NO_DEPENDENT_DEMAND` 的来源记为该计划订单。

| 码 | 档 | 何时写 | `quantity` / `related_quantity` |
|---|---|---|---|
| `NO_BOM` | ACTION | 该物料没有任何 BOM | 查询日在 `lookup_date` |
| `BOM_NOT_APPROVED` | ACTION | 有 BOM，当时不是在有效期内的已审核版本；状态见 `bom_status` | |
| `BOM_NOT_EFFECTIVE` | ACTION | 已审核，但有效期盖不住计划开工日 | |
| `BOM_NO_ACTIVE_ITEMS` | ACTION | 采用了 BOM，启用子件为空 | |
| `NO_DEPENDENT_DEMAND` | ACTION | 因上面四种，或已确认计划订单同样没有可展开 BOM，子件需求没有生成 | |
| `BEYOND_HORIZON` | ACTION | 需求日晚于 `runDate + planningHorizonDays`。`planningHorizonDays` 为空时不会出现 | 需求数量 / 截止日不放数量，截止日用 Run 上的期间推算 |
| `RECEIPT_NO_DATE` | ACTION | 预计入库被跳过，因为没有入库日或完工日 | 未清数量 |
| `RECEIPT_COVERED_BY_FACTORY_ORDER` | ACTION | 工单或委外的结余为 0，整笔没进供给 | 未清数量 / 已追溯数量 |
| `PLANNED_START_IN_PAST` | ACTION | 计划开工日早于 `runDate` | |
| `COVERED_BY_SUPPLY` | INFO | 有参与净算的需求，且一张建议都没产生 | 毛需求 / 期初可用 |
| `SAFETY_STOCK` | INFO | 产生了建议，且若安全库存为 0 则当天不会缺料 | 安全库存 / 不含安全库存时的预计可用量 |
| `PERIOD_WINDOW` | INFO | 写了 `PERIOD_WINDOW` 步骤 | 当天净需求 / 窗口净需求 |
| `FIXED_LOT` | INFO | 写了 `FIXED_LOT` 步骤 | 净需求 / 建议批量 |
| `ROUNDING` | INFO | 写了 `ROUNDING` 步骤 | 取整前 / 取整后 |
| `MIN_LOT` | INFO | 写了 `MIN_LOT` 步骤 | 抬高前 / 最小批量 |
| `MAX_LOT` | INFO | 写了 `MAX_LOT` 步骤 | 封顶前 / 最大批量 |
| `LEAD_TIME_ZERO` | INFO | 产生了建议，且当时提前期为 0 | |

`RECEIPT_COVERED_BY_FACTORY_ORDER` 只在结余为 0 时写。结余大于 0 时仍进元素：`gross_quantity` 是未清，`quantity` 是计入供给的结余，`excluded_quantity` 是已追溯部分，不写例外。

硬编码默认参数不单独成例外。物料快照的 `parameter_level=HARDCODED` 就是说明。

---

## 5. 界面

都在现有 MRP Run 详情里，权限 `/pp/mrp-runs:read`。

**例外。** Run 详情增加例外列表。默认 `severity=ACTION`，可改成全部或只看 `INFO`，可按码、物料筛选。`NO_BOM`、`BOM_NOT_APPROVED`、`BOM_NOT_EFFECTIVE` 显示查询日、候选版本和当时状态。点物料打开该物料的供需。

**结果行。** 现有「仅制程」标记旁显示该建议的 BOM 例外码文案。不回查 BOM 主数据。

**供需。** 从结果行、例外行打开，范围是该 Run 的该工厂、该物料。

- 抬头：自制/采购、低阶码、参数层级、批量程序、最小/最大/取整/固定批量/期间/提前期/安全库存、期初可用。`parameter_id` 有值时可以链到参数页，链的是运算当时那一行；页面当前值可能已经不同。
- 表：日期、元素、来源单号、数量、预计可用量。`participates=false` 的行标为未参与。组件需求行展示父件数量、用量、损耗率。
- 若该物料有建议：在对应计划收货下展开数量桥（净需求 → … → 建议量）。

不提供「按当前数据重放」按钮。

---

## 6. 接口

沿用 `/api/v1/pp/mrp-runs`，`@PreAuthorize("hasAuthority('/pp/mrp-runs:read')")`。

| 方法 | 路径 | 行为 |
|---|---|---|
| POST | `/{id}/exceptions/page` | 该 Run 的例外分页。筛选：`severity`、`code`、物料 |
| POST | `/{id}/materials/{materialId}/plan` | 一个工厂下该物料的快照、元素、数量桥。工厂取结果或快照上的 `factoryId`；Run 是全厂运算时请求带 `factoryId` |

响应字段与上表对应，手写 DTO，同步 `lychee-frontend/src/services/pp/mrp-run/model.ts` 与 `api.ts`，端点写入 `endpoints.ts`。枚举 `MrpExceptionCode`、`MrpExceptionSeverity`、`MrpParameterLevel`、`MrpElementType`、`MrpLotStepCode` 注册到 `EnumController.EXPORT_ENUMS`，三语 `enums*.properties` 的 key 顺序与英文文件一致。

---

## 7. 写入位置

| 事实 | 在哪里记下 |
|---|---|
| 参数层级与数值 | `getEffectiveParameter` 的返回值；`processMaterial` 开头写物料快照 |
| 期初可用、安全库存、自制标记 | `processMaterial` 已取到的 `onHand`、`mrpParam`、`manufactured` |
| 需求元素 | 传给 `MrpTimePhasedPlanner` 的 `PendingDemand`，含展开产生的子件 |
| 预计入库元素与结余 | `collectScheduledReceipts` 返回明细，而不是只返回按日合计。日期为空、结余为 0 的同时收集为排除项 |
| 超出期间 | `isBeyondHorizon` 处写元素（`participates=false`）和 `BEYOND_HORIZON` |
| 计划收货、预计可用量、数量桥 | `MrpTimePhasedPlanner` 在现有 `PlannedSupply` 之外返回逐步数量和每个事件日的预计可用量。空的 `supplies` 仍返回这条轨迹，供 `COVERED_BY_SUPPLY` |
| BOM 判定 | 替换只返回 `Optional<BillOfMaterial>` 的 `approvedBom`。展开用的 BOM 与现在相同 |
| 已确认计划订单未展开 | `seedFirmedPlannedOrderComponentDemands` 在 `bom` 为空时写例外，不再静默 `continue` 而不留痕迹 |

`MrpTimePhasedPlanner` 的净算结果必须与改动前一致。数量桥是额外返回值，不参与再算。

---

## 8. 验收

1. 自制件在计划开工日没有已审核且有效的 BOM，有一张草稿 BOM。运算结果为仅制程。随后把该 BOM 审核通过。例外仍是 `BOM_NOT_APPROVED`，并带运算时的状态和查询日。子件没有需求，父件建议上有 `NO_DEPENDENT_DEMAND`。
2. 已审核 BOM 的 `validFrom` 晚于计划开工日、早于运算日。例外是 `BOM_NOT_EFFECTIVE`，不是「没有 BOM」。
3. 工厂订单开量被期初可用和一张采购订单盖住。该物料没有 `MrpResult`。供需里能看到期初可用、工厂订单需求、该采购订单的单号和数量，以及 `COVERED_BY_SUPPLY`。运算后把库存改掉，再打开这一 Run，数量不变。
4. 工单未清 100，其中 80 已追溯工厂订单。元素计供给 20，`excluded_quantity=80`。结余为 0 时没有供给元素，有 `RECEIPT_COVERED_BY_FACTORY_ORDER`。
5. 净需求 73，取整倍数 10，最小批量 100。建议量 100。数量桥为 73 → 80 → 100。随后把最小批量改成 50，这一 Run 的桥仍是 100，参数层级仍指向运算时的那一行。
6. 最大批量 200，净需求 500。三张建议，每张都有 `MAX_LOT` 步骤。
7. 期间批量把后续需求并进缺料日。缺料日一张建议，数量桥有 `PERIOD_WINDOW`。后续日期不再为已并入的数量另开建议。
8. 没有参数行。快照 `parameter_level=HARDCODED`，提前期 0，产生建议时有 `LEAD_TIME_ZERO`。
9. 需求日晚于计划期间。没有建议，有 `BEYOND_HORIZON`，该需求 `participates=false`。
10. 删除 Run 后，四张表中该 Run 的行一并删除。另一工厂的 Run 不受影响。
11. 现有回归仍成立：有缺口时建议量、pegging、展开数量、转单和再生清理与改动前一致。解释表的存在不改变建议数量。
