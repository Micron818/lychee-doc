# PP (Production Planning) 模組資料庫設計文件

> 欄位以現行資料庫與 `sql/schema_tables` 為準。路徑相對於本檔所在目錄 `system_design/database/`。

## 1. 模組概述
PP 模組負責管理生產製造相關的基礎資料與流程。本模組設計遵循以下標準作業流程 (SOP)：
**Sales Order (SO) / Sales Forecast** -> **Factory Order (FO)** -> **MRP** -> **Planned Order** -> **Production Order (MO)** 或 **Outsource Order**。

1.  **Factory Order (投產單)**: 承接銷售或預告需求，整合為內部的生產需求指令。
2.  **MRP (物料需求規劃)**: 根據 FO 需求與庫存狀況，運算產生 `mrp_results` 建議。
3.  **Planned Order (計劃訂單)**: 由 MRP 結果轉出的執行建議。`order_type` 為 `MAKE`（自製）或 `OUTSOURCE`（委外）。外購走 SCM 採購單，不經計劃訂單。
4.  **Production Order (工單/MO)**: 正式下達給產線的執行命令，包含發料、日報與完工入庫。

## 2. 實體關係圖 (ERD) 概念

### 2.1 主流程串接
*   **需求來源**: `factory_orders` (投產單)。
    *   這是一個**匯總 (Aggregation)** 層級的單據。表頭以 `customer_id` + `factory_id` 歸戶；品項、數量、交期在 `factory_order_items`。
    *   SO / 預告與 FO 明細的對應走 BASIS `order_peggings`（demand/supply 均為明細 id），明細表本身沒有 `sales_order_item_id`。
*   **規劃引擎**: MRP 運算讀取已確認 FO 的需求量，寫入 `mrp_results`；計劃訂單由結果轉出。
*   **執行單據**:
    *   `planned_orders` (`MAKE`) -> 轉為 `production_orders`。
    *   `planned_orders` (`OUTSOURCE`) -> 轉為 SCM `outsource_orders`。
    *   外購建議由 MRP 工作台直接轉 `purchase_orders`（`source_type = MRP`），不寫請購單。

### 2.2 BOM 結構
核心為 BOM 的「表頭-表身」結構，並與 MM 模組的 `materials` 表形成關聯：
*   **父階成品**: 由 `bill_of_materials` 連結至 `materials` (Product Material)。
*   **子階組件**: 由 `bom_items` 連結至 `materials` (Component Material)。
*   **替代清單**: `bom_item_substitutes` 掛在 BOM 行上，MRP 展開不讀這張表。計劃訂單轉工單時複製到 `production_order_component_substitutes`。
*   **工單用料**: 當建立 `production_orders` 時，會將 BOM 展開並複製到 `production_order_components`，作為領料依據。需求數量仍是整張工單的主料配比。

## 3. 資料表清單與設計備忘

### 3.1 工廠訂單 (factory_orders)
*   **用途**: 生產部門的頂層需求單，用於銜接業務端 (SO / 預告) 與製造端。
*   **關鍵欄位**:
    *   `order_no`: 單號，`(tenant_id, order_no)` 唯一。
    *   `factory_id` / `customer_id` / `order_date`。
    *   `source_type`: `SALES_ORDER` / `FORECAST` / `MANUAL`。誕生後不改。
    *   `total_quantity` / `so_count`: 明細數量合計與來源單據數。
    *   `priority`: 優先順序。
    *   `order_status`: `DRAFT` / `CONFIRMED` / `IN_PROGRESS` / `COMPLETED` / `CLOSED` / `CANCELLED`。僅已確認且未結案者參與 MRP。
    *   `confirmed_at` / `confirmed_by`。

### 3.1.1 工廠訂單明細 (factory_order_items)
*   **用途**: 記錄工廠訂單的品項構成。來源 SO / 預告透過 `order_peggings` 追溯。
*   **關鍵欄位**:
    *   `factory_order_id` / `item_no`。
    *   `product_material_id`: 需生產的產品。
    *   `quantity`: 該明細需求量。
    *   `allocated_quantity`: 已分配量。
    *   `completed_quantity`: 已完工量。
    *   `due_date`: 預計完工日，作為 MRP 的需求日期。

### 3.2 計劃訂單 (planned_orders)
*   **用途**: MRP 運算後轉出的執行建議，尚未正式執行。
*   **關鍵欄位**:
    *   `order_no` / `factory_id`。
    *   `mrp_run_id`: 來源 MRP 批次，可空；刪除 Run 時 `ON DELETE SET NULL`。
    *   `product_material_id` / `quantity`。
    *   `order_type`: `MAKE` (自製) 或 `OUTSOURCE` (委外)。沒有 `BUY`。
    *   `start_date` / `end_date`: 建議的開工/完工日。
    *   `order_status`: `PROPOSED` (系統建議) -> `FIRMED` (人工確認) -> `CONVERTED` (已轉單)。
*   **設計決策**: 表上沒有 `source_factory_order_id`。與 FO / MRP 結果的對應走 `order_peggings`。

