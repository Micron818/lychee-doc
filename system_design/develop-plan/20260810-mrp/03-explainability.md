# MRP 运算可解释性

> 编写日期：2026-11-29  
> 状态：设计，未实现。同日再修订：预计可用量按行滚动、计划订单未展开的父件快照、供给排除顺序，以及结果被删后的物料入口。11-30 再修订：组件需求记下父件物料，供需显示父件料号。12-11 再修订：例外列表档位留空、不按档位过滤；供需不内嵌例外，也不从供需跳到例外页签。同日再修订：不参与的预计入库 `quantity` 为空，未清只在 `gross_quantity`。  
> 对应 [02-evolution-plan.md](./02-evolution-plan.md) Phase 6 里的「例外视图」和「结果层供需投影」。本次与上次建议的差异比对、模拟 Run 仍留在演进计划，不在本文。

计划员打开的是**这一次运算冻住的供需和判定**，不是运算之后又会变的库存、BOM 和 MRP 参数。

规范 ERP 的对照：SAP 用 MRP 清单（MD05）保存上次运算看到的元素和例外消息，库存/需求清单（MD04）才是当前数据。Dynamics 365 的净需求（ReqTrans）同样留下上次主计划的每一行数量和批量调整。本文取这个结构，不改现有净算规则。

---

## 1. 现在为什么对不上

引擎只在有缺口时写 `MrpResult`，并在有建议时写 `OrderPegging`。判定过程留在内存里。

| 计划员看到的 | 运算当时实际发生的 | 代码 |
|---|---|---|
| 建议是生产，且「仅制程」；过后打开 BOM 已是审核状态 | 按**计划开工日**只认 `APPROVED` 且落在 `validFrom`/`validTo` 内的 BOM。查不到则 `hasBom=false`，不展开子件。结果上没有查询日、候选 BOM、当时状态 | `MrpCalculationEngine.approvedBom`、`processMaterial` 里 `bomOpt.isEmpty()` 则跳过展开 |
| 物料没有任何需生产、需采购 | 净需求被可用库存和预计入库盖住时直接返回，物料不落结果。预计入库按日期加总，来源单号丢掉 | `processMaterial` 中 `supplies.isEmpty()`；`buildReceiptIndex` |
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
| 时间轴上的供需元素：可用库存、需求、预计入库、计划收货，以及该行之后的预计可用量 | 实时库存/需求清单（对照 SAP MD04）。本文只做运算快照 |
| 例外码：数据问题（BOM、未展开、期间、无日期的供给）和数量规则（批量、安全库存、提前期为 0） | 行动消息：把现有采购订单/工单提前、推迟或取消。那要改净算，单独立项 |
| 每张建议的数量桥：净需求怎样变成 `requiredQuantity` | Run 之间的建议差异比对 |
| 参数命中层级和当时用到的参数值 | 模拟 Run（`runMode=SIMULATION` 仍按演进计划后置） |
| BOM 判定快照、展开损耗、供给结余 | 新的追溯表。需求与建议的挂钩仍用 `OrderPegging` |
| 挂在现有 MRP Run 详情上，权限沿用 `/pp/mrp-runs:read` | 新菜单。不自动转单，不改 LLC、批量、转单，也不改「未固化 `MrpResult` 在下次再生运算时被物理删除」 |

低阶码不合法仍抛 `IllegalStateException`，运算失败。这种不降级成例外行。

---

## 3. 已锁定的决定

| # | 决定 |
|---|---|
| 1 | 解释数据属于 `MrpRun`。计划员查看某次 Run 时，只读该 Run 的快照 |
| 2 | 快照在同一次运算事务里写入。运算失败回滚，不留半套解释 |
| 3 | 解释的生命周期等于 `MrpRun`。下次再生运算删除上一轮未固化 `MrpResult` 时不删解释。不以「该 Run 已经没有 `MrpResult`」清理解释：需求被库存盖住或全部超出期间时，Run 从一开始就没有结果，解释本身就是结论。只在删除 Run 时级联删除四张表 |
| 4 | 全厂 Run（`factoryId` 为空）的快照仍按每个元素上的工厂分开存，`factory_id` 非空。删除按整笔 Run，不按工厂拆 |
| 5 | 净算公式不变。快照记录计算已经使用的输入和中间量 |
| 6 | 例外不写死中文句子。存枚举码和结构化事实，文案走 `enum.MrpExceptionCode.*`，三语 |
| 7 | BOM 是否展开仍只认计划开工日的已审核且有效的 BOM。快照额外记下没被采用的候选，供事后阅读 |
| 8 | 安全库存继续是预计可用量的下限，不做成独立需求行。物料快照上保存当时的安全库存数量 |
| 9 | 完全已分配的工厂订单行（开量 ≤ 0）、组件已发完的工单行，不进快照、不进例外。它们不是需求 |
| 10 | 例外分两档 `ACTION` / `INFO`。例外列表默认不按档位过滤，档位留空就是不过滤，可改成只看 `ACTION` 或只看 `INFO`。供需不内嵌例外表，也不跳到例外页签 |
| 11 | `hasBom` 保留，供结果列表和仅制程标记使用。原因以例外为准 |
| 12 | 数量桥只在产生了 `MrpResult` 时写入。净需求为零的物料没有数量桥，用元素和 `COVERED_BY_SUPPLY` 解释 |
| 13 | 解释表不建指向 `mrp_results` 或彼此之间的外键。`mrp_result_id`、`parent_mrp_result_id` 是逻辑 id，没有 `mrp_plan_element_id`。再生清理把结果物理删掉后，这些 id 可以悬空；元素和数量桥自带日期与数量，展示时不回读 `MrpResult` |
| 14 | `mrp_run_id` 外键 `ON DELETE CASCADE`。`deleteMrpRunBulk` 先删结果再删 Run 的顺序不用改。`parameter_id` 外键 `ON DELETE SET NULL`，删除参数配置不被解释行挡住 |
| 15 | 参数层级复用已有 `MrpParameterLevel`（`LEVEL_1_FACTORY_MATERIAL` 至 `LEVEL_5_SYSTEM_DEFAULT`），不另起一套名字。该枚举已导出，三语已有 |
| 16 | 没有需求候选的供给不写快照。无日期或被工厂订单完全抵完的供给先按工厂 + 物料暂存，等低阶码循环结束、全部参与净算和种子期被排除的物料都确定之后，再决定落库。下层原料是展开后才进入净算的，不能用种子阶段的物料集合提前过滤。仍没有任何需求候选的物料不产生行，避免把全厂未清订单扫进每次运算 |

