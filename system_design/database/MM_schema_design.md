# MM (Material Management) 模組資料庫設計文件

> 欄位以現行資料庫與 `sql/schema_tables` 為準。路徑相對於本檔所在目錄 `system_design/database/`。  
> 主檔啟用狀態欄位為 `active_status`。  
> `product_size_group_items` 的 DDL 寫在 `product_size_groups.sql` 同一檔。

## 1. 模組概述
MM 模組負責管理系統中所有的物料主檔資料，包含分類、屬性、單位以及物料本身的定義。此模組為 ERP 系統的核心基礎，支援 PP (生產)、SCM (供應鏈)、SD (銷售) 等其他模組運作。

## 2. 實體關係圖 (ERD) 概念

核心以 `materials` (物料主檔) 為中心，向外關聯至各屬性表：

*   **分類架構**: `material_categories` (樹狀結構，含編碼策略)
*   **屬性定義**: `material_types` (類型控制), `material_units` (計量單位)
*   **財務評估類**: `materials.valuation_class_id` → FI `valuation_classes`；類型允許範圍見 `material_type_valuation_classes`
*   **稅分類**: `materials.tax_class_id` → FI `tax_classes`（`class_scope = MATERIAL`），開單判定用，不是稅碼 FK
*   **產品變體**: `product_models` (型體), `colors` (顏色), `product_sizes` (尺碼), `product_size_groups` / `product_size_group_items`
*   **款色碼**: `product_model_colors`、`product_model_size_codes`
*   **單位換算**: `material_unit_conversions` (物料級)、`standard_unit_conversions` (標準單位)
*   **工廠屬性**: `material_factories`（收發倉、批號、倒沖、容差、IQC/FQC 檢驗開關）
*   **圖檔**: `material_images`、`product_model_images`

## 3. 資料表清單與設計備忘

### 3.1 物料主檔 (materials)
*   **用途**: 系統中最小庫存管理單位 (SKU) 的唯一定義。
*   **關鍵欄位**:
    *   `code`: 物料編號，全 Tenant 唯一。
    *   `material_category_id`: 所屬分類，必填。
    *   `material_type_id`: 決定是否可銷售/採購/生產。
    *   `valuation_class_id`: 評估類（FK FI `valuation_classes`）。
    *   `tax_class_id`: 物料稅分類（FK FI `tax_classes`，`class_scope = MATERIAL`）。
    *   `product_model_id` / `color_id` / `product_size_id`: 變體維度。有顏色時 `(tenant_id, product_model_id, color_id, product_size_id)` 唯一；無顏色時 `(tenant_id, product_model_id, product_size_id)` 唯一。現行唯一索引另要求 `is_fashion_variant = true`。
    *   `is_fashion_variant`: 物化標記，表示所屬分類是否生效 `FASHION_VARIANT` 變體策略，供變體子系統索引與查詢分流。
    *   `base_unit_id`: **庫存計價單位**。所有庫存異動與成本計算的基準。
    *   `purchase_unit_id`: **預設採購單位**。例如：庫存管「個」，但向供應商買「箱」。
    *   `sales_unit_id`: **預設銷售單位**。
    *   `is_unlimited_over_receipt` / `over_receipt_tolerance`: 超收控制預設，單據行可覆寫。
    *   `low_level_code`: MRP 低階碼。
    *   `active_status`: `ACTIVE` / `INACTIVE`。

### 3.2 單位換算 (material_unit_conversions)
*   **用途**: 定義物料在不同單位間的換算規則。
*   **關鍵欄位**:
    *   `unit_id`: 替代單位 (如 Box)。
    *   `to_base_unit_id`: 目標基本單位 (如 PCS)。
    *   `conversion_rate`: 換算率。公式：`基本單位數量 = 替代單位數量 * 換算率`。
*   **設計決策**:
    *   支援「一物多單位」，解決進貨 (箱)、庫存 (個)、出貨 (打) 單位不一致的問題。

### 3.3 標準單位換算 (standard_unit_conversions)
*   **用途**: 不綁物料的標準單位換算（例如 kg ↔ g）。
*   **關鍵欄位**: `unit_id`、`to_base_unit_id`、`conversion_rate`。
*   **唯一約束**: `(tenant_id, unit_id)`。

### 3.4 物料分類 (material_categories)
*   **用途**: 定義物料的階層式分類 (大類 > 中類 > 小類)。
*   **特性**: 使用 `parent_id` 實作無限層級樹狀結構。`level` 記錄層級。
*   **編碼策略**:
    *   `code_strategy`: `FASHION_VARIANT`（款色碼變體）、`SEQUENTIAL`（序列流水號）、`MANUAL`（手工輸入）。空則繼承父分類。
    *   `code_prefix`: 自訂前綴；空則用分類自身 `code`。
    *   `seq_length`: 流水號寬度 2～10；空則向上繼承，全鏈皆空時系統預設 5。
    *   `date_format`: 可選日期遮罩（如 `yyMM`）。主資料建議留空。
    *   `is_seq_shared`: 是否與上級號池屬主共用流水號池。根分類不可為 true。
