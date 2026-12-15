# 未覆盖的工厂订单差额仍可转计划单

> 编写日期：2026-12-10  
> 状态：已实现。  
> 现行转单保护见 [01-current-capability.md](./01-current-capability.md) §5.1，工作台落地见 [20260918-plo-workbench](../20260918-plo-workbench/02-目标流程.md) §4.2。157 重新成为建议的原因见 [04-pending-shipment-on-hand.md](./04-pending-shipment-on-hand.md)。

工厂订单明细上已经有确认或已转计划单时，只挡住会让覆盖数量超过明细数量的建议。尚未覆盖的差额可以再转一张计划单。

---

## 1. 问题

`Z01871-A` 在 `MRP202612100001` 的建议是 157，结果 `18301`，状态 `OPEN`，已转数量 0。它追溯到 `FO202612080011` 明细 `3194`，追溯数量也是 157。工作台因 `PROTECTED_PLO` 禁用勾选。

这条明细的产品就是 `Z01871-A`，数量 500，已分配 343。已分配来自更早的结果 `16781`（`MRP202612080003`）：计划单 `PL202612080017` 状态 `CONVERTED`，追溯数量 343，并已转成工单 `MO202612080016`。

12 月 8 日的运算把现存量整笔当成自由供给。明细当时尚未分配，开量 500，其中 157 被库存抵掉，只建议并转出 343。12 月 10 日的运算已经按 [04](./04-pending-shipment-on-hand.md) 扣掉待出货占用，这 157 不再被库存盖住，又按开量 `500 - 343` 成为新建议。

现行保护不看数量。同一明细、同一物料上只要存在 `FIRMED` 或 `CONVERTED` 计划单，整行不可转。343 加 157 等于明细数量 500，再转不会把已经转出的 343 做第二遍。

---

## 2. 范围

| 纳入 | 不纳入 |
|---|---|
| 待转列表的 `convertible` / `blockReason` | 改净算、待出货占用、工厂订单开量、工单结余供给 |
| 提交转计划单时的同一条数量判断 | 在工作台改建议数量，或把差额并进已有计划单、已有工单 |
| 同一批多条建议打到同一明细时按提交顺序累加 | 锁工厂订单明细。两笔并发请求仍可能都读到同一个已覆盖数量；确认计划单时也不复查 |
| 仍超数量时的三语文案 | 列表上展示已覆盖数量、明细数量，或在整批失败时返回冲突行和剩余数量 |
| | 改 `PROPOSED` 计划单的清理，或让 `PROPOSED` 参与保护 |
| | 按工厂订单状态再拦一次；把空的明细数量当成 0 |

判断只用已经落库的追溯。不回写 12 月 8 日的计划单和工单。用户转出 157 之后，仍按现网路径确认计划单、再转工单；转工单时已分配按该建议自己的追溯增加。

---

## 3. 决定

| # | 决定 |
|---|---|
| 1 | 没有 `pegged_quantity > 0` 的工厂订单追溯时，建议可转。组件层建议维持今天的结果 |
| 2 | 有此类追溯时，先按明细把本建议的正数追溯加总，再逐张明细比较。任一张超过，整行不可转，本建议的数量不进入本批累加 |
| 3 | 已覆盖数量是该明细、该物料上，`FIRMED` / `CONVERTED` 计划单所对应、且 `pegged_quantity > 0` 的工厂订单追溯之和。`PROPOSED` 不计。物料取计划单的 `productMaterialId`，与今天的保护范围一致 |
| 4 | 比较的是追溯数量，不读计划单数量、工单计划量、已分配。后两者会在转工单之后变化，保护仍以转入时写下的追溯为准 |
| 5 | 一条建议挂到多张明细时，每张明细只用自己的追溯合计，不把计划单数量算到每一张上。同一张明细上的多条追溯先相加，再与已覆盖比较 |
| 6 | 可转条件：`已覆盖 + 本批已经接受的占用 + 本建议挂到该明细的数量 <= 明细 quantity`。等于明细数量可以转 |
| 7 | `pegged_quantity` 为空或小于等于 0 的追溯不参与比较，也不计入已覆盖 |
| 8 | 明细查不到，或 `quantity` 为空，都视为不可用：该行不可转，原因码仍是 `PROTECTED_PLO`，不拿空数量做 `<=` 比较。查不到包含主数据不存在，以及数据权限把该明细滤掉。空数量不记成 0，也不为此单写权限分支 |
| 9 | 原因码不新增。列表和提交仍使用 `PROTECTED_PLO` / `validation.mrpResult.convert.protected.plo`。文案改为说明再转会超过明细数量 |
| 10 | 提交沿用按 `mrpResultId` 升序加锁。数量累加用这个顺序，超限则整批失败，一条计划单都不建 |

