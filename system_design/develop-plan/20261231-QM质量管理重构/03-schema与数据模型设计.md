# 03 Schema 与数据模型设计

> 本章定义新 QM 数据模型、增量迁移策略、对既有表的最小扩展、枚举、权限菜单与单号规则。  
> 所有表位于 `lychee_erp` schema，使用 `@TenantId` 列级多租户隔离，严格对齐 `backend-development.mdc`。

---

## 1. Liquibase 迁移策略

- **禁止修改**已发布的 `baseline/01-schema.sql`、`baseline/02-template-tenant.sql` 及已落盘执行的增量脚本。
- P0 已落盘脚本（`lychee-erp/src/main/resources/db/changelog/v2/2026/`）：
  1. `1231-001-qm-drop-legacy-and-create-schema.sql`：删旧 5 张表 + 建新 6 张表 + 扩展 `material_factories` 与 `stock_transactions` + 更新 `stock_on_hand` 列注释。
  2. `1231-002-qm-menus-and-permissions.sql`：全租户按自然键写入 `/qm` 菜单、权限，当前仅授予系统角色 `Admin`（模板租户当前也只有 `Admin`，业务角色上线后由管理员授权）。
- **P0.5 必补增量脚本**：
  3. `1231-003-qm-doc-rule-and-constraints.sql`：
     - 面向全租户（**含模板租户 `lychee-template`**）按 `NOT EXISTS` 幂等插入 `sys_doc_rule`：`rule_code = 'INSPECTION_ORDER'`, `prefix = 'IQ'`, `date_format = 'yyyyMMdd'`, `seq_length = 4`, `reset_type = 'DAILY'`, `item_first_no = 1`, `item_step = 1`, `is_item_manual_edit = false`（新租户由 `provision-tenant.sql` 从模板租户复制 `sys_doc_rule`）。
     - 补齐 4 类表级约束：
       - `inspection_orders`：`CHECK (quantity > 0)`
       - `inspection_plans`：`CHECK (valid_to IS NULL OR valid_to >= valid_from)`
       - `inspection_plan_items`：`CHECK (lower_limit IS NULL OR upper_limit IS NULL OR lower_limit <= upper_limit)`
       - `inspection_results`、`inspection_decisions`：`UNIQUE (tenant_id, inspection_order_id, item_no)`
- 文档同步：每次增量后同步更新 `system_design/database/sql/schema_tables/` 下对应完整建表脚本与 `*_schema_design.md`。
- 新建的 6 张 QM 表为业务主档/单据表，**无需**加入 `provision-tenant.sql` 复制清单；但**编号规则 `sys_doc_rule` 必须存在于模板租户**（已通过 `1231-003` 覆盖）。

---

## 2. 实体关系总览

```text
inspection_characteristics (租户级检验特性)
        ▲
        │
inspection_plans (工厂级检验计划头) ──< inspection_plan_items (检验计划明细)
        ▲                                      ▲
        │ (可选引用)                            │ (可选引用 + 规格快照)
inspection_orders (检验单头) ─────────< inspection_results (样本实测结果)
        │
        └─────────────────────────────< inspection_decisions (数量处置明细)
```

---

## 3. 新增 ENUM 定义（`lychee-erp-common`）

全部注册至 `EnumController.EXPORT_ENUMS`，并在 `enums.properties` / `enums_zh_CN.properties` / `enums_vi.properties` 三语同序同步：

| Enum 名 | 值 | 说明 |
|---|---|---|
| `InspectionType` | `INCOMING`, `IN_PROCESS`, `FINAL`, `OUTGOING` | 检验时机（IQC / IPQC / FQC / OQC） |
| `InspectionDataType` | `NUMERIC`, `BOOLEAN`, `TEXT` | 检验特性数据类型 |
| `InspectionOrderStatus` | `DRAFT`, `POSTED`, `REVERSED` | 检验单生命周期状态 |
| `InspectionSourceDocType` | `GOODS_RECEIPT_ITEM`, `PRODUCTION_REPORT`, `PRODUCTION_ORDER`, `DELIVERY_ITEM`, `MANUAL` | 检验单来源类型 |
| `UsageDecision` | `ACCEPT`, `CONCESSION`, `REJECT`, `SCRAP` | 处置动作（同时用于明细决策与单头汇总） |
| `InspectionOverallResult` | `PENDING`, `PASSED`, `FAILED` | 检验实测汇总结果（区分「测得合格否」与「最终怎么处置」） |