---

## 4. 数据

四张表都带 `tenant_id`（`@TenantId`）、`mrp_run_id`、`factory_id`、`material_id`。不在 DTO 里暴露 `tenantId`。`factory_id` 非空。

数量列 `numeric(18,6)`，非空且默认 0 的在下表标出。`lead_time_days` 为 `numeric(10,2)`，与 `mrp_parameters` 一致。日期是 `date`。枚举存枚举名。现有 MRP 表的枚举列是 `varchar(20)`，这次有两列装不下：`mrp_exceptions.code` 用 `varchar(50)`（`RECEIPT_COVERED_BY_FACTORY_ORDER` 有 32 个字符），`parameter_level` 用 `varchar(40)`（`LEVEL_1_FACTORY_MATERIAL` 有 24 个字符）。实体 `@Column(length = …)` 与列宽一致。

Liquibase：`lychee-erp/src/main/resources/db/changelog/v2/2026/1129-001-mrp-explainability.sql`。同步 `system_design/database/sql/schema_tables/PP/` 下四张表的当前结构，以及 `PP_schema_design.md`。同一次改动把 `mrp_results.has_bom` 的列注释改成「计划开工日是否有已审核且有效的 BOM」。

四张实体都继承 `AuditableEntity`，保留 `created_at`、`updated_at`、`created_by`、`updated_by`。都挂 `@DataScopeResource(path = "/pp/mrp-runs", dimension = FACTORY, field = "factoryId")`，并按 `MrpResult` 配齐 `@FilterDef` 与 `@Filter`：`factory_id in (:ids)`。全厂 Run 的行已经拆到具体工厂，不用 `nullVisible`。

外键：`mrp_run_id` → `mrp_runs`，`ON DELETE CASCADE`。`mrp_material_plans.parameter_id` → `mrp_parameters`，可空，`ON DELETE SET NULL`。`tenant_id`、`factory_id`、`material_id` 按 `mrp_results` 的惯例建外键，`ON DELETE NO ACTION`。`mrp_plan_elements.parent_material_id` 同样指向 `materials`，可空，`ON DELETE NO ACTION`。不建指向 `mrp_results`、`mrp_plan_elements` 的外键。`bom_id` 也不建外键，草稿 BOM 日后删除不被解释行挡住。新枚举放在 `lychee-erp-common`，`EnumController` 在 `lychee-erp-adm`，不能放进 `lychee-erp-pp`。

索引：

| 表 | 索引 |
|---|---|
| `mrp_material_plans` | 唯一 `(mrp_run_id, factory_id, material_id)` |
| `mrp_plan_elements` | `(mrp_run_id, factory_id, material_id, sort_no)` |
| `mrp_lot_steps` | `(mrp_run_id, mrp_result_id, step_no)` |
| `mrp_exceptions` | `(mrp_run_id, severity)`、`(mrp_run_id, factory_id, material_id)` |

例外不建唯一约束。PostgreSQL 的 `UNIQUE` 不把多个 `NULL` 视为重复，挡不住「同一建议写了两行」。归并放在写入时。

### 4.1 `mrp_material_plans`

一个 Run、一个工厂、一个物料一行。进入 `processMaterial` 的物料要写。种子阶段被排除、因而没进入净算的物料也要写。没有任何需求候选、只有供给被排除的物料不写（决定 16）。