### 3.3 生產工單 (production_orders) - 即 MO
*   **用途**: 正式生產命令，追蹤進度與成本。
*   **關鍵欄位**:
    *   `order_no` / `factory_id` / `product_material_id` / `order_unit_id`。
    *   `bom_id`: 鎖定當下生產使用的 BOM 版本，可空。
    *   `planned_quantity` / `completed_quantity` / `scrapped_quantity`。
    *   `scheduled_start_date` / `scheduled_end_date` / `actual_start_date` / `actual_end_date`。
    *   `under_delivery_tolerance`: 短交容差。
    *   `department_id`: 負責生產的車間/部門。
    *   `order_status`: `CREATED` / `RELEASED` / `IN_PROGRESS` / `FINISHED` / `CLOSED` / `CANCELLED`。
*   **設計決策**: 表上沒有 `source_planned_order_id`。來源計劃單走 `order_peggings`。

### 3.4 工單用料明細 (production_order_components)
*   **用途**: 該張工單應領取的材料清單 (Pick List)。
*   **關鍵欄位**:
    *   `required_quantity`: 根據 BOM 與工單數量計算的應領量。
    *   `issued_quantity`: 實際已從倉庫領出的數量 (回寫自 WM 的 `stock_issues`)。
    *   `is_backflush`: 是否採用倒扣料模式。
    *   `substitution_strategy`: 轉入當時的替代策略。`MANUAL` 仍建議主料；`FULL_COVER` 可整筆改用一筆替代料。沒有替代清單時為 `MANUAL`。
    *   `production_order_component_substitutes`: 替代料快照。`conversion_factor` 是 1 個主料基本單位對應的替代料數量。

### 3.5 BOM 表頭 (bill_of_materials)
*   **用途**: 定義一個產品 (成品/半成品) 的 BOM 版本與生效資訊。變體成品用「按款生成 BOM」寫入 SKU 級表頭，**沒有**款號級 BOM 表；執行鏈仍只認 `product_material_id` + `version`。
*   **關鍵欄位**:
    *   `product_material_id`: 對應到 MM 模組的父階物料 ID。
    *   `version`: 版本號 (如 V1.0, 2023-Q1)。
    *   `bom_status`: `DRAFT` / `APPROVED` / `OBSOLETE`。沒有 `is_active` 欄。
    *   `valid_from` / `valid_to`: 生效區間。
    *   `approved_by` / `approved_at`: 核准人與核准時間。核准時由服務端寫入，反核准時清空；作廢與取消作廢不改。既有已核准資料留空，不回填。

### 3.5.1 BOM 表身 (bom_items)
*   **用途**: BOM 組件行。
*   **關鍵欄位**:
    *   `item_no` / `component_material_id` / `quantity` / `scrap_rate`。
    *   `is_backflush`: 是否倒沖。
    *   `substitution_strategy`: 預設 `MANUAL`。
    *   `active_status`: 行啟用狀態。

### 3.6 MRP 運算紀錄 (mrp_runs / mrp_results / 解釋表 / mrp_schedules)
*   `mrp_runs`: 記錄每次 MRP 的執行參數。`factory_id` 可空，資料範圍依工廠過濾。`planning_horizon_days` 為計劃展望天數；`trigger_source` 預設 `MANUAL`；`run_mode` 預設 `OPERATIVE`；`triggered_by` 記錄觸發人。
*   `mrp_results`: 本次運算的計劃訂單建議。`has_bom` 表示計劃開工日是否有已審核且有效的 BOM。`suggested_action_type` 為建議動作；`convert_status` 為 `OPEN` / `PARTIAL` / `CONVERTED`；`converted_quantity` 為已轉下游數量。再生運算只刪未固化的結果，不刪解釋表。
*   `mrp_material_plans` / `mrp_plan_elements` / `mrp_lot_steps` / `mrp_exceptions`: 同一次運算凍住的物料參數、供需元素、數量橋和例外。生命週期等於 `mrp_runs`，`mrp_run_id` 為 `ON DELETE CASCADE`。`mrp_material_plans.parameter_id` 可空，刪除參數配置時 `ON DELETE SET NULL`。
*   解釋表與建議的關係：`mrp_lot_steps.mrp_result_id` 必填；`mrp_plan_elements.mrp_result_id`、`mrp_exceptions.mrp_result_id` 可空，皆為邏輯 id，不建外鍵。`mrp_plan_elements.parent_material_id` 可空，指向父件物料，`ON DELETE NO ACTION`；有父件數量的展開需求才填。
*   `mrp_material_plans`、`mrp_plan_elements`、`mrp_lot_steps`、`mrp_exceptions`、`mrp_results` 與 `order_peggings` 的主鍵由應用按 50 個一組分段領取。
*   `mrp_schedules`: MRP 排程。`factory_id` 可空，資料範圍依工廠過濾。`cron_expression`、`time_zone`（預設 `Asia/Ho_Chi_Minh`）、`enabled`、`planning_horizon_days`、`last_triggered_at`、`last_error_message`。

