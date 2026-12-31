# QM (Quality Management) 模組資料庫設計文件

> 欄位以 `sql/schema_tables/QM` 與現行資料庫為準。路徑相對於本檔所在目錄 `system_design/database/`。  
> 資料表由 `v2/2026/1231-001-qm-drop-legacy-and-create-schema.sql` 重建；約束與取號規則由 `1231-003-qm-doc-rule-and-constraints.sql` 補齊。

## 1. 模組概述
QM 模組負責管理企業的品質檢驗流程，包含進料檢驗 (IQC)、製程檢驗 (IPQC) 與成品出貨檢驗 (OQC/FQC)。此模組與 MM (物料)、SCM (採購收貨) 與 PP (生產) 緊密整合。

固定業務語義（檢驗類型、特性資料型態、檢驗單狀態、處置動作、判定結果）使用 `varchar` + Java Enum，不再走 `option_values`。主檔啟停使用 `active_status`。

## 2. 實體關係圖 (ERD) 概念

核心為 **檢驗單 (Inspection Order)** 與 **檢驗計畫 (Inspection Plan)**：

*   **檢驗特性 (Characteristics)**: `inspection_characteristics` 定義要檢測的項目 (如長度、重量、顏色)，租戶級共享。
*   **檢驗計畫 (Plans)**: `inspection_plans` 與 `inspection_plan_items` 定義特定工廠、物料需要進行哪些檢驗項目，以及其合格標準 (規格上下限)。
*   **檢驗單 (Orders)**: `inspection_orders` 是實際的檢驗任務，通常由收貨或生產完工觸發。
*   **檢驗結果 (Results)**: `inspection_results` 記錄每個項目、每個樣本的實測值、規格快照與判定結果。
*   **處置明細 (Decisions)**: `inspection_decisions` 支援同一檢驗單部分允收、部分特採、部分拒收、部分報廢。

```
inspection_characteristics
        ▲
        │
inspection_plans ── inspection_plan_items
        ▲                    ▲
        │                    │
inspection_orders ── inspection_results
        │
        └── inspection_decisions
```

## 3. 資料表清單與設計備忘

### 3.1 檢驗特性 (inspection_characteristics)
*   **用途**: 檢驗參數主檔，租戶級共享，不綁工廠。
*   **關鍵欄位**:
    *   `code` / `name`: `(tenant_id, code)` 唯一。
    *   `data_type`: `NUMERIC` / `BOOLEAN` / `TEXT`。
    *   `uom_id`: 檢驗單位的度量衡 (如 cm, kg)，可空。
    *   `active_status`: `ACTIVE` / `INACTIVE`。

### 3.2 檢驗計畫 (inspection_plans)
*   **用途**: 工廠級物料檢驗規範 (Header)。
*   **關鍵欄位**:
    *   `factory_id`: 工廠（資料範圍維度）。
    *   `code`: `(tenant_id, code)` 唯一。
    *   `material_id`: 關聯物料。
    *   `inspection_type`: `INCOMING` / `IN_PROCESS` / `FINAL` / `OUTGOING`。
    *   `version`: 計畫版本，預設 `1.0`。
    *   `valid_from` / `valid_to`: 計畫有效期。
    *   `sampling_note`: 抽樣標準說明。
    *   `active_status`: `ACTIVE` / `INACTIVE`。
*   **唯一約束**: `(tenant_id, factory_id, material_id, inspection_type, version)`。
*   **校驗約束**: `valid_to IS NULL OR valid_to >= valid_from`。

### 3.3 檢驗計畫明細 (inspection_plan_items)
*   **用途**: 定義該計畫下的具體檢驗項目與規格。
*   **關鍵欄位**:
    *   `inspection_plan_id` / `inspection_characteristic_id` / `item_no`。
    *   `upper_limit` / `lower_limit`: 規格上下限 (USL/LSL)。
    *   `target_value`: 目標值。
    *   `text_value_expected`: 預期文字結果 (如 `PASS`, `RED`)。
    *   `is_mandatory`: 是否必檢，預設 true。
*   **唯一約束**: `(tenant_id, inspection_plan_id, item_no)`；`(tenant_id, inspection_plan_id, inspection_characteristic_id)`。
*   **校驗約束**: 上下限皆有值時須滿足 `lower_limit <= upper_limit`。