复用既有 Enum：

- `ActiveStatus`（`ACTIVE`, `INACTIVE`）：用于 `inspection_characteristics`、`inspection_plans`
- `StockType`（`UNRESTRICTED`, `INSPECTION`, `BLOCKED`）：用于 `inspection_decisions`、`stock_transactions`
- `DocumentTypeEnum`：**新增** `INSPECTION_ORDER`（单号前缀 `IQ`）
- `StockTransactionType`：**新增** `INSPECTION_DECISION`（或 `STOCK_STATUS_CHANGE`，建议 `INSPECTION_DECISION` 以清晰区分与普通调拨）
- `MrpElementType`：**新增** `INSPECTION_STOCK`。`mrp_plan_elements.element_type` 已是 `varchar(30)`，不必改表。供需解释用这一行展示待检供给，不改 `on_hand_quantity`

---

## 4. 旧表清理

```sql
DROP TABLE IF EXISTS lychee_erp.inspection_results CASCADE;
DROP TABLE IF EXISTS lychee_erp.inspection_orders CASCADE;
DROP TABLE IF EXISTS lychee_erp.inspection_plan_items CASCADE;
DROP TABLE IF EXISTS lychee_erp.inspection_plans CASCADE;
DROP TABLE IF EXISTS lychee_erp.inspection_characteristics CASCADE;
```

---

## 5. QM 新表结构设计

> 说明：所有表统一包含 `id bigserial PK`、`tenant_id bigint NOT NULL`、`created_at/updated_at timestamp without time zone`、`created_by/updated_by bigint`，对应外键均指向 `tenants(id)` / `users(id)`。

### 5.1 `inspection_characteristics`（检验特性主档，租户级）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `code` | `varchar(50)` | NOT NULL | 特性编码，`(tenant_id, code)` 唯一 |
| `name` | `varchar(100)` | NOT NULL | 特性名称 |
| `description` | `text` | NULL | 检验方法/说明 |
| `data_type` | `varchar(20)` | NOT NULL | `InspectionDataType`: `NUMERIC` / `BOOLEAN` / `TEXT` |
| `uom_id` | `bigint` | NULL, FK `material_units(id)` | 计量单位（`NUMERIC` 可选） |
| `active_status` | `varchar(20)` | NOT NULL DEFAULT `'ACTIVE'` | `ActiveStatus` |

- 唯一约束：`uk_inspection_characteristics_tenant_code (tenant_id, code)`

### 5.2 `inspection_plans`（检验计划主档，工厂级）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `factory_id` | `bigint` | NOT NULL, FK `factories(id)` | 工厂（`@DataScopeResource` 维度） |
| `code` | `varchar(50)` | NOT NULL | 计划编码，`(tenant_id, code)` 唯一 |
| `material_id` | `bigint` | NOT NULL, FK `materials(id)` | 物料 |
| `inspection_type` | `varchar(20)` | NOT NULL | `InspectionType` |
| `version` | `varchar(20)` | NOT NULL DEFAULT `'1.0'` | 版本号 |
| `valid_from` | `date` | NOT NULL | 生效起日 |
| `valid_to` | `date` | NULL | 生效止日 |
| `sampling_note` | `varchar(200)` | NULL | 抽样标准说明（如 AQL / 全检 / 固定抽检） |
| `description` | `text` | NULL | 备注 |
| `active_status` | `varchar(20)` | NOT NULL DEFAULT `'ACTIVE'` | `ActiveStatus` |

- 唯一约束：
  - `uk_inspection_plans_tenant_code (tenant_id, code)`
  - `uk_inspection_plans_biz (tenant_id, factory_id, material_id, inspection_type, version)`
- 校验约束（`1231-003`）：`ck_inspection_plans_valid_dates CHECK (valid_to IS NULL OR valid_to >= valid_from)`
- 索引：`idx_inspection_plans_lookup (tenant_id, factory_id, material_id, inspection_type, active_status)`

