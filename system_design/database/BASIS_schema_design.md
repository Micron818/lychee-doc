# BASIS (System Basis) 模組資料庫設計文件

> 欄位以現行資料庫與 `sql/schema_tables` 為準。路徑相對於本檔所在目錄 `system_design/database/`。  
> 公司、工廠、部門的啟用狀態欄位為 `active_status`。

## 1. 模組概述
BASIS 模組定義企業的實體組織架構 (Organizational Structure)，如公司 (Company)、工廠 (Factory)、部門 (Department)，以及跨模組共用的基礎主檔（匯率、單號規則、MRP 參數、供需溯源、操作記錄）。
註：系統基礎架構如多租戶 (Tenants)、使用者 (Users) 與通用選項 (Option Values) 由 **ADM 模組** 管理。幣別代碼屬 ADM `option_values`（`CURRENCY`）；公司本位幣與日匯率屬 BASIS。

## 2. 實體關係圖 (ERD) 概念

核心為 **公司 (Companies)**、**工廠 (Factories)** 與 **部門 (Departments)**：

*   **公司 (Companies)**: 代表法律實體 (Legal Entity)，負責財務報表產出。
*   **工廠 (Factories)**: 代表生產或營運據點，歸屬於特定公司。
*   **部門 (Departments)**: 公司內的組織樹，同時作為成本中心。
*   **匯率 (Exchange Rates)**: 公司級日匯率主檔，供 SD / SCM / WM / FI 開單時帶出預設匯率。單據表頭 `exchange_rate` 仍為快照，過帳後凍結。

```
companies.local_currency_id ──► option_values (CURRENCY)
        │
        ├── company_texts.company_id   (name / address in locales other than source_locale)
        ├── factories.company_id
        ├── departments.company_id
        └── exchange_rates.company_id
                ├── from_currency_id ──► option_values (CURRENCY)
                └── to_currency_id   ──► option_values (CURRENCY)  (= companies.local_currency_id)
```

## 3. 資料表清單與設計備忘

### 3.1 公司 (companies)
*   **用途**: 法律實體 (Legal Entity)。
*   **關鍵欄位**:
    *   `code`: 公司統編或代碼。
    *   `local_currency_id`: 本位幣（FK `option_values`）。現況預設 VND。
    *   `default_payment_term_id`: 公司默認付款條件（FK `fi_payment_terms`，必須 `BOTH`）。僅新建業務伙伴帶出，不作為發票兜底。
    *   `source_locale`: 名稱、地址的源語言。取值 `en`、`zh_CN`、`vi`。非空，默認 `en`。已有公司在遷移時寫成 `en`。更改該欄只改變主表文字被認定的語種，不搬動文字，也不寫入文本表。
    *   `country_code`: 稅務判定用國家碼，預設 `VN`。
    *   `logo_file_path` / `logo_file_name`: 單據列印用公司標誌。
    *   `parent_id` / `level`: 公司樹。
    *   `active_status`: `ACTIVE` / `INACTIVE`。
    *   列表、排序、模糊查詢、公司下拉和 `BasisCacheService` 仍只讀主表 `name`、`address`，不隨界面語言切換。

### 3.2 工廠 (factories)
*   **用途**: 生產或營運據點。
*   **關鍵欄位**:
    *   `company_id`: 所屬公司。
    *   `code`: `(tenant_id, company_id, code)` 唯一。
    *   `active_status`: 啟用狀態。

### 3.3 部門 (departments)
*   **用途**: 定義企業的組織結構樹，同時作為「行政單位」與「成本中心 (Cost Center)」的基礎。
*   **關鍵欄位**:
    *   `company_id`: 所屬公司。`(tenant_id, company_id, code)` 唯一。
    *   `parent_id`: 支援無限層級的樹狀結構 (如: 總經理室 -> 研發處 -> 軟體部)。
    *   `manager_id`: 部門主管，連結至 `users` 表。用於未來的簽核流程路由判斷。刪除使用者時 `ON DELETE SET NULL`。
    *   `active_status`: 啟用狀態。