---

## 4. 判断

追溯链与现网 `hasProtectedOrder` 相同：

```text
计划单.status ∈ { FIRMED, CONVERTED }
peg2：supply = 计划单，demand = MRP 结果
peg1：supply = 该 MRP 结果，demand = 工厂订单明细，pegged_quantity > 0
已覆盖 = 按（明细 id，计划单产品物料）对 peg1.pegged_quantity 求和
```

第 1 节那一行：

| 比较项 | 数量 |
|---|---:|
| 明细 `3194` 的 `quantity` | 500 |
| 已覆盖：结果 `16781` → `PL202612080017` | 343 |
| 本建议：结果 `18301` | 157 |
| 转出后的覆盖 | 500 |

500 不大于明细数量，可转。若这条建议的追溯是 500，则 `343 + 500 > 500`，不可转。

同一张建议先挂明细 A 再挂明细 B 时，两张都要过。B 超过时，A 的数量也不进入本批累加。两条追溯指向同一张明细时，先相加再比较：已覆盖 300、两条各 150、明细数量 500，本建议占用是 300，与已覆盖相加是 600，整行不可转。正常运算会把同一明细的追溯合并成一条；这里按合计比较，不为合并再做一套校验。

同一请求里两条建议都挂明细 `3194`、物料相同：已覆盖 300，两条追溯各 150，明细数量 500。列表上两条各自 `300 + 150 <= 500`，都可勾选。一次提交两条时，按结果 id 升序，先接受的那条把本批占用加到 150，后一条变成 `300 + 150 + 150 > 500`，整批失败。只提交先过的那条时成功；刷新后另一条看到的已覆盖包含新计划单，再提交失败。

---

## 5. 列表与提交

待转分页仍先取出本页建议的追溯。只保留 `pegged_quantity > 0` 的工厂订单追溯。一张都没有时，不调用求和查询，也不按明细 id 取 `quantity`，避免空的 `IN ()`。有此类追溯时再查一次已覆盖合计，并一次读出这些明细的 `quantity`。用内存中的合计判断，不按行调用 `hasProtectedOrder`。

`blockReason` 仍只在不可转时为 `PROTECTED_PLO`，可转时为 `null`。列表按 `blockReason` 显示，不把所有 `convertible = false` 都写成这一句。

列头用短标签 `pages.pp.plannedOrders.mrpWorkbench.block`。`PROTECTED_PLO` 的单元格是橙色标签 `pages.pp.plannedOrders.mrpWorkbench.blocked`（「不可转」），悬停才显示整句 `pages.pp.plannedOrders.mrpWorkbench.protected`。可转行这一列留空。转单按钮在选中行含不可转时，tooltip 仍用这一整句。

提交在写入计划单之前，用同一条合计查询取出本批涉及的已覆盖数量，再按第 3 节第 10 条在内存累加。本批没有正数工厂订单追溯时，同样不发求和查询和明细查询。当前建议自己的追溯仍按结果读出，不为此改成另一套批量接口。任一条失败抛出 `validation.mrpResult.convert.protected.plo`，参数仍是物料编码，不附带冲突行或剩余数量。`hasProtectedOrder` 删除，避免列表和提交各留一套布尔语义。

文案：

| 位置 | 语系 | 文案 |
|---|---|---|
| `pages.pp.plannedOrders.mrpWorkbench.block`（列头） | 默认英文 | Block |
| | `zh-CN` | 限制 |
| | `vi-VN` | Hạn chế |
| `pages.pp.plannedOrders.mrpWorkbench.blocked`（单元格标签） | 默认英文 | Blocked |
| | `zh-CN` | 不可转 |
| | `vi-VN` | Không chuyển được |
| `pages.pp.plannedOrders.mrpWorkbench.protected`（标签悬停、转单按钮 tooltip） | 默认英文 | Converting would exceed the factory order quantity |
| | `zh-CN` | 再转将超过工厂订单数量 |
| | `vi-VN` | Chuyển tiếp sẽ vượt số lượng đơn nhà máy |
| `validation.mrpResult.convert.protected.plo` | 默认英文 | Converting would exceed the factory order quantity ({0}) |
| | `zh_CN` | 再转将超过工厂订单明细数量，不可转换（{0}） |
| | `vi` | Chuyển tiếp sẽ vượt số lượng chi tiết đơn nhà máy ({0}) |