### 5.3 `inspection_plan_items`（检验计划明细）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `inspection_plan_id` | `bigint` | NOT NULL, FK `inspection_plans(id) ON DELETE CASCADE` | 计划头 |
| `item_no` | `integer` | NOT NULL | 序号 |
| `inspection_characteristic_id` | `bigint` | NOT NULL, FK `inspection_characteristics(id)` | 检验特性 |
| `target_value` | `numeric(18,6)` | NULL | 目标值 |
| `lower_limit` | `numeric(18,6)` | NULL | 规格下限（LSL） |
| `upper_limit` | `numeric(18,6)` | NULL | 规格上限（USL） |
| `text_value_expected` | `varchar(100)` | NULL | 预期文本/布尔结果 |
| `is_mandatory` | `boolean` | NOT NULL DEFAULT `true` | 是否必检（过账时校验） |
| `remarks` | `text` | NULL | 检验说明/工具 |

- 唯一约束：
  - `uk_inspection_plan_items_no (tenant_id, inspection_plan_id, item_no)`
  - `uk_inspection_plan_items_char (tenant_id, inspection_plan_id, inspection_characteristic_id)`
- 校验约束（`1231-003`）：`ck_inspection_plan_items_limits CHECK (lower_limit IS NULL OR upper_limit IS NULL OR lower_limit <= upper_limit)`

### 5.4 `inspection_orders`（检验单主档）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `code` | `varchar(50)` | NOT NULL | 检验单号，由 `sys_doc_sequence` 生成（`INSPECTION_ORDER` / 前缀 `IQ`） |
| `factory_id` | `bigint` | NOT NULL, FK `factories(id)` | 工厂（`@DataScopeResource` 维度） |
| `warehouse_id` | `bigint` | NULL, FK `warehouses(id)` | 待检所在仓库（IQC/FQC 必填，IPQC 可空） |
| `inspection_type` | `varchar(20)` | NOT NULL | `InspectionType` |
| `inspection_date` | `date` | NOT NULL | 送检/检验日期（也是取号日期维度） |
| `inspection_plan_id` | `bigint` | NULL, FK `inspection_plans(id)` | 匹配使用的检验计划（无计划时可空） |
| `material_id` | `bigint` | NOT NULL, FK `materials(id)` | 物料 |
| `batch_no` | `varchar(50)` | NOT NULL DEFAULT `''` | 批号（对齐 `stock_on_hand.batch_no`） |
| `base_unit_id` | `bigint` | NOT NULL, FK `material_units(id)` | 基本单位（数量与库存桶一致） |
| `quantity` | `numeric(18,6)` | NOT NULL | 送检数量（基本单位，> 0） |
| `sample_size` | `numeric(18,6)` | NULL | 抽样数量 |
| `source_doc_type` | `varchar(30)` | NOT NULL | `InspectionSourceDocType` |
| `source_doc_id` | `bigint` | NULL | 来源单据主表 ID（`MANUAL` 可空） |
| `source_doc_no` | `varchar(50)` | NULL | 来源单号快照 |
| `source_doc_item_id` | `bigint` | NULL | 来源单据明细 ID（如 `goods_receipt_items.id`） |
| `source_doc_item_no` | `integer` | NULL | 来源行号快照 |
| `status` | `varchar(20)` | NOT NULL DEFAULT `'DRAFT'` | `InspectionOrderStatus` |
| `overall_result` | `varchar(20)` | NOT NULL DEFAULT `'PENDING'` | `InspectionOverallResult`（由 `inspection_results` 汇总） |
| `usage_decision` | `varchar(20)` | NULL | 汇总处置结果（单一动作时为该动作；混合处置时按最严或单独标记，详见注） |
| `inspector_id` | `bigint` | NULL, FK `users(id)` | 检验员 |
| `decided_by` | `bigint` | NULL, FK `users(id)` | 过账/处置人（服务端写入） |
| `decided_at` | `timestamp` | NULL | 过账/处置时间（服务端写入） |
| `remarks` | `text` | NULL | 备注 |

- 唯一约束：`uk_inspection_orders_tenant_code (tenant_id, code)`
- 校验约束（`1231-003`）：`ck_inspection_orders_qty_positive CHECK (quantity > 0)`
- 索引：
  - `idx_inspection_orders_factory_status (tenant_id, factory_id, status, inspection_date)`
  - `idx_inspection_orders_material (tenant_id, material_id, batch_no)`
  - `idx_inspection_orders_source (tenant_id, source_doc_type, source_doc_id, source_doc_item_id)`
- **部分唯一索引（防重复生成）**：对 `GOODS_RECEIPT_ITEM` 等来源行，防止同一收货明细重复生成有效检验单（排除 `REVERSED`）：
  ```sql
  CREATE UNIQUE INDEX uk_inspection_orders_active_source_item
      ON lychee_erp.inspection_orders (tenant_id, source_doc_type, source_doc_item_id)
      WHERE source_doc_item_id IS NOT NULL AND status <> 'REVERSED';
  ```