*   **設計決策**:
    *   **成本中心邏輯**: 本系統採「簡易模式」，直接以部門作為成本歸屬對象。當 WM 模組進行領料時，直接關聯此表。

### 3.4 匯率 (exchange_rates)
*   **用途**: 維護公司每日「原幣 → 本位幣」會計匯率，作為各作業 `exchange_rate` 的預設來源。
*   **折算語意（必須與單據一致）**: 直接標價，`本幣金額 = 原幣金額 × rate`。USD→VND 存 `25450`，不存倒數。
*   **關鍵欄位**:
    *   `company_id`: 歸屬公司（匯率與本位幣均為公司級）。
    *   `from_currency_id` / `to_currency_id`: 原幣與本幣；`to_currency_id` 必須等於該公司 `local_currency_id`；同幣別不建檔（系統固定匯率 1）。
    *   `rate_date`: 生效日。查詢取 `rate_date <= 單據日` 的最近一筆。
    *   `rate_type`: `STANDARD`（開單預設，第一期使用）；`CLOSING`（期末重估，預留）。
    *   `rate`: `numeric(18,6)`，必須 > 0。
*   **唯一約束**: `(tenant_id, company_id, from_currency_id, to_currency_id, rate_type, rate_date)`。
*   **設計決策**:
    *   單據不 FK 本表；歷史金額以單據快照為準，主檔變更不回溯。
    *   下游轉單（GR←PO、AP←GR）複製來源快照，不重查主檔。
    *   開單允許覆寫帶出的匯率。外幣找不到匯率時不得靜默為 1。
    *   只存單向（原幣→本幣），不存反向匯率。
    *   `STANDARD` 可由排程寫入 Vietcombank USD 轉帳價（insert-only）；該日該公司已有列則不覆蓋；人工維護頁面仍可新增／修改。

### 3.5 公司文本 (company_texts)
*   **用途**: 存放公司名稱、地址在源語言以外的譯文。每種主檔各自一張文本表，不使用通用翻譯表。
*   **關鍵欄位**:
    *   `company_id`: 所屬公司。
    *   `locale`: `en`、`zh_CN`、`vi`，且不得等於該公司的 `source_locale`（應用校驗）。
    *   `name`: 必填。`address` 可空；空白視為該欄沒有譯文。
*   **唯一約束**: `(tenant_id, company_id, locale)`。另有索引 `ix_company_texts_company (company_id)`，不再另建 `(tenant_id, company_id)` 索引。
*   **外鍵**: `tenant`、`company`、`created_by`、`updated_by` 均為 `NO ACTION`。刪除公司前由應用先刪文本行，包含子級公司。

### 3.6 操作記錄 (operation_logs)
*   **用途**: 記下使用者在界面上發起、並且事務已提交的單據狀態動作，包含草稿整單刪除。盤點的完成盤點、退回繼續盤點記在抬頭。不記字段修改、明細增刪改、內部回寫，也不記盤點的生成明細、帶入帳面數量、列印與行內改數，也不提供跨單據檢索。
*   **不增列**: 沿用現有欄位。操作人用審計欄 `created_by`（系統任務用戶 id 為 0 時留空，界面顯示「系統」）。`note` 可空；有內容時只存消息 key，查詢時按請求語言解析。`operation_type` 以字符串保存全部枚舉值，可空定義不改，實體維持 `nullable = false`。
*   **索引**:
    *   `idx_operation_logs (tenant_id, document_type, document_no)`：原有，保留。
    *   `idx_operation_logs_document (tenant_id, document_type, document_id, created_at DESC)`：單據詳情按類型與 id 倒序查詢。

### 3.7 MRP 參數 (mrp_parameters)
*   **用途**: 工廠／物料級 MRP 批量與提前期參數。解析順序由應用決定（物料+工廠 → 工廠 → 物料 → 租戶預設）。
*   **關鍵欄位**:
    *   `factory_id` / `material_id`: 皆可空，用來表達不同層級的參數列。
    *   `lot_sizing_procedure`: 批量規則。
    *   `min_lot_size` / `max_lot_size` / `rounding_value` / `fixed_lot_size` / `period_days`。
    *   `lead_time_days`: `numeric(10,2)`。
    *   `safety_stock_quantity`: 安全庫存。