只被排除、没有进入 `processMaterial` 的物料：仍调用 `getEffectiveParameter`，参数列、`manufactured`、`low_level_code` 照填。`on_hand_quantity` 留空。同一物料后来又进入 `processMaterial` 时，补上进入净算的可用库存，不另插一行。待出货占用的扣减口径见 [04-pending-shipment-on-hand.md](./04-pending-shipment-on-hand.md)。

| 列 | 空 | 说明 |
|---|---|---|
| `on_hand_quantity` | 可空 | 进入净算的可用库存。未进净算则为空。待出货占用从这里扣掉，口径见 [04-pending-shipment-on-hand.md](./04-pending-shipment-on-hand.md) |
| `safety_stock_quantity` | 非空 | 当时生效参数 |
| `manufactured` | 非空 | 当时 `isManufactured`。建议类型由此决定，与 BOM 无关 |
| `low_level_code` | 非空 | 运算使用的低阶码 |
| `parameter_id` | 可空 | 命中的 `mrp_parameters.id`。`LEVEL_5_SYSTEM_DEFAULT` 时为空；参数行日后被删则被置空 |
| `parameter_level` | 非空 | 已有枚举 `MrpParameterLevel` |
| `lot_sizing_procedure` | 非空 | `LFL` / `FOQ` / `POQ` |
| `min_lot_size` / `max_lot_size` / `rounding_value` / `fixed_lot_size` | 非空 | 当时的值。最大批量为 0 表示不封顶 |
| `period_days` | 非空 | 整数。无期间为 0 |
| `lead_time_days` | 非空 | `numeric(10,2)` |

`getEffectiveParameter` 改为返回不可变值对象「层级 + 来源 id + 参数值」，缓存里换这个对象，不再缓存 `MrpParameter` 实体。现有方法上的 `@Cacheable` 必须跟着换值类型，不能把带懒加载的实体放进新形状。第 2–5 层在克隆前记下源行 id。克隆仍会改写工厂和物料，层级不能从事后对象反推。计算仍用同一套数值。

只被排除、没有进入净算的物料，日期正常的预计入库也写入元素：`participates=false`，`quantity` 为空，未清在 `gross_quantity`，`projected_available` 为空，不写例外。否则界面上只看得到无日期的那张单，看不到同一物料上日期正常的在途。无日期、结余为 0 的仍按决定 16，等低阶码循环结束后再筛选。

### 4.2 `mrp_plan_elements`

时间轴上的一行。

| 列 | 空 | 说明 |
|---|---|---|
| `element_type` | 非空 | `ON_HAND` / `DEMAND` / `SCHEDULED_RECEIPT` / `PLANNED_RECEIPT` |
| `element_date` | 可空 | 可用库存用 `runDate`。需求用需求日，预计入库用入库日，计划收货用建议日。没有日期的排除行为空 |
| `quantity` | 可空 | 进入净算的数量，正数。参与的供给等于计入数量。需求仍写被跳过或参与的数量。不参与的预计入库为空，未清只在 `gross_quantity`，不加进预计可用量 |
| `projected_available` | 可空 | 按 `sort_no` 把本行数量计入之后的预计可用量，不是「该日结束时一个数」。同日拆出的多张计划收货要能看出逐行变化。`participates=false` 时为空，也不参与后面各行的滚动 |
| `participates` | 非空 | 参与净算为 true |
| `source_type` / `source_id` / `source_order_no` | 可空 | 来源。可用库存三者为空。类型沿用 `PeggingOrderType`。`source_id` 的含义与今天供给收集相同：采购申请、采购订单、委外是明细 id，计划订单和生产工单是单头 id。`source_order_no` 一律是单头号码 |
| `mrp_result_id` | 可空 | 仅 `PLANNED_RECEIPT`。逻辑 id |
| `gross_quantity` | 可空 | 供给的未清数量。参与净算且与 `quantity` 相同时可只填 `quantity` |
| `excluded_quantity` | 可空 | 未计入的数量 |
| `parent_mrp_result_id` | 可空 | 由建议展开的组件需求指向父件建议。已确认计划订单展开的组件没有父件建议，此列为空，来源记在 `source_*` |
| `parent_material_id` | 可空 | 组件需求的父件物料。有 `parent_quantity` 时填写。建议展开的子件是正在展开的那个物料；已确认计划订单展开的子件是计划订单的产品。工单组件等不是这次展开的需求留空。展示时代号和名称按这个 id 读物料主数据，不回读 `MrpResult`。父件建议被再生运算删掉之后，父件料号仍在 |
| `bom_id` / `usage_quantity` / `scrap_rate` / `parent_quantity` | 可空 | 组件需求的展开事实。`quantity` 已是损耗之后的值 |
| `sort_no` | 非空 | 同一物料内的显示顺序，从 0 起 |

`sort_no` 的顺序：

1. `ON_HAND` 永远第一，即使其他行的日期早于 `runDate`
2. 其余行按 `element_date` 从早到晚；日期为空的排除行放在该物料最后
3. 同一天：`SCHEDULED_RECEIPT`，然后 `DEMAND`，然后 `PLANNED_RECEIPT`
4. 同类型再按 `source_type`、`source_id`、收集顺序。同一天既有工厂订单又有工单组件时，不拿不同表的 id 直接比。同一工单两行相同物料的 `source_id` 相同，靠收集顺序稳住。`PLANNED_RECEIPT` 没有 `source_id`，按生成顺序排，保存后就是 `mrp_result_id` 升序
5. `participates=false` 且有日期的行，排在同一天同类型的末尾，不改变预计可用量

