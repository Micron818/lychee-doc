# QM 质量管理模块重构

> 编写日期：2026-12-31  
> 状态：已评审定稿。P0 / P0.5 / P1 / P2 / P2.1 / P3 已实现；P4 起进入 IPQC / OQC 与增强。  
> 取代对象：`system_design/database/QM_schema_design.md` 及 `baseline/01-schema.sql` 中已建但未使用的 5 张 `inspection_*` 草稿表。

系统已完成 MM（物料）、SCM（采购/委外）、PP（生产）与 WM（仓储）主流程，但尚未接入质量检验闭环。早期草稿表零代码引用、零外部外键依赖、零种子数据，且与现行枚举、组织维度、行级溯源、单号生成及资料范围规范存在多处落差。本方案确定：**通过 `v2` 增量脚本删除旧草稿表并重新设计 QM 数据架构，同时先统一 `stock_on_hand` 的待检/冻结桶口径**，再分阶段上线 `lychee-erp-qm`。

---

## 核心决策速览

| # | 决策 | 说明 |
|---|---|---|
| 1 | 删除旧表并重建，不修改 `baseline/` | 在 `lychee-erp/src/main/resources/db/changelog/v2/2026/` 中以增量脚本 `DROP TABLE ... CASCADE` 旧 5 张 `inspection_*` 表，随后建新表。遵守 `backend-development.mdc` 基线冻结规则 |
| 2 | 独立业务模块 `lychee-erp-qm` | 在 `settings.gradle` 新增模块，跨模块调用一律通过 `lychee-erp-common` 下的 `Remote*Service` + DTO，严禁直接依赖业务模块 |
| 3 | 枚举与启停状态全面对齐现行规范 | 固定业务语义（检验类型、特性数据类型、检验单状态、处置动作、判定结果等）改用 `varchar` + Java Enum（导出至 `EnumController`）；主档启停统一用 `active_status`（`ActiveStatus`）；不再滥用 `option_values` |
| 4 | 强制工厂维度与资料范围 | `inspection_plans`、`inspection_orders` 增加 `factory_id`（`inspection_orders` 同时带 `warehouse_id`）；单据主档 `@DataScopeResource` 按工厂/仓库隔离，与 WM/PP/SCM 一致 |
| 5 | 统一 `stock_on_hand` 为**互斥三桶口径** | `physical_quantity`（非限制可用实物）、`qa_quantity`（待检实物）、`blocked_quantity`（冻结实物）互相独立不重叠。实施 QM 前作为 **P0** 先修正 MRP 与选库存查询公式 |
| 6 | 检验结果快照化 + 多样本 + 部分处置 | `inspection_results` 记录 `inspection_plan_item_id`、`sample_no` 及规格快照（目标值/上下限/预期文本）；新增 `inspection_decisions` 明细表支持同一检验单**部分允收、部分特采、部分拒收、部分报废** |
| 7 | 检验单据化、可冲销、可追溯 | 单号走 `DocumentTypeEnum.INSPECTION_ORDER` + `sys_doc_sequence`；支持行级 `source_doc_*` 五列溯源；过账/反过账或处置/冲销写入 `operation_logs` 与成对 `stock_transactions` |
| 8 | 分期交付，优先打通 IQC 闭环 | P0 桶口径对齐 & 删旧表（已完成）→ P0.5 对账/取号/约束补丁 → P1 模块骨架 & 检验主档 → P2 IQC 闭环 → P2.1 待检计入 MRP → P3 FQC 集成（已完成）→ P4 IPQC / OQC / 缺陷与报表 |

---

## 文档索引

| 文档 | 说明 |
|---|---|
| [01-现状与问题.md](./01-现状与问题.md) | 现有 5 张草稿表盘点、与现行系统规范及已完成模块的落差、`stock_on_hand` 桶口径矛盾证据 |
| [02-目标架构与业务流程.md](./02-目标架构与业务流程.md) | 模块边界、跨模块契约、互斥三桶口径方案、IQC / FQC / IPQC / OQC 业务流程、状态机与部分处置规则 |
| [03-schema与数据模型设计.md](./03-schema与数据模型设计.md) | Liquibase 迁移策略、新表 DDL 设计、扩展字段（`material_factories` / `stock_transactions`）、枚举、菜单权限与单号规则 |
| [04-实施清单与验收标准.md](./04-实施清单与验收标准.md) | P0（已完成）/ P0.5（阻断补丁）/ P1–P4 实施步骤、跨仓库同步清单、验证命令与验收标准 |

---

## 已锁定细项决策（2026-12-31 确认）

| # | 问题 | 已锁定方案 |
|---|---|---|
| 1 | `stock_on_hand` 桶口径选互斥桶还是包含桶？ | **互斥桶**（将仍按包含口径计算的 MRP 与选库存查询拉齐到既有分配/预留口径；详见 `02-目标架构与业务流程.md` §3） |
| 2 | 检验单号前缀与 `inspection_orders` 是否按工厂隔离？ | 单号前缀 `IQ`（`DocumentTypeEnum.INSPECTION_ORDER`），主档强制 `factory_id` |
| 3 | P2 IQC 收货触发方式：收货草稿即锁定 `INSPECTION`，还是收货过账后自动生成检验单？ | 由 `material_factories` 检验开关决定默认 `stock_type = INSPECTION`；收货**过账后**自动为 `stock_type = INSPECTION` 的明细生成 `DRAFT` 检验单（支持手工补建） |
| 4 | 拒收（`REJECT`）后是否自动生成采购退货单草稿？ | P2 先只将库存从 `INSPECTION` 移至 `BLOCKED`（避免跨单据隐式写死）；由仓管在「采购退货」从 `BLOCKED` / `INSPECTION` 桶拉单退货。自动生单放二期 |
| 5 | 检验特性 `inspection_characteristics` 是否跨工厂共享（租户级）？ | 租户级共享，不绑 `factory_id`；`inspection_plans`、`inspection_orders` 绑 `factory_id` |
| 6 | 缺陷代码主档 `defect_codes` 是否在 P1 一并建表？ | 暂作为预留表放 P4；P2/P3 的 `inspection_results` 和 `inspection_decisions` 先提供可选 `defect_code` 文本/备注，避免首期过度设计 |
| 7 | `is_iqc_required=true` 时的强制力与覆盖范围？ | 仅限 `PURCHASE` / `OUTSOURCE`（及 P3 `PRODUCTION_REPORT`）拉单；后端强制写入 `INSPECTION`（覆盖前端默认），禁止明细改回 `UNRESTRICTED` |
| 8 | 检验单 FQC 来源与拒收/报废后续？ | FQC 来源锁定 `GOODS_RECEIPT_ITEM`（复用 IQC）；`REJECT`/`SCRAP` 统一移至 `BLOCKED`（或报废仓），采购退货禁退未处置的 `INSPECTION` 行 |
| 9 | 关账对账与 `INSPECTION_DECISION` 流水口径？ | 对账账面量改为三桶合计 `physical + qa + blocked`；成本汇总排除 `INSPECTION_DECISION`，进耗存排除同仓转桶、保留跨仓变动 |
| 10 | 收货入待检后重算 MRP 会不会重复建议采购？ | 待检量 `qa_quantity` **不**进入可用库存，但作为 MRP 独立供给 `INSPECTION_STOCK` 计入净算。领料 / 选库存 / ATP 仍只看 `physical − reserved`。冻结量不进 MRP。详见 `02` §3.4 |

> 上述「核心决策速览」为 8 条架构原则；「已锁定细项决策」记录评审后逐项敲定的业务口径。