*   **唯一約束**: `(tenant_id, factory_id, material_id)`。
*   **設計決策**: SCM `material_suppliers.lead_time_days` 僅展示參考；MRP 提前期仍讀本表。

### 3.8 供需溯源 (order_peggings)
*   **用途**: 跨模組供需對應。`demand_id` / `supply_id` 均為**明細 id**（或結果列 id），不是表頭 id。
*   **關鍵欄位**:
    *   `material_id`: 對應物料。
    *   `demand_type` / `supply_type`: `SALES_ORDER`、`SALES_FORECAST`、`FACTORY_ORDER`、`MRP_RESULT`、`PLANNED_ORDER`、`PRODUCTION_ORDER`、`PURCHASE_REQUISITION`、`PURCHASE_ORDER`、`GOODS_RECEIPT`、`OUTSOURCE_ORDER`。
    *   `pegged_quantity`: 對應數量。
*   **唯一約束**: `(tenant_id, material_id, demand_type, demand_id, supply_type, supply_id)`。
*   **設計決策**:
    *   主鍵由應用按 50 個一組分段領取（`order_peggings_id_seq INCREMENT BY 50`）。
    *   業務單據不加 `source_mrp_result_id`、`source_pr_item_id` 這類直連欄。

### 3.9 單號規則 (sys_doc_rule)
*   **用途**: 各單據類型的編號規則與明細項次規則。
*   **關鍵欄位**:
    *   `rule_code`: 規則碼，`(tenant_id, rule_code)` 唯一。
    *   `prefix` / `date_format` / `seq_length` / `reset_type`。
    *   `item_first_no`: 明細項次起始號碼，預設 10。
    *   `item_step`: 明細項次遞增步長，預設 10。
    *   `is_item_manual_edit`: 是否允許前端手動修改項次（插單）。

### 3.10 單號流水 (sys_doc_sequence)
*   **用途**: 依 `seq_key` 保存目前流水值。主資料分類號池也走此表。
*   **關鍵欄位**: `seq_key`、`current_value`。
*   **唯一約束**: `(tenant_id, seq_key)`。
*   **設計決策**: 本表無審計欄。

### 3.11 匯入／匯出作業 (import_jobs, export_jobs)
*   **用途**: 報表中心的非同步匯入、匯出作業。
*   **export_jobs 關鍵欄位**: `job_type`、`status`、`query_params` / `query_sort`（jsonb）、`locale`、產出檔 `file_name` / `file_path` / `file_size`、`total_rows`、`error_message`、`execution_time_ms`、`expires_at`。
*   **import_jobs 關鍵欄位**: `job_type`、`status`、`options_json`、來源檔與錯誤報告檔路徑、`total_rows` / `success_rows` / `failed_rows`、`expires_at`。

## 4. 檔案路徑對照

| 資料表 | SQL 檔案路徑 |
| :--- | :--- |
| companies | `sql/schema_tables/BASIS/companies.sql` |
| company_texts | `sql/schema_tables/BASIS/company_texts.sql` |
| factories | `sql/schema_tables/BASIS/factories.sql` |
| departments | `sql/schema_tables/BASIS/departments.sql` |
| exchange_rates | `sql/schema_tables/BASIS/exchange_rates.sql` |
| operation_logs | `sql/schema_tables/BASIS/operation_logs.sql` |
| mrp_parameters | `sql/schema_tables/BASIS/mrp_parameters.sql` |
| order_peggings | `sql/schema_tables/BASIS/order_peggings.sql` |
| sys_doc_rule | `sql/schema_tables/BASIS/sys_doc_rule.sql` |
| sys_doc_sequence | `sql/schema_tables/BASIS/sys_doc_sequence.sql` |
| export_jobs | `sql/schema_tables/BASIS/export_jobs.sql` |
| import_jobs | `sql/schema_tables/BASIS/import_jobs.sql` |