*   **關鍵欄位**: `active_status`。

### 3.5 物料類型 (material_types)
*   **用途**: 定義物料的業務屬性 (是否庫存/採購/銷售/自製)。
*   **關鍵欄位**: `is_inventoried`、`is_purchased`、`is_sold`、`is_manufactured`、`active_status`。
*   **設計決策**: 執行期存貨判定只認 FI `valuation_classes.is_inventoried`；`material_types.is_inventoried` 僅約束類型↔評估類映射必須同值。

### 3.6 物料類型評估類 (material_type_valuation_classes)
*   **用途**: 某物料類型允許使用的評估類清單。
*   **關鍵欄位**: `material_type_id`、`valuation_class_id`、`is_default`。
*   **唯一約束**: `(tenant_id, material_type_id, valuation_class_id)`。同一類型最多一個 `is_default = true`。

### 3.7 計量單位 (material_units)
*   **用途**: 計量單位主檔。
*   **關鍵欄位**: `code`、`name`、`active_status`。

### 3.8 工廠物料屬性 (material_factories)
*   **用途**: 物料在特定工廠的倉儲與生產屬性。預設供應商不放在本表，見 SCM `material_suppliers`。
*   **關鍵欄位**:
    *   `receiving_warehouse_id` / `issue_warehouse_id`: 預設收貨倉、發料倉。
    *   `is_batch_mandatory`: 是否強制批號。
    *   `is_backflush`: 是否倒沖。
    *   `is_iqc_required` / `is_fqc_required`: 工廠級進料 / 成品檢驗開關，預設 `false`。
    *   `under_issue_tolerance` / `under_delivery_tolerance`: 短發、短交容差。
*   **唯一約束**: `(tenant_id, factory_id, material_id)`。

### 3.9 物料圖檔 (material_images)
*   **用途**: SKU 級圖檔。
*   **關鍵欄位**: `material_id`、`file_path`、`file_name`、`file_size`、`is_primary`。

### 3.10 型體 / 顏色 / 尺碼
*   **product_models**: 款號主檔。`code` 租戶唯一；`size_group_id` 指向尺碼組；`active_status`。
*   **colors**: 顏色主檔。`code`、`name`、`hex_code`、`active_status`。
*   **product_sizes**: 尺碼主檔。`code`、`name`、`sequence`、`active_status`。
*   **product_size_groups**: 尺碼組。`code` 租戶唯一；`active_status`。
*   **product_size_group_items**: 尺碼組明細。`size_group_id` + `product_size_id` + `sequence`。唯一約束 `(tenant_id, size_group_id, product_size_id)`。

### 3.11 款色與尺碼編碼
*   **product_model_colors**: 款號下的顏色與 3 碼 `sku_code`。唯一約束 `(tenant_id, product_model_id, color_id)`。
*   **product_model_size_codes**: 款號（可選顏色）+ 尺碼對應 2 碼 `sku_code`。CHECK：`sku_code` 為 `01`～`99`。
*   **product_model_images**: 款色產品圖。按 `(款號, 顏色)` 共享，不分尺碼；`color_id` 空表示本款不分色。與 `materials.is_fashion_variant` 無關。

## 4. 關鍵選項值建議 (Reference Data)

*   **Active Status (啟用狀態)** — 現行主檔使用 `active_status`，不再走 `status_option_id`
    *   `ACTIVE`: 啟用中。
    *   `INACTIVE`: 停用。

## 5. 檔案路徑對照

| 資料表 | SQL 檔案路徑 |
| :--- | :--- |
| materials | `sql/schema_tables/MM/materials.sql` |
| material_categories | `sql/schema_tables/MM/material_categories.sql` |
| material_types | `sql/schema_tables/MM/material_types.sql` |
| material_type_valuation_classes | `sql/schema_tables/MM/material_type_valuation_classes.sql` |
| material_units | `sql/schema_tables/MM/material_units.sql` |
| material_unit_conversions | `sql/schema_tables/MM/material_unit_conversions.sql` |
| standard_unit_conversions | `sql/schema_tables/MM/standard_unit_conversions.sql` |
| material_factories | `sql/schema_tables/MM/material_factories.sql` |
| material_images | `sql/schema_tables/MM/material_images.sql` |
| product_models | `sql/schema_tables/MM/product_models.sql` |
| product_model_colors | `sql/schema_tables/MM/product_model_colors.sql` |
| product_model_size_codes | `sql/schema_tables/MM/product_model_size_codes.sql` |
| product_model_images | `sql/schema_tables/MM/product_model_images.sql` |
| colors | `sql/schema_tables/MM/colors.sql` |
| product_sizes | `sql/schema_tables/MM/product_sizes.sql` |
| product_size_groups | `sql/schema_tables/MM/product_size_groups.sql` |
| product_size_group_items | `sql/schema_tables/MM/product_size_groups.sql`（與尺碼組同一檔） |