- 注：`usage_decision` 为汇总字段；当存在多种处置明细时，可在后端规则中按优先级 `SCRAP` / `REJECT` / `CONCESSION` / `ACCEPT` 展示，或前端直接基于 `decisions` 明细汇总标签显示（不强行掩盖部分数量）。

### 5.5 `inspection_results`（检验结果明细，支持多样本与规格快照）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `inspection_order_id` | `bigint` | NOT NULL, FK `inspection_orders(id) ON DELETE CASCADE` | 检验单头 |
| `inspection_plan_item_id` | `bigint` | NULL, FK `inspection_plan_items(id)` | 来源计划明细（手工项可空） |
| `inspection_characteristic_id` | `bigint` | NOT NULL, FK `inspection_characteristics(id)` | 检验特性 |
| `item_no` | `integer` | NOT NULL | 行号 |
| `sample_no` | `integer` | NOT NULL DEFAULT `1` | 样本序号（1..N） |
| `data_type` | `varchar(20)` | NOT NULL | 特性数据类型快照 |
| `target_value` | `numeric(18,6)` | NULL | 目标值快照 |
| `lower_limit` | `numeric(18,6)` | NULL | LSL 快照 |
| `upper_limit` | `numeric(18,6)` | NULL | USL 快照 |
| `text_value_expected` | `varchar(100)` | NULL | 预期文本快照 |
| `is_mandatory` | `boolean` | NOT NULL DEFAULT `true` | 必检标记快照 |
| `measured_value` | `numeric(18,6)` | NULL | 实测数值 |
| `boolean_value` | `boolean` | NULL | 实测布尔值 |
| `text_value` | `varchar(100)` | NULL | 实测文本值 |
| `is_passed` | `boolean` | NULL | 单项判定结果（未录入时允许 `NULL`；过账时必检项不得为 `NULL`） |
| `defect_code` | `varchar(50)` | NULL | 不良代码（预留，P4 可接 `defect_codes` 主档） |
| `remarks` | `text` | NULL | 备注 |

- 唯一约束：
  - `uk_inspection_results_order_sample (tenant_id, inspection_order_id, inspection_characteristic_id, sample_no)`
  - `uk_inspection_results_order_item_no (tenant_id, inspection_order_id, item_no)`（`1231-003`）
- 索引：`idx_inspection_results_order (inspection_order_id)`

### 5.6 `inspection_decisions`（数量处置明细，支持部分处决）

| 列 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | `bigserial` | PK | |
| `tenant_id` | `bigint` | NOT NULL, FK | 租户 |
| `inspection_order_id` | `bigint` | NOT NULL, FK `inspection_orders(id) ON DELETE CASCADE` | 检验单头 |
| `item_no` | `integer` | NOT NULL | 行号 |
| `usage_decision` | `varchar(20)` | NOT NULL | `UsageDecision`: `ACCEPT` / `CONCESSION` / `REJECT` / `SCRAP` |
| `quantity` | `numeric(18,6)` | NOT NULL | 处置数量（基本单位，> 0） |
| `from_stock_type` | `varchar(20)` | NOT NULL DEFAULT `'INSPECTION'` | 源库存桶（固定 `INSPECTION`） |
| `to_stock_type` | `varchar(20)` | NOT NULL | 目标库存桶：`ACCEPT`/`CONCESSION`→`UNRESTRICTED`，`REJECT`/`SCRAP`→`BLOCKED` |
| `target_warehouse_id` | `bigint` | NULL, FK `warehouses(id)` | 目标仓库（空表示同仓转桶；非空支持移至指定仓，如不良仓/报废仓，须同工厂） |
| `defect_code` | `varchar(50)` | NULL | 不良原因代码（可选） |
| `remarks` | `text` | NULL | 处置说明（`CONCESSION` 特采时建议必填） |

- 唯一约束：`uk_inspection_decisions_order_item_no (tenant_id, inspection_order_id, item_no)`（`1231-003`）
- 约束：
  - `ck_inspection_decisions_qty_positive CHECK (quantity > 0)`
  - 过账业务校验：`SUM(quantity) = inspection_orders.quantity`（6 位小数精确相等）
- 索引：`idx_inspection_decisions_order (inspection_order_id)`

