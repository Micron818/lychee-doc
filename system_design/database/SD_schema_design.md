# SD (Sales and Distribution) 模組資料庫設計文件

> 欄位以現行資料庫與 `sql/schema_tables` 為準。路徑相對於本檔所在目錄 `system_design/database/`。  
> 客戶啟用狀態欄位為 `active_status`。

## 1. 模組概述
SD 模組負責管理企業的銷售流程，從報價、訂單接收、出貨到開立發票。目前的設計核心為 **銷售訂單 (Sales Orders)**，它串連了 CRM (客戶) 與 MM (庫存) 模組，將客戶需求轉化為內部的物流與生產指令。

## 2. 實體關係圖 (ERD) 概念

以 `sales_orders` (表頭) 與 `sales_order_items` (表身) 為主體：

*   **客戶來源**: 連結 `customers` (SD)，取得交易對象與預設商業條件。
*   **商品內容**: 連結 `materials` (MM)，確認銷售的品項與庫存單位。
*   **出貨執行**: 連結 `deliveries` (交貨單) 與已過帳 `SALES_DELIVERY` 領料，將庫存扣帳。客戶退貨回減已發 / SO 已交。

## 3. 資料表清單與設計備忘

### 3.1.0 客戶資料 (customers)
*   **用途**: 記錄客戶的基本資料、聯絡方式與商業交易條件。
*   **關鍵欄位**:
    *   `code`: 客戶代號，全 Tenant 唯一，作為訂單與發票的識別碼。
    *   `tax_id`: 統一編號/稅號，稅務申報關鍵欄位。
    *   `tax_class_id`: 往來稅分類（FK FI `tax_classes`，`class_scope = PARTNER`），開單判定用。
    *   `currency_option_id`: 預設交易幣別，減少開立訂單時的輸入錯誤。
    *   客戶主檔**不加**付款條件欄；條件在 FI `business_partners.payment_term_id`，客戶頁只讀展示。
    *   信用額度不在客戶主檔；見 FI `business_partners.credit_limit`。
    *   `sales_person_id`: 業務負責人，用於權限劃分 (Row-Level Security) 與業績歸屬。
    *   `customer_type_option_id`: 客戶類型選項。
    *   `active_status`: `ACTIVE` / `INACTIVE`。
*   **設計決策**:
    *   **地址分離**: 分開設計 `address_billing` (發票地址) 與 `address_shipping` (送貨地址)，滿足常見的商業情境。
    *   **聯絡人**: 目前採單一主要聯絡人設計 (`contact_person` 等欄位直接在主表)，若未來需多位聯絡人，可再擴充子表 `customer_contacts`。

### 3.1.1 銷售訂單 (sales_orders / items)
*   **用途**: 記錄訂單的總體資訊與明細。
*   **關鍵欄位**:
    *   `customer_po_no`: 客戶採購單號，B2B 對帳關鍵。
    *   `customer_po_date`: 客戶採購日期，必填。已有訂單回填為訂單日期。
    *   `currency_option_id` & `exchange_rate`: 記錄接單匯率快照，鎖定營收金額。預設來自 BASIS `exchange_rates`（`rate_date <= order_date`），允許覆寫；主檔變更不回溯已存訂單。
    *   `payment_term_id`: 付款條件（FK `fi_payment_terms`；保存必填）。選客戶時帶出 BP 條件。
    *   `shipping_address`: 獨立儲存送貨地址 (Snapshot)，不隨客戶主檔變動而改變歷史訂單。
    *   `company_id`: 銷售公司（抬頭／公司代碼）。
    *   `order_no` / `order_status`: 單號與狀態。狀態為 `DRAFT` / `CONFIRMED` / `DELIVERED` / `CLOSED` / `CANCELLED`。
    *   `customer_name`: 客戶名稱快照。
    *   明細：`item_no`、`customer_order_no`、`delivered_quantity`、`allocated_quantity`（已轉 FO 量）、`tax_code_id` / `tax_rate`、`order_status`。
    *   `expected_delivery_date`: 明細層級的預計交貨日，支援分批交貨。