### 3.4 檢驗單 (inspection_orders)
*   **用途**: 檢驗執行單據。
*   **關鍵欄位**:
    *   `code`: `(tenant_id, code)` 唯一；單號前綴 `IQ`。
    *   `factory_id` / `warehouse_id`: 工廠必填；IQC/FQC 倉庫必填，IPQC 可空。
    *   `inspection_type` / `material_id` / `batch_no` / `base_unit_id`。
    *   `quantity`: 送檢數量（基本單位）。
    *   `sample_size`: 抽樣數量。
    *   `source_doc_type` / `source_doc_id` / `source_doc_no` / `source_doc_item_id` / `source_doc_item_no`: 行級來源追溯。
    *   `status`: `DRAFT` / `POSTED` / `REVERSED`。
    *   `overall_result`: `PENDING` / `PASSED` / `FAILED`。
    *   `usage_decision`: 匯總處置結果；混合處置時可依明細展示。
    *   `inspector_id` / `decided_by` / `decided_at`。
*   **校驗約束**: `quantity > 0`。
*   **部分唯一索引**: 同一來源明細在非 `REVERSED` 狀態下只能有一張有效檢驗單。

### 3.5 檢驗結果 (inspection_results)
*   **用途**: 記錄實測數據，支援多樣本與規格快照。
*   **關鍵欄位**:
    *   `inspection_order_id` / `inspection_plan_item_id` / `inspection_characteristic_id`。
    *   `item_no` / `sample_no`。
    *   `data_type` 與 `target_value` / `lower_limit` / `upper_limit` / `text_value_expected` / `is_mandatory`: 檢驗當時規格快照。
    *   `measured_value` / `boolean_value` / `text_value`: 實測值。
    *   `is_passed`: 單項判定結果；未錄入時允許 `NULL`。
    *   `defect_code`: 不良代碼（預留，後續可接主檔）。
*   **唯一約束**: `(tenant_id, inspection_order_id, inspection_characteristic_id, sample_no)`；`(tenant_id, inspection_order_id, item_no)`。

### 3.6 處置明細 (inspection_decisions)
*   **用途**: 同一檢驗單的數量處置明細。
*   **關鍵欄位**:
    *   `usage_decision`: `ACCEPT` / `CONCESSION` / `REJECT` / `SCRAP`。
    *   `quantity`: 處置數量，必須大於 0；過帳時合計須等於送檢數量。
    *   `from_stock_type`: 固定 `INSPECTION`。
    *   `to_stock_type`: `ACCEPT`/`CONCESSION` → `UNRESTRICTED`；`REJECT`/`SCRAP` → `BLOCKED`。
    *   `target_warehouse_id`: 空表示同倉轉桶；非空表示移至同工廠指定倉。
    *   `defect_code` / `remarks`。
*   **唯一約束**: `(tenant_id, inspection_order_id, item_no)`。

## 4. 列舉值 (Enums)

以下固定語義由後端 Enum 匯出，不再使用 `option_values`：

### 4.1 檢驗類型 (InspectionType)
*   `INCOMING` (進料檢驗 IQC)
*   `IN_PROCESS` (製程檢驗 IPQC)
*   `FINAL` (成品檢驗 FQC)
*   `OUTGOING` (出貨檢驗 OQC)

### 4.2 資料型態 (InspectionDataType)
*   `NUMERIC`, `BOOLEAN`, `TEXT`

### 4.3 檢驗單狀態 (InspectionOrderStatus)
*   `DRAFT`, `POSTED`, `REVERSED`

### 4.4 來源單據類型 (InspectionSourceDocType)
*   `GOODS_RECEIPT_ITEM`, `PRODUCTION_REPORT`, `PRODUCTION_ORDER`, `DELIVERY_ITEM`, `MANUAL`

### 4.5 使用決策 (UsageDecision)
*   `ACCEPT` (允收)
*   `CONCESSION` (特採)
*   `REJECT` (拒收)
*   `SCRAP` (報廢)

### 4.6 匯總判定 (InspectionOverallResult)
*   `PENDING`, `PASSED`, `FAILED`

主檔啟停複用 `ActiveStatus`（`ACTIVE`, `INACTIVE`）。庫存桶複用 `StockType`（`UNRESTRICTED`, `INSPECTION`, `BLOCKED`）。

## 5. 檔案路徑對照

| 資料表 | SQL 檔案路徑 |
| :--- | :--- |
| inspection_characteristics | `sql/schema_tables/QM/inspection_characteristics.sql` |
| inspection_plans | `sql/schema_tables/QM/inspection_plans.sql` |
| inspection_plan_items | `sql/schema_tables/QM/inspection_plan_items.sql` |
| inspection_orders | `sql/schema_tables/QM/inspection_orders.sql` |
| inspection_results | `sql/schema_tables/QM/inspection_results.sql` |
| inspection_decisions | `sql/schema_tables/QM/inspection_decisions.sql` |