前端按 `sort_no` 展示，不再按 `element_date` 排。逾期需求的日期可以早于可用库存那一行。

参与净算的供给满足 `gross_quantity - excluded_quantity = quantity`。结余按现有 `surplusOpenQuantity`：先算 `stillCovered = max(0, 工厂订单已追溯量 - 已完工量)`，计入量 = `max(0, 未清 - stillCovered)`。`excluded_quantity = 未清 - 计入量`，不是原始追溯量。已完工把追溯量抵掉之后，计入量可以回到未清。

不参与的预计入库不套这个等式。`quantity` 为空，未清在 `gross_quantity`，预计可用量为空。不参与的需求仍把数量写在 `quantity` 上。

预计入库在进净算前仍可按日加总。快照使用加总前的明细。

### 4.3 `mrp_lot_steps`

一张建议一组。`mrp_result_id` 非空，是逻辑 id，不建外键。`step_no` 从 1 递增。每行都有 `input_quantity` 和 `output_quantity`（都是 `numeric(18,6)`，非空），以及 `required_date`（建议日，非空），这样结果行被再生清理删掉之后桥还在。

`NET` 一定写，而且只表示**期间窗口之前、批量规则之前**的当天净需求：`input_quantity = output_quantity = 当天净需求`。后面的步骤只在输出与上一步输出不同时写入，上一步输出就是这一步的输入。

| `step_code` | 何时写 | 输入 → 输出 |
|---|---|---|
| `NET` | 总是 | 当天净需求 → 当天净需求。含安全库存下限，不含期间合并 |
| `PERIOD_WINDOW` | `POQ` 且窗口净需求 ≠ 当天净需求 | 当天净需求 → 窗口净需求 |
| `FIXED_LOT` | `FOQ` 且固定批量的整数倍 ≠ 上一步输出 | 上一步输出 → 固定批量 × 向上取整的倍数 |
| `ROUNDING` | 取整后变了 | 取整前 → 取整后 |
| `MIN_LOT` | 被抬到最小批量 | 抬高前 → 最小批量 |
| `MAX_LOT` | 被最大批量封顶 | 封顶前 → 本张批量。剩余缺口由下一张建议的 `NET` 继续 |

顺序与代码一致：窗口或固定批量，然后取整，然后最小，然后最大。最大批量没有把数量改小的那一张不写 `MAX_LOT`。是否变化用 `BigDecimal.compareTo != 0`，不用 `equals`，避免 `10` 和 `10.000000` 被当成两步。参数值不在步骤上重复，读物料快照。

提前期不进数量桥。`PLANNED_RECEIPT` 的 `element_date` 是建议日。`MrpResult.plannedStartDate` 仍是建议日减 `ceil(lead_time_days)`。

### 4.4 `mrp_exceptions`

| 列 | 空 | 说明 |
|---|---|---|
| `severity` | 非空 | `ACTION` / `INFO` |
| `code` | 非空 | 下表 |
| `mrp_result_id` | 可空 | 逻辑 id。例外不挂元素行，前端用来源单号和物料打开供需 |
| `lookup_date` | 可空 | BOM 查询日，即计划开工日 |
| `bom_id` / `bom_version` / `bom_status` / `valid_from` / `valid_to` | 可空 | 判定时看到的 BOM。没被采用时是候选；`BOM_NO_ACTIVE_ITEMS` 填的是已采用、但没有启用子件的那一张 |
| `source_type` / `source_id` / `source_order_no` | 可空 | 被排除的需求或供给 |
| `quantity` / `related_quantity` | 可空 | 见下表。`related_quantity` 没有第二数时为空 |

写入时按下面的键归并。键里带空的来源或空的建议 id 也要归并，不能依赖数据库唯一约束。`BEYOND_HORIZON`、`DEMAND_NO_DATE`、`RECEIPT_NO_DATE`、`RECEIPT_COVERED_BY_FACTORY_ORDER` 撞键时，把 `quantity` 和已有值的 `related_quantity` 加到已有行，不丢第二笔数量。其余码撞键则不插第二行。元素仍然各写各的：工单组件的 `source_id` 是单头，同一工单两行相同物料会合成一条例外，数量是两行之和。

| 码 | 归并键（都含 run、工厂、物料、码） |
|---|---|
| `NO_BOM`、`BOM_NOT_APPROVED`、`BOM_NOT_EFFECTIVE`、`BOM_NO_ACTIVE_ITEMS`、`NO_DEPENDENT_DEMAND`、`PLANNED_START_IN_PAST`、`LEAD_TIME_ZERO`、`SAFETY_STOCK` 和五个批量码（`PERIOD_WINDOW`、`FIXED_LOT`、`ROUNDING`、`MIN_LOT`、`MAX_LOT`） | 再加 `mrp_result_id`。没有建议时（已确认计划订单未展开）改用 `source_type + source_id + lookup_date` |
| `BEYOND_HORIZON`、`DEMAND_NO_DATE`、`RECEIPT_NO_DATE`、`RECEIPT_COVERED_BY_FACTORY_ORDER` | 再加 `source_type + source_id` |
| `COVERED_BY_SUPPLY` | 到工厂 + 物料为止，一行 |