### 3.1.2 預告訂單 (sales_forecasts / items)
*   **用途**: 客戶可滾動的計劃需求（預告訂單 / `SALES_FORECAST`）。確認後可匯入 FO；正式 SO 確認時按公司+客戶+物料+桶消耗，並接管已轉 FO 量。**不進 MRP 種子，不能交貨/開票**。
*   **關鍵欄位**:
    *   頭：`company_id`、`customer_id`、`version`、`bucket_type`（DAY/WEEK/MONTH）、`forecast_status`（DRAFT/ACTIVE/CLOSED/CANCELLED）、`supersedes_id`。
    *   行：`required_date`、服務端歸一化 `bucket_date`、`forecast_quantity`、`allocated_quantity`（仍掛在預告上的 FO）、`consumed_quantity`（已被 SO 吃掉）。
    *   開量：`open_to_allocate = forecast − allocated − consumed`；`CHECK allocated + consumed <= forecast`。
*   **設計決策**:
    *   同一 `(tenant, company, customer)` 最多一張 ACTIVE；確認新版本同事務關舊單並寫 `supersedes_id`。關單不要求開量歸零，未轉開量作廢，`allocated` 保留供換版接管。
    *   Pegging：`SALES_FORECAST → FACTORY_ORDER` / `SALES_FORECAST → SALES_ORDER`；接管後 FO 上游改為 `SALES_ORDER`，FO `source_type` 仍為誕生時的 `FORECAST`。
    *   單號 `SFO`；菜單 `/sd/sales-forecasts`，`SD04`，排序 4015。

### 3.2 交貨單 (deliveries / items)
*   **用途**: 物流單位執行的出庫指令。銷售出庫過帳回寫 `issued_quantity`；客戶退貨過帳以 `issueCallback(−txn)` 回減已發，並回減 SO `delivered_quantity`。
*   **關鍵欄位**:
    *   表頭：`factory_id`、`delivery_no`、`delivery_type`（`NORMAL` / `RETURN` / `SAMPLE`）、`status`（`DRAFT` / `RELEASED` / `DELIVERED` / `CANCELLED`）、`invoice_status`（`UNINVOICED` / `PARTIALLY_INVOICED` / `FULLY_INVOICED`）。
    *   `source_doc_*`: 連結回訂單明細，追蹤交貨進度 (Fulfillment Rate)。明細 `source_doc_type` 註解為 `SALES_ORDER` / `RETURN_PO` / `TRANSFER_ORDER` / `OTHER`。
    *   `issued_quantity`: 已過帳銷售出庫單據單位淨額（含客戶退貨回減）。
    *   `invoiced_quantity`: AR 占用（含草稿）。可開票 = `issued − invoiced`。
    *   `invoice_status`: 明細開票狀態，取值同表頭。
    *   `returned_quantity`: 已過帳客戶退貨單據單位合計（審計列）。不刷新 `invoice_status`。
    *   `tracking_number`: 物流單號，供客戶查詢貨態。
    *   明細雙單位：`transaction_unit_id` / `transaction_quantity`、`base_unit_id` / `base_quantity`；稅碼快照 `tax_code_id` / `tax_rate`。

## 4. 關鍵選項值建議 (Reference Data)

*   **SO Status (`sales_orders.order_status` / `sales_order_items.order_status`)**
    *   `DRAFT`: 草稿。
    *   `CONFIRMED`: 已確認 (準備出貨)。
    *   `DELIVERED`: 已全數出貨。
    *   `CLOSED`: 結案。
    *   `CANCELLED`: 取消。
*   **Delivery Status (`deliveries.status`)**
    *   `DRAFT`: 草稿。
    *   `RELEASED`: 已下達。
    *   `DELIVERED`: 已交貨。
    *   `CANCELLED`: 取消。

## 5. 檔案路徑對照表

| 表格名稱 | SQL 定義檔路徑 | 說明 |
| :--- | :--- | :--- |
| **customers** | `sql/schema_tables/SD/customers.sql` | 客戶主檔 |
| **sales_orders** | `sql/schema_tables/SD/sales_orders.sql` | 訂單表頭 |
| **sales_order_items** | `sql/schema_tables/SD/sales_order_items.sql` | 訂單明細 |
| **sales_forecasts** | `sql/schema_tables/SD/sales_forecasts.sql` | 預告訂單表頭 |
| **sales_forecast_items** | `sql/schema_tables/SD/sales_forecast_items.sql` | 預告訂單明細 |
| **deliveries** | `sql/schema_tables/SD/deliveries.sql` | 交貨單表頭 |
| **delivery_items** | `sql/schema_tables/SD/delivery_items.sql` | 交貨單明細 |