校验文案的 key 不动。列表在 `protected` 旁新增 `block`、`blocked`，三语按上表放在同一段。

---

## 6. 改动位置

| 事项 | 位置 |
|---|---|
| 已覆盖合计 | `PlannedOrderRepository`：用求和查询替换 `findProtectedFoItemMaterialPairs` 和 `hasProtectedOrder`。保留现网的追溯类型、明细、物料和计划单状态过滤，并加上 `peg1.peggedQuantity > 0`。返回明细 id、产品物料 id、`pegged_quantity` 之和 |
| 列表 | `MrpServiceImpl.applyConvertibility`。追溯上的数量已经在本页查询里，明细数量按 id 一次读出 |
| 提交 | `MrpConversionServiceImpl.convertToPlannedOrders`。先完成现有的类型、最新运算、未转完检查，再做数量判断，通过后才 `saveAll` |
| 文案 | 后端 `messages*.properties` 三语；前端 `src/locales/{en-US,zh-CN,vi-VN}/pages.ts` |
| 待转列展示 | `mrpProductionMain.tsx`：列头短标签；`blockReason = PROTECTED_PLO` 时橙色「不可转」，悬停整句原因 |
| 测试 | `MrpServiceImplPendingProductionTest`、`MrpConversionServiceImplTest`。第 7 节的数量例子放在这两个测试里，不跑整次 MRP |

转工单增加已分配、工单覆盖量的算法都不改。它们已经使用工厂订单追溯的 `pegged_quantity`。

---

## 7. 验收

1. 明细数量 500，已覆盖 343，建议追溯 157。列表可勾选，`blockReason` 为空。转出计划单数量 157，追溯 `MRP_RESULT → PLANNED_ORDER` 的数量是 157。再转工单后，该明细已分配为 500。原工单的计划量仍是 343。
2. 同一明细已覆盖 343，建议追溯 500。列表不可勾选。提交返回 `validation.mrpResult.convert.protected.plo`，不新建计划单。
3. 已覆盖为 0。建议追溯 500 时可以转。没有工厂订单追溯的组件建议也可以转，即使该物料另有已转计划单。
4. 已覆盖来自 `FIRMED`、尚未转工单的计划单时，同样计入。`PROPOSED` 不计入。
5. 一条建议的两条工厂订单追溯分别是 100 和 200，对应明细剩余可覆盖是 100 和 150。整行不可转，两条都不进入本批累加。
6. 同一请求两条建议，已覆盖 300，追溯各 150，明细数量 500，结果 id 较小的先处理。整批失败，不新建计划单。只提交 id 较小的那条时成功；另一条再提交时失败。
7. 明细 id 在主数据中不存在，或明细在而 `quantity` 为空。两种都不可转，提交同样失败且不新建计划单。空数量不参与比较，也不记成 0。
8. `pegged_quantity` 为 0 或负数的工厂订单追溯不使行不可转，也不计入已覆盖。负数不能把已覆盖减低。
9. 三语文案与第 5 节一致。原因码仍是 `PROTECTED_PLO`。列头是短标签；不可转单元格是橙色「不可转」，悬停才是整句原因；转单按钮 tooltip 仍是整句。可转行该列为空。
10. 同一张建议的两条工厂订单追溯都指向同一明细，各 150，已覆盖 300，明细数量 500。整行不可转，不把 150 分两次放行。

---

## 8. 本次不改

净算、待出货占用、开量 `quantity - allocatedQuantity`、工单未清里已被工厂订单追溯覆盖的部分，都保持 [04](./04-pending-shipment-on-hand.md) 和 [01](./01-current-capability.md) §4 的规则。

不把 157 加进 `MO202612080016`，也不手改已分配。工单覆盖量仍按原来的追溯 343 计算；只加大计划量时，多出来的数量会变成结余供给，别的需求可以用它。没有这条 MRP 追溯的手工计划单，转工单时不会增加明细 `3194` 的已分配。

已转数量、计划单状态、追溯的写入方式不变。工作台仍然整行转出，不提供部分数量。

确认计划单只看状态是不是 `PROPOSED`。并发转出的两张 `PROPOSED` 若先后被确认，都会变成 `FIRMED` 并在下次运算里作为供给。本次不在确认时补覆盖数量校验。

不看工厂订单状态。明细数量被改小之后，已覆盖会挡住新的建议。明细被删除时按查不到处理。工单关闭把计划单从 `CONVERTED` 退回 `FIRMED` 后，这笔数量仍在已覆盖里。