同一物料可以有多张建议、多个开工日。开工日 A 有已审核 BOM、开工日 B 有效期不符，是两行例外，各自挂自己的 `mrp_result_id`。厂 A 和厂 B 不并成一行。

BOM 候选在内存里决定，禁止按每张建议再查一次库。自制件在处理该物料前装入它的全部 BOM 版本。对每个计划开工日 D：

1. 存在 `APPROVED` 且 `validFrom ≤ D` 且（`validTo` 为空或 `≥ D`）：采用版本号最大的一笔。`hasBom=true`。不写 BOM 例外。
2. 否则若存在 `APPROVED` 但有效期盖不住 D：`BOM_NOT_EFFECTIVE`。候选取版本号最大的那笔已审核 BOM。
3. 否则若存在 `DRAFT` 或 `OBSOLETE`：`BOM_NOT_APPROVED`。候选优先 `DRAFT`、版本号最大；没有草稿再用废弃。
4. 否则：`NO_BOM`。
5. 采用了 BOM 但启用子件为空：`BOM_NO_ACTIVE_ITEMS`，`hasBom` 仍为 true，不展开。

版本号最大与 `findActiveBomsByDate` 相同：`version` 按字符串降序，取第一笔，不把版本号转成数字。

第 2–5 种同时写 `NO_DEPENDENT_DEMAND`。建议上的例外挂这张 `MrpResult`。已确认计划订单没有 `MrpResult`：例外的 `material_id` 是父件，来源是该计划订单；父件还没有物料快照时补一行（可用库存留空）。这里同样覆盖「BOM 存在但启用子件为空」，不是只在 BOM 完全缺失时写。父件上不写 `DEMAND` 元素。

| 码 | 档 | 何时写 | `quantity` / `related_quantity` |
|---|---|---|---|
| `NO_BOM` | ACTION | 该物料没有任何 BOM | 查询日在 `lookup_date` |
| `BOM_NOT_APPROVED` | ACTION | 有 BOM，当时不是在有效期内的已审核版本；状态见 `bom_status` | |
| `BOM_NOT_EFFECTIVE` | ACTION | 已审核，但有效期盖不住计划开工日 | |
| `BOM_NO_ACTIVE_ITEMS` | ACTION | 采用了 BOM，启用子件为空。BOM 各列填这张已采用的 BOM，不是「没被采用的候选」 | |
| `NO_DEPENDENT_DEMAND` | ACTION | 因上面四种，或已确认计划订单同样没有可展开 BOM，子件需求没有生成 | |
| `BEYOND_HORIZON` | ACTION | 需求日晚于 `runDate + planningHorizonDays`。期间天数为空时不会出现。已确认计划订单超期时记在**父件物料**上，来源是该计划订单，不展开子件，也不在父件上写 `DEMAND` 元素。对父件来说这张计划订单是供给，被跳过的是子件展开 | 需求数量。计划订单超期时用订单数量 |
| `DEMAND_NO_DATE` | ACTION | 需求被跳过，因为没有需求日。包括工单组件（开工日、完工日都空）、工厂订单行没有交期 | 被跳过的数量 |
| `RECEIPT_NO_DATE` | ACTION | 预计入库被跳过，因为没有入库日或完工日。先看日期，再看结余：日期为空就记这一码，即使结余也是 0，不再另记抵完。只记低阶码循环结束后仍属于某条需求候选的物料 | 未清数量 |
| `RECEIPT_COVERED_BY_FACTORY_ORDER` | ACTION | 有日期，且工单或委外按上一节公式结余为 0 | 未清数量 / `excluded_quantity`（等于未清） |
| `PLANNED_START_IN_PAST` | ACTION | 计划开工日早于 `runDate` | |
| `COVERED_BY_SUPPLY` | INFO | 有参与净算的需求，且一张建议都没产生 | 本次参与净算的需求数量之和（多天相加） / 可用库存 |
| `SAFETY_STOCK` | INFO | 进入这张建议对应的那一轮 `while` 之前，预计可用量已经 `≥ 0`，缺料只因安全库存。不把安全库存改成 0 再重跑一遍。同一天被最大批量拆开的下一张，按它自己那一轮之前的预计可用量单独判断 | 安全库存 / 这一轮开始前的预计可用量 |
| `PERIOD_WINDOW` | INFO | 这张建议写了 `PERIOD_WINDOW` 步骤 | 当天净需求 / 窗口净需求 |
| `FIXED_LOT` | INFO | 写了 `FIXED_LOT` 步骤 | 上一步输出 / 本步输出 |
| `ROUNDING` | INFO | 写了 `ROUNDING` 步骤 | 取整前 / 取整后 |
| `MIN_LOT` | INFO | 写了 `MIN_LOT` 步骤 | 抬高前 / 最小批量 |
| `MAX_LOT` | INFO | 写了 `MAX_LOT` 步骤 | 封顶前 / 最大批量 |
| `LEAD_TIME_ZERO` | INFO | 产生了建议，且当时提前期为 0 | |