### 3.7 生產日報 (production_reports / production_report_components)
*   **用途**: 工單產量回饋。過帳後完工入庫，並依組件發料或倒沖。
*   **表頭關鍵欄位**:
    *   `report_no` / `factory_id` / `production_order_id` / `report_date`。
    *   `good_quantity` / `rework_quantity` / `scrap_quantity`。
    *   `product_material_id` / `warehouse_id` / `batch_no` / `unit_id`。
    *   `report_status`: `DRAFT` / `POSTED` / `CANCELLED`。
    *   `defect_reason_code`: 不良原因。
*   **明細關鍵欄位**:
    *   `production_order_component_id`: 對應工單用料行。
    *   `warehouse_id` / `batch_no` / `material_id` / `unit_id`。
    *   `issue_quantity`: 本次發料量。
    *   `requirement_coverage`: 對需求的覆蓋量。

### 3.8 倒沖例外 (production_backflush_exceptions)
*   **用途**: 日報過帳時倒沖庫存不足的待處理列。
*   **關鍵欄位**:
    *   `production_order_id` / `production_report_id` / `production_order_component_id`。
    *   `product_material_id` / `material_id` / `issue_unit_id`。
    *   `missing_quantity`: 短缺數量。
    *   `status`: `PENDING` / `RESOLVED` / `IGNORED`。

## 4. 關鍵選項值建議 (Reference Data)

*   **Factory Order Status (`factory_orders.order_status`)**
    *   `DRAFT`: 草稿 (不跑 MRP)。
    *   `CONFIRMED`: 已確認 (納入 MRP 需求)。
    *   `IN_PROGRESS` / `COMPLETED` / `CLOSED` / `CANCELLED`。
*   **Planned Order Status (`planned_orders.order_status`)**
    *   `PROPOSED`: 系統自動產生。
    *   `FIRMED`: 計劃員已確認，MRP 重跑時不覆蓋。
    *   `CONVERTED`: 已轉為 MO / 委外單。
*   **Production Order Status (`production_orders.order_status`)**
    *   `CREATED`: 建立。
    *   `RELEASED`: 下達 (允許領料)。
    *   `IN_PROGRESS`: 生產中。
    *   `FINISHED`: 完工入庫。
    *   `CLOSED`: 結案 (成本結算)。
    *   `CANCELLED`: 取消。
*   **BOM Status (`bill_of_materials.bom_status`)**
    *   `DRAFT`: 草稿 (初始錄入)。
    *   `APPROVED`: 已核准 (正式生效，供 MRP/工單使用)。
    *   `OBSOLETE`: 已廢棄 (舊版歸檔)。

## 5. 檔案路徑對照表

| 表格名稱 | SQL 定義檔路徑 | 說明 |
| :--- | :--- | :--- |
| **factory_orders** | `sql/schema_tables/PP/factory_orders.sql` | 工廠訂單 (生產需求) |
| **factory_order_items** | `sql/schema_tables/PP/factory_order_items.sql` | 工廠訂單明細 |
| **planned_orders** | `sql/schema_tables/PP/planned_orders.sql` | 計劃訂單 |
| **production_orders** | `sql/schema_tables/PP/production_orders.sql` | 生產工單 (MO) |
| **production_order_components** | `sql/schema_tables/PP/production_order_components.sql` | 工單用料明細 |
| **production_reports** | `sql/schema_tables/PP/production_reports.sql` | 生產日報表頭 |
| **production_report_components** | `sql/schema_tables/PP/production_report_components.sql` | 生產日報用料 |
| **production_backflush_exceptions** | `sql/schema_tables/PP/production_backflush_exceptions.sql` | 倒沖例外 |
| **bill_of_materials** | `sql/schema_tables/PP/bill_of_materials.sql` | BOM 表頭 |
| **bom_items** | `sql/schema_tables/PP/bom_items.sql` | BOM 表身。`substitution_strategy` 預設 `MANUAL` |
| **bom_item_substitutes** | `sql/schema_tables/PP/bom_item_substitutes.sql` | BOM 行替代清單 |
| **production_order_component_substitutes** | `sql/schema_tables/PP/production_order_component_substitutes.sql` | 工單用料替代快照 |
| **mrp_runs** | `sql/schema_tables/PP/mrp_runs.sql` | MRP 執行紀錄 |
| **mrp_results** | `sql/schema_tables/PP/mrp_results.sql` | MRP 計劃建議 |
| **mrp_material_plans** | `sql/schema_tables/PP/mrp_material_plans.sql` | MRP 物料快照 |
| **mrp_plan_elements** | `sql/schema_tables/PP/mrp_plan_elements.sql` | MRP 供需元素 |
| **mrp_lot_steps** | `sql/schema_tables/PP/mrp_lot_steps.sql` | MRP 數量橋 |
| **mrp_exceptions** | `sql/schema_tables/PP/mrp_exceptions.sql` | MRP 例外 |
| **mrp_schedules** | `sql/schema_tables/PP/mrp_schedules.sql` | MRP 排程 |