---

## 6. 对既有表的最小扩展

### 6.1 `material_factories`（MM 模块）

```sql
ALTER TABLE lychee_erp.material_factories
    ADD COLUMN is_iqc_required boolean NOT NULL DEFAULT false,
    ADD COLUMN is_fqc_required boolean NOT NULL DEFAULT false;
```

- 不影响存量数据（默认均为 `false`，现有流程零行为变化）。
- 同步更新 `MaterialFactory` Entity、Request/Response DTO、Mapper、前端物料工厂维护表单。

### 6.2 `stock_transactions`（WM 模块）

```sql
ALTER TABLE lychee_erp.stock_transactions
    ADD COLUMN stock_type character varying(20) NULL;
```

- 存量历史流水可保留 `NULL`；新写入流水记录实际发生变更的 `stock_type`（`UNRESTRICTED` / `INSPECTION` / `BLOCKED`）。
- 检验单过账时每条 `inspection_decisions` 写两条 `INSPECTION_DECISION` 流水：
  1. 源仓源批：`stock_type = INSPECTION`，`out_quantity = quantity`，`before/after_quantity` 为源仓 `qa_quantity` 桶余额
  2. 目标仓源批：`stock_type = to_stock_type`，`in_quantity = quantity`，`before/after_quantity` 为目标仓对应桶余额
  - 冲销时沿用 `INSPECTION_DECISION`，进出方向对调。
  - **统计与成本口径**（详见 `02-目标架构与业务流程.md` §3.3）：成本汇总排除 `STOCK_TRANSFER` 与 `INSPECTION_DECISION`；进耗存本期发生排除**同仓**转桶、保留**跨仓**变动；期初与关账对账保留全部流水。
  - `unit_cost` 沿用 `StockLedgerUnitCostResolver`（数量记账政策记 `0`），同公司转桶不抛会计凭证。

---

## 7. 菜单、权限与资料范围

### 7.1 菜单（顶级模块 `/qm`）

参考 `02-template-tenant.sql` 顶级菜单（当前已有 10..90，`sort_order` 可设 `65` 或 `75`，或放在 `95`；建议 `75` 紧邻 `/wm` 仓储管理）：

| `path` | `access_key` | `locale` | 权限操作码 |
|---|---|---|---|
| `/qm` | `QM` | `menu.qm` | 目录 |
| `/qm/inspection-characteristics` | `QM01` | `menu.qm.inspectionCharacteristics` | `read`, `create`, `update`, `delete` |
| `/qm/inspection-plans` | `QM02` | `menu.qm.inspectionPlans` | `read`, `create`, `update`, `delete` |
| `/qm/inspection-orders` | `QM03` | `menu.qm.inspectionOrders` | `read`, `create`, `update`, `delete`, `post`, `reverse` |

> 权限码严格遵循 `backend-development.mdc`：过账用 `post`、冲销用 `reverse`，不复用 `update`。  
> 授权说明：`1231-002` 仅授予 `Admin`（模板租户当前亦仅有 `Admin` 系统角色）；业务角色上线后由租户管理员在角色管理页按需分配。

### 7.2 资料范围（`@DataScopeResource`）

| 实体 | 维度 | 字段 |
|---|---|---|
| `InspectionCharacteristic` | 无（租户级共享） | — |
| `InspectionPlan` | `FACTORY` | `factoryId` |
| `InspectionPlanItem` | 继承 `InspectionPlan` | `inspectionPlanId` |
| `InspectionOrder` | `FACTORY` | `factoryId` |
| `InspectionResult` | 继承 `InspectionOrder` | `inspectionOrderId` |
| `InspectionDecision` | 继承 `InspectionOrder` | `inspectionOrderId` |

> 说明：与收货单（`GoodsReceipt`）保持一致，检验单按 **`FACTORY` 维度**隔离；拥有工厂权限的用户可见该工厂下全部检验单。暂不叠加强制 `WAREHOUSE` 维度限制（仓级权限用户若后续需要限制跨仓检验单可见性，二期再评）。

### 7.3 接口前缀规范

- `/api/v1/qm/inspection-characteristics`
- `/api/v1/qm/inspection-plans`（明细走 `/{id}/items`）
- `/api/v1/qm/inspection-orders`（结果走 `/{id}/results`，处置走 `/{id}/decisions`，动作走 `/{id}/post`、`/{id}/reverse`）