`RECEIPT_COVERED_BY_FACTORY_ORDER` 只在结余为 0 时写。结余大于 0 时仍进元素，不写例外。

`LEVEL_5_SYSTEM_DEFAULT` 不单独成例外。物料快照上的层级就是说明。

---

## 5. 界面

都在现有 MRP Run 详情里，权限 `/pp/mrp-runs:read`。文案进 `src/locales/{en-US,zh-CN,vi-VN}/` 的页面语言包，三语一起加。例外码、参数层级和来源单据类型用枚举文案，不在页面语言包里再写一份。来源类型复用 `PeggingOrderType`：补进 `EXPORT_ENUMS`，并在三语 `enums*.properties` 补上现有文件里没有的 `OUTSOURCE_ORDER`，键的相对位置与英文文件一致。供需上的来源名称走这套枚举，不沿用追溯组件里手写的映射。

Run 不是 `COMPLETED` 时，例外、物料和供需显示空状态「运算未完成，没有供需快照」。失败会回滚本次写入，进行中的事务还没提交，两种情况都没有行，不用分两套文案。

**物料。** Run 详情增加物料列表，数据来自 `mrp_material_plans`。结果行和例外行仍然可以点进供需。结果被后续再生运算删掉、并且该物料没有任何例外时，只剩这个列表能打开快照。

**例外。** 档位默认留空，不按档位过滤；选了才只看 `ACTION` 或 `INFO`。可按码、物料、工厂筛选。`NO_BOM`、`BOM_NOT_APPROVED`、`BOM_NOT_EFFECTIVE`、`BOM_NO_ACTIVE_ITEMS` 显示查询日、候选或已采用的版本和当时状态。点物料打开该物料的供需。

**结果行。** `hasBom=false` 时，现有「仅制程」标记旁显示 `NO_BOM`、`BOM_NOT_APPROVED` 或 `BOM_NOT_EFFECTIVE`。`hasBom=true` 但子件都未启用时，有 BOM 标记旁显示 `BOM_NO_ACTIVE_ITEMS`。不显示 `NO_DEPENDENT_DEMAND`，那个码在例外列表里。不回查 BOM 主数据。结果行已被后续再生运算删掉时，这一列自然不存在。

**供需。** 从物料列表、结果行、例外行打开，范围是该 Run 的该工厂、该物料。

- 抬头：自制/采购、低阶码、参数层级、批量程序、最小/最大/取整/固定批量/期间/提前期/安全库存、可用库存。数值以快照为准。不给参数页加按 id 定位，参数列表今天也没有这条路由；参数行被删或本来就是系统默认时，`parameter_id` 为空，抬头只显示层级和当时的数。
- 表：严格按 `sortNo`。日期、元素、来源单号、原数量、扣除、净数量、预计可用量。参与净算的供给，净数量等于原数量减扣除。`participates=false` 的行标为「不参与」，净数量留空。组件需求行在父件数量左侧展示父件料号（代号和名称），并展示父件数量、用量、损耗率。没有父件数量时，父件料号为空。
- 计划收货下展开数量桥：每步显示输入和输出。

不提供「按当前数据重放」按钮。

---

## 6. 接口

沿用 `/api/v1/pp/mrp-runs`，`@PreAuthorize("hasAuthority('/pp/mrp-runs:read')")`。分页请求用 `ProPageRequest`。手写 DTO，同步 `lychee-frontend/src/services/pp/mrp-run/model.ts` 与 `api.ts`，端点写入 `endpoints.ts`。

新枚举 `MrpExceptionCode`、`MrpExceptionSeverity`、`MrpElementType`、`MrpLotStepCode` 放在 `lychee-erp-common`，注册到 `EnumController.EXPORT_ENUMS`。`MrpParameterLevel` 已经导出，不重复注册。`PeggingOrderType` 这次补注册，并补 `enum.PeggingOrderType.OUTSOURCE_ORDER` 的三语。三语 `enums*.properties` 的 key 顺序与英文文件一致。

**结果分页**沿用 `POST /{id}/results/page`。`MrpResultResponse` 增加可空的 `bomExceptionCode`。`getMrpResultPage` 按本页结果 id 批量装入，取该结果上 `NO_BOM`、`BOM_NOT_APPROVED`、`BOM_NOT_EFFECTIVE`、`BOM_NO_ACTIVE_ITEMS` 中的一行。没有则空。

**物料分页** `POST /{id}/materials/page`。与结果分页相同，先 `mrpRunRepository.existsById`，Run 不存在则 404，再 `putIfAbsent("mrpRunId", id)`。筛 `material.code`、`material.name`、`factoryId`。响应是物料快照加上物料代号、名称和工厂代号、名称，供列表点进供需。

**例外分页** `POST /{id}/exceptions/page`。同样先确认 Run 存在，否则 404，再 `putIfAbsent("mrpRunId", id)`。实体上用懒加载的 `material`、`factory` 关联，过滤与结果分页同一套 `DynamicSpecifications`：`severity`、`code` 等值，`material.code` 前缀，`material.name` 包含，`factoryId` 等值。

`MrpExceptionResponse`：`id`、`mrpRunId`、`factoryId`、`factoryCode`、`factoryName`、`materialId`、`materialCode`、`materialName`、`severity`、`code`、`mrpResultId`、`lookupDate`、`bomId`、`bomVersion`、`bomStatus`、`validFrom`、`validTo`、`sourceType`、`sourceId`、`sourceOrderNo`、`quantity`、`relatedQuantity`。

**供需** `POST /{id}/materials/{materialId}/plan`。请求体只有可空的 `factoryId`。Run 不存在返回 404。Run 不是 `COMPLETED`，或该工厂该物料没有快照，都返回 200，`plan` 为 null、`elements` 为空数组，由界面显示空状态。单厂 Run 省略 `factoryId` 或传 null 时用 Run 自己的工厂；传了且不一致则 `ValidationException`。全厂 Run 的 `factoryId` 必填，缺了同样拒绝。

响应：

- `plan`：第 4.1 节的快照，外加物料代号和名称、工厂代号和名称。没有快照时为 null
- `elements`：按 `sortNo` 排好的元素。`PLANNED_RECEIPT` 嵌 `lotSteps`：`stepNo`、`stepCode`、`inputQuantity`、`outputQuantity`。其他元素没有步骤。有父件物料时另给 `parentMaterialId`、`parentMaterialCode`、`parentMaterialName`，按本页出现的父件物料 id 批量装入，不逐行查库

数据权限靠实体上的工厂过滤器，接口不再手写工厂白名单。

---

## 7. 写入位置

| 事实 | 在哪里记下 |
|---|---|
| 参数层级与数值 | `getEffectiveParameter` 的返回值。进入净算的在 `processMaterial` 写；只被排除的在种子阶段写，可用库存留空 |
| 可用库存、安全库存、自制标记 | `processMaterial` 已取到的 `onHand`、`mrpParam`、`manufactured` |
| 需求元素 | 传给 `MrpTimePhasedPlanner` 的 `PendingDemand`。展开事实加在 `PendingDemand` 上：`parentMrpResultId`、`parentMaterialId`、`bomId`、`usageQuantity`、`scrapRate`、`parentQuantity`。建议展开的子件填父件建议 id，父件物料是正在展开的那个物料；已确认计划订单展开的子件父件建议 id 为空，父件物料是计划订单的产品，来源仍是计划订单。工单组件不填父件物料 |
| 预计入库元素与结余 | 收集给引擎的明细同时带未清数量、计入净算的数量和未计入数量，不能在返回前把未清改写成结余。日期为空的先记 `RECEIPT_NO_DATE`，不再看结余。有日期且结余为 0 的才记 `RECEIPT_COVERED_BY_FACTORY_ORDER`。这两类先按 `(factoryId, materialId)` 暂存，低阶码循环结束后再按决定 16 筛选。没进入净算、但已有物料快照的，日期正常的预计入库也落成不参与的元素。`buildReceiptIndex` 仍只加总有日期且计入量为正的行。`RemoteScheduledReceiptDTO` 增加单头号码 `sourceOrderNo`，`sourceId` 的含义不变。`lychee-erp-scm` 的 `RemoteMrpSupplyServiceImpl` 填上单号，并停止在采购订单、委外单上把「日期为空」直接丢掉。采购申请今天已经会把空日期传回来，同样先记 `RECEIPT_NO_DATE` |
| 无完工日的已确认计划订单、无完工日的生产工单 | 不放宽 `findFirmedForMrp` 的 `endDate IS NOT NULL`。放宽会让「有开工日、无完工日」的计划订单开始展开子件，净算就变了。无完工日的计划订单用单独查询只写 `RECEIPT_NO_DATE`，不展开。生产工单无完工日仍不进供给，改记 `RECEIPT_NO_DATE` |
| 工单组件没有开工日也没有完工日 | `DEMAND_NO_DATE`，不进 `demandMap` |
| 超出期间 | 工厂订单、工单组件等真实需求：写 `DEMAND` 元素（`participates=false`）和 `BEYOND_HORIZON`。已确认计划订单先判断期间、再展开：超期则只在父件写物料快照和 `BEYOND_HORIZON`，不写 `DEMAND` 元素，不展开。父件若另有需求，它作为供给仍按原规则出现在供需里 |
| 计划收货、预计可用量、数量桥 | `MrpTimePhasedPlanner` 在现有 `PlannedSupply` 之外返回逐步数量（含输入和输出），以及按 `sort_no` 应用到每一行之后的预计可用量，不是每个事件日一个期末数。`supplies` 为空仍返回轨迹，供 `COVERED_BY_SUPPLY`。安全库存例外看这一张建议的 `while` 开始前预计可用量是否已经 `≥ 0` |
| BOM 判定 | 替换只返回 `Optional<BillOfMaterial>` 的 `approvedBom`。展开用的 BOM 与现在相同 |
| 已确认计划订单未展开 | `seedFirmedPlannedOrderComponentDemands` 在没有可展开 BOM，或 BOM 没有启用子件时，都在父件写例外和物料快照（还没有快照才补）。不写父件需求元素，不展开 |
| 种子之后没有任何参与净算的需求 | 今天 `demandMap.isEmpty()` 会直接返回。改为：先把排除项和「未展开」落库，再返回。排除项也没有时，保持现在的直接返回 |

`MrpTimePhasedPlanner` 的净算结果必须与改动前一致。数量桥是额外返回值，不参与再算。供给收集把日期为空的单据留到排除项，不得因此多计入一笔供给。

---

## 8. 验收

1. 自制件在计划开工日没有已审核且有效的 BOM，有一张草稿 BOM。运算结果为仅制程。随后把该 BOM 审核通过。例外仍是 `BOM_NOT_APPROVED`，并带运算时的状态和查询日。子件没有需求，父件建议上有 `NO_DEPENDENT_DEMAND`。
2. 已审核 BOM 的 `validFrom` 晚于计划开工日、早于运算日。例外是 `BOM_NOT_EFFECTIVE`，不是「没有 BOM」。
3. 工厂订单开量被可用库存和一张采购订单盖住。该物料没有 `MrpResult`。供需里能看到可用库存、工厂订单需求、该采购订单的单号和数量，以及 `COVERED_BY_SUPPLY`。运算后把库存改掉，再打开这一 Run，数量不变。
4. 工单未清 100，工厂订单已追溯 80，完工 0。元素计供给 20，`gross_quantity=100`，`excluded_quantity=80`。已追溯 80 且完工 80 时，`stillCovered=0`，计入量回到 100，不写抵完例外。结余为 0 时元素不参与净算，`quantity` 为空，未清在 `gross_quantity`，并有 `RECEIPT_COVERED_BY_FACTORY_ORDER`。
5. 净需求 73，取整倍数 10，最小批量 100。建议量 100。数量桥为 73 → 80 → 100，每步都有输入和输出。随后把最小批量改成 50，这一 Run 的桥仍是 100。再删掉那行参数，`parameter_id` 变空，层级和桥上的数还在。
6. 最大批量 200，净需求 500。三张建议的 `NET` 分别是 500、300、100。前两张有 `MAX_LOT`（输出 200），第三张不超过最大批量，没有 `MAX_LOT` 步骤。
7. 期间批量把后续需求并进缺料日。缺料日一张建议。`NET` 是当天净需求，`PERIOD_WINDOW` 的输入是当天净需求、输出是窗口净需求。后续日期不再为已并入的数量另开建议。
8. 没有参数行。快照 `parameter_level=LEVEL_5_SYSTEM_DEFAULT`，`parameter_id` 为空，提前期 0，产生建议时有 `LEAD_TIME_ZERO`。
9. 某次运算的需求全部晚于计划期间。`demandMap` 为空，仍然有 `BEYOND_HORIZON`，该需求 `participates=false`，没有建议。已确认计划订单超期时，例外在父件物料上，子件没有需求行，父件供需里也不出现一条类型为需求的计划订单。
10. 再生运算删掉上一轮未转单的 `MrpResult` 之后，从该 Run 的物料列表仍能打开供需和数量桥，包括没有任何例外的物料。再删除该 Run，四张表中该 Run 的行一并删除。另一工厂的 Run 不受影响。全被库存盖住、因而从未产生 `MrpResult` 的 Run，解释不被当成空跑清掉。
11. 现有回归仍成立：有缺口时建议量、pegging、展开数量、转单和再生清理与改动前一致。解释表的存在不改变建议数量。无完工日的已确认计划订单不会因为这次改动开始展开子件。
12. 同一物料两个开工日，一张建议是仅制程、另一张有 BOM。结果行各自的 `bomExceptionCode` 不同。全厂 Run 里两个工厂的同码例外同时存在。采用了 BOM 但没有启用子件时，结果行 `hasBom=true`，旁边仍显示 `BOM_NO_ACTIVE_ITEMS`。
13. 已确认计划订单的 BOM 没有启用子件，父件自己没有别的需求。父件仍有物料快照，例外是 `BOM_NO_ACTIVE_ITEMS` 和 `NO_DEPENDENT_DEMAND`，供需里没有一条类型为需求的计划订单。同一工单两行相同物料都没有需求日：元素两行，例外一行，数量是两行之和。工单既无完工日又被工厂订单抵完时，只有 `RECEIPT_NO_DATE`。
14. 建议展开的组件需求带父件物料，料号是父件代号。已确认计划订单展开的组件同样带父件物料，父件建议 id 为空。工单组件需求没有父件料号。再删掉父件那条未转单的 `MrpResult`，组件供需上的父件料号还在。
