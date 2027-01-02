# WM (Warehouse Management) 模組資料庫設計文件

> 欄位以現行資料庫為準。路徑相對於本檔所在目錄 `system_design/database/`。

## 1. 模組概述
WM 模組負責管理企業的庫存與物流作業。核心功能包含 **倉庫定義 (Warehouses)** 以及各類型的 **庫存異動 (Stock Transactions)**。
在 Lychee ERP 的架構中，庫存異動分散於各業務模組觸發（如 SCM 收貨、PP 完工入庫、SD 出貨），而 WM 模組本身則負責處理 **內部領用 (Internal Issues)**、**退料 (Issue Return)**、**調撥 (Transfer)** 與 **盤點 (Stocktaking)** 等庫存專屬作業。

所有數量增減最終寫入 `stock_transactions`（流水帳，Source of Truth），並同步更新 `stock_on_hand`（即時庫存）。

## 2. 實體關係圖 (ERD) 概念

以 `warehouses` 為物理儲存中心，透過不同單據進行數量增減：

*   **入庫 (Inbound)**: 由 `goods_receipts` 觸發。涵蓋採購收貨、生產完工入庫、雜項入庫、託外收回等。
*   **出庫 (Outbound - Sales)**: 由 SD 模組的 `deliveries` + 已過帳 `SALES_DELIVERY` 領料觸發（銷售出貨）。
*   **出庫 (Outbound - Internal)**: 由 WM 模組的 `stock_issues` 觸發（生產領料、部門領用、報廢、樣品）。
*   **退料入庫 (Issue Return)**: 由 `stock_issue_returns` 觸發。僅沖回內部領料，不是客戶退貨或採購退貨。
*   **採購退貨出庫 (Purchase Return)**: 由 `purchase_returns` 觸發。僅沖回已過帳採購收貨，不是領料退料或客戶退貨。
*   **客戶退貨入庫 (Customer Return)**: 由 `customer_returns` 觸發。僅沖回已過帳 `SALES_DELIVERY` 領料，不是收貨、不是退料、不是採購退貨。
*   **調撥 (Transfer)**: 由 `stock_transfers` 觸發。`INTERNAL` 為倉間調撥；`OUTSOURCE` 為委外相關移倉。
*   **盤點 (Physical Inventory)**: 由 `physical_inventories` 觸發。過帳後寫入 `ADJUSTMENT` 流水。
*   **庫存帳**: `stock_on_hand` 記錄當下餘額；`stock_transactions` 記錄每一筆異動軌跡。

## 3. 資料表清單與設計備忘

### 3.1 倉庫主檔 (warehouses)
*   **用途**: 定義庫存存放的物理位置。
*   **關鍵欄位**:
    *   `code`: 倉庫代號（如: RW01-原料倉, FG01-成品倉）。`(tenant_id, code)` 唯一。
    *   `factory_id`: 所屬工廠。
    *   `warehouse_type`: `RAW_MATERIAL` / `WIP` / `FINISHED_GOODS` / `TRANSIT` / `SCRAP` / `OUTSOURCE`。
    *   `supplier_id`: 委外倉可指向供應商，其他類型可空。
    *   `active_status`: `ACTIVE` / `INACTIVE`。標記倉庫是否可進行異動。
    *   `is_mrp_relevant`: 該倉現存量是否計入 MRP。只影響 MRP 期初庫存，不改變收發；停用倉不計入。

### 3.2 收貨單 (goods_receipts / items)
*   **用途**: 各類入庫的統一單據。業務可由 SCM / PP 觸發，表結構屬於 WM 庫存入口。
*   **主表關鍵欄位**:
    *   `supplier_id`: 關聯供應商，採購收貨必填。
    *   `delivery_note_no`: 外部送貨單號，用於實務核對與三單匹配。
    *   `receipt_type`: `PURCHASE`, `PRODUCTION_REPORT`, `MISC`, `OUTSOURCE`。
    *   `status`: `DRAFT`（編輯中）, `POSTED`（已過帳）, `REVERSED`（已沖銷）。
*   **明細關鍵欄位**:
    *   `source_doc_id` / `source_doc_type`: 來源追蹤。支援 `PURCHASE_ORDER_ITEM`, `PRODUCTION_REPORT`, `OUTSOURCE_ORDER_ITEM`, `MISC_RECEIPT`。不含 `PURCHASE_RETURN_ITEM` / `CUSTOMER_RETURN_ITEM`；採購退貨走獨立 `purchase_returns`，客戶退貨走獨立 `customer_returns`。
    *   **雜項收貨**: `receipt_type = MISC` 的明細來源固定為 `MISC_RECEIPT`，`source_doc_id` 寫入本收貨單 id。不核銷採購、委外或生產訂單，不參與開票。開票狀態仍存 `UNINVOICED`。
    *   `returned_quantity`: 已過帳採購退貨基本單位合計。可退單據量見採購退貨設計，禁止把本欄反換算成單據單位。
    *   `batch_no`: 批號維度，無批號時預設空字串 `''`。
    *   `is_foc`: 贈品標記，影響 AP 核銷邏輯。
    *   `transaction_unit` / `base_unit`: 雙單位設計。`transaction` 為單據單位，`base` 為庫存結算基本單位。
    *   `expiry_date`: 批號有效期限，支援 FEFO 邏輯。
    *   `stock_type`: 入庫庫存狀態。`UNRESTRICTED`（可用）, `INSPECTION`（待檢）, `BLOCKED`（凍結）。

### 3.3 領料單 (stock_issues / items)
*   **用途**: 處理所有 **非銷售** 的出庫行為。
*   **主表關鍵欄位**:
    *   `issue_type`: 領料目的（生產 / 部門 / 報廢 / 樣品等）。
    *   `department_id`: **成本中心**，費用歸屬的責任單位。
    *   `status`: `DRAFT`, `POSTED`, `REVERSED`。
*   **明細關鍵欄位**:
    *   `source_doc_id` / `source_doc_type`: 關聯來源，如 `PRODUCTION_ORDER_COMPONENT` 用於核銷工單預留量。
    *   `returned_quantity`: 已過帳反向入庫基本單位合計。內部領料 = 退料；`SALES_DELIVERY` = 客戶退貨。草稿另按查詢加總。
    *   `transaction_unit` / `base_unit`: 與收貨相同的雙單位設計。

### 3.4 退料單 (stock_issue_returns / items)
*   **用途**: 內部領料的反向單。**不是**客戶退貨（`CUSTOMER_RETURN`）或採購退貨（`PURCHASE_RETURN`）。
*   **可退領料類型**: 僅已過帳 `PRODUCTION` / `COST_CENTER` / `SAMPLE`。不含 `PRODUCTION_REPORT`（沖銷生產日報）、`SCRAP`、`SALES_DELIVERY`。
*   **主表關鍵欄位**:
    *   `original_stock_issue_id`: 一張退料單只對應一張已過帳領料單。
    *   `return_type`: `PRODUCTION`, `COST_CENTER`, `SAMPLE`（從原領料 `issue_type` 複製，不可改）。
    *   `status`: `DRAFT`, `POSTED`, `REVERSED`。
*   **明細關鍵欄位**:
    *   `original_issue_item_id`: 必須參照原領料明細；同一退料單內一行對應一條領料明細。
    *   倉庫與批號鎖定原領料明細，不可改。
    *   `stock_type`: 退回庫存狀態，可選 `UNRESTRICTED`, `INSPECTION`, `BLOCKED`。
*   **流水帳規則**: 過帳寫入 `STOCK_ISSUE_RETURN`；領料單本身的沖銷仍寫 `STOCK_ISSUE`（進出方向對調）。原領料存在草稿或已過帳退料時禁止沖銷。

### 3.4.1 採購退貨 (purchase_returns / items)
*   **用途**: 已過帳採購收貨的反向單。**不是**領料退料（`STOCK_ISSUE_RETURN`）或客戶退貨（`CUSTOMER_RETURN`）。
*   **可退收貨**: 僅已過帳 `receipt_type = PURCHASE`。不含委外 / 雜項 / 生產入庫。
*   **主表關鍵欄位**:
    *   `original_goods_receipt_id`: 一張退貨單只對應一張已過帳採購收貨。
    *   `supplier_id` / `currency_option_id` / `exchange_rate`: 從原收貨複製，不可改。
    *   `status`: `DRAFT`, `POSTED`, `REVERSED`（複用 `GoodsReceiptStatus`）。
    *   `approved_by` / `approved_at`: 過帳人，不是審批流。
*   **明細關鍵欄位**:
    *   `original_receipt_item_id`: 必須參照原收貨明細；同一退貨單內一行對應一條收貨明細。
    *   倉庫與批號鎖定原收貨明細，不可改。
    *   `stock_type`: 預設原行，允許改。
    *   `is_foc` / `unit_price` / 稅碼：從原收貨行複製。贈品只出庫，不沖 GR/IR。
*   **數量**: 可退單據量 = `min(未退單據量, 未開票占用單據量)`；FOC 只用未退。已退單據量 = `SUM(POSTED 退貨行.transaction_quantity)`。
*   **流水帳規則**: 過帳寫入 `PURCHASE_RETURN`（出庫）；沖銷沿用同類型、進出方向對調。原收貨存在草稿或已過帳採購退貨、或行上 `invoiced_quantity > 0` 時禁止沖銷收貨。

### 3.4.2 客戶退貨 (customer_returns / items)
*   **用途**: 已過帳銷售出庫領料的反向單。**不是**領料退料（`STOCK_ISSUE_RETURN`）、採購退貨（`PURCHASE_RETURN`）或負向交貨。
*   **可退領料**: 僅已過帳 `issue_type = SALES_DELIVERY`。混客戶 / 混幣別領料不可退。不含內部領料。
*   **主表關鍵欄位**:
    *   `original_stock_issue_id`: 一張退貨單只對應一張已過帳銷售出庫領料。
    *   `customer_id` / `currency_option_id` / `exchange_rate`: 從關聯交貨複製，過帳前凍結，不可改。
    *   `status`: `DRAFT`, `POSTED`, `REVERSED`（複用 `GoodsReceiptStatus`）。
    *   `approved_by` / `approved_at`: 過帳人，不是審批流。
*   **明細關鍵欄位**:
    *   `original_issue_item_id`: 必須參照原領料明細；同一退貨單內一行對應一條領料明細。
    *   `delivery_item_id`: 從原領料行 `source_doc_item_id` 複製，不可改。開票占用與已退交貨量用此列。
    *   倉庫與批號鎖定原領料明細，不可改。
    *   `stock_type`: 預設 `UNRESTRICTED`，允許改。
    *   `reason_code`: 自由文本，不掛 option。
*   **數量**: 可退單據量 = `min(未退單據量, issued − invoiced − 其他草稿)`。`issued` 已淨減 POSTED 退貨，不要再減領料行已退。最後一筆退完該領料行時 `base = unreturnedBase`。
*   **流水帳規則**: 過帳寫入 `CUSTOMER_RETURN`（入庫，僅庫存物料）；沖銷沿用同類型、進出方向對調。原領料存在草稿或已過帳客戶退貨、或所涉交貨行 `invoiced_quantity > 0` 時禁止沖銷該領料。

### 3.4.3 調撥單 (stock_transfers / items)
*   **用途**: 同一工廠內倉庫之間的移倉。過帳寫入成對的 `STOCK_TRANSFER` 流水（出庫 / 入庫）。
*   **主表關鍵欄位**:
    *   `code`: 單號，`(tenant_id, code)` 唯一。
    *   `factory_id` / `transfer_date`。
    *   `transfer_type`: `INTERNAL`（內部調撥）、`OUTSOURCE`（委外相關移倉）。
    *   `status`: `DRAFT` / `POSTED` / `REVERSED`。
    *   `approved_by` / `approved_at`: 過帳人。
*   **明細關鍵欄位**:
    *   `from_warehouse_id` / `to_warehouse_id`: 來源倉與目的倉。
    *   `batch_no`: 無批號時預設空字串 `''`。
    *   雙單位：`transaction_unit_id` / `transaction_quantity`、`base_unit_id` / `base_quantity`。
    *   `source_doc_type`: `OUTSOURCE_ORDER_COMPONENT`、`OTHER` 或 `BACKFLUSH_REPLENISH`。
    *   `source_doc_id` / `source_doc_item_id`: 來源單據追溯。`BACKFLUSH_REPLENISH` 行這四列留空，來源工單用料記在 `stock_transfer_item_sources`。
*   **來源子表 `stock_transfer_item_sources`**: 僅作展示與審計追溯，不參與草稿調撥數量計算，不回寫工單已發。刪除明細時 `ON DELETE CASCADE`。
*   **唯一約束**: 明細 `(tenant_id, stock_transfer_id, item_no)`；另有業務唯一鍵涵蓋物料、進出倉、批號、來源與交易單位。來源子表 `(tenant_id, stock_transfer_item_id, production_order_component_id)`。

### 3.4.4 盤點單 (physical_inventories / items)
*   **用途**: 倉庫實地盤點。完成盤點後過帳，差異寫入 `ADJUSTMENT`。
*   **主表關鍵欄位**:
    *   `inventory_no`: 單號，`(tenant_id, inventory_no)` 唯一。
    *   `inventory_period_id`: 所屬庫存期間。
    *   `factory_id` / `warehouse_id` / `plan_date`。
    *   `inventory_type`: `FULL`（全面盤點）、`CYCLE`（循環盤點）。
    *   `status`: `PLANNED` / `COUNTED` / `POSTED` / `REVERSED`。
    *   `block_transactions`: 盤點期間是否凍結該倉異動。
    *   `counted_by` / `snapshot_at`: 盤點人與帳面快照時間。
    *   `cycle_count_criteria`: 循環盤點條件（`jsonb`）。
    *   `approved_by` / `approved_at`: 過帳人。
*   **明細關鍵欄位**:
    *   `book_quantity`: 帳面數量。
    *   `counted_quantity`: 實盤數量。
    *   `difference_quantity`: 差異。
    *   `dynamic_transaction_quantity`: 快照後至過帳前的動態異動量。
    *   `posted_difference_quantity`: 實際過帳差異。
    *   `stock_type`: `UNRESTRICTED` / `INSPECTION` / `BLOCKED`。
    *   `location_code` / `reason_code`。
*   **唯一約束**: `(tenant_id, physical_inventory_id, item_no)`；`(tenant_id, physical_inventory_id, material_id, batch_no, stock_type)`。

### 3.5 庫存帳務體系 (Stock Ledger)
為了滿足即時查詢與歷史報表需求，採用三層式架構：

1.  **即時庫存 (stock_on_hand)**
    *   **用途**: 查詢「當下有多少貨」。
    *   **維度**: 工廠 + 倉庫 + 物料 + 批號（核心索引）。
    *   **關鍵欄位**（互斥三桶，彼此獨立不重疊）:
        *   `physical_quantity`: 非限制可用實物（`UNRESTRICTED`）。
        *   `reserved_quantity`: 非限制可用實物中已被草稿領料 / 調撥 / 交貨預留的數量，只扣減 `physical_quantity`。
        *   `qa_quantity`: 待檢實物（`INSPECTION`）。
        *   `blocked_quantity`: 凍結 / 不合格實物（`BLOCKED`）。
        *   可分配 / MRP 可用庫存 = `physical_quantity - reserved_quantity`。
        *   MRP 待檢供給 = 啟用且參與 MRP 的倉庫上 `qa_quantity` 合計。它進入淨算，但不進入可用庫存，也不能領料。
        *   `blocked_quantity` 不進入 MRP。
        *   倉內總實物（僅報表展示）= `physical_quantity + qa_quantity + blocked_quantity`。
        *   嚴禁再從 `physical_quantity` 減去 `qa_quantity` 或 `blocked_quantity`。
        *   `location_code`: 儲位代碼。

2.  **異動明細 (stock_transactions)**
    *   **用途**: 庫存流水帳 (Log)，所有增減行為的單一真理來源 (Source of Truth)。
    *   **關鍵欄位**:
        *   `transaction_type`: 異動類型（見第 4 節）。沖銷沿用原過帳類型，進出方向對調。
        *   `before_quantity` / `in_quantity` / `out_quantity` / `after_quantity`: 數量變動軌跡，確保帳務連續性。
        *   `unit_cost` / `total_amount`: 異動當下的成本與金額，用於庫存估值。
        *   `source_doc_id` / `source_doc_type`: 追溯至觸發異動的原始單據。
        *   `stock_type`: 本筆流水實際變動的庫存桶（`UNRESTRICTED` / `INSPECTION` / `BLOCKED`）。歷史流水可為 `NULL`。

3.  **庫存期間 (inventory_periods)**
    *   **用途**: 定義庫存月結 / 進耗存報表的會計期間（起迄日、關帳狀態）。
    *   **特色**: 與 `fiscal_periods` 分離，支援庫存關帳流程獨立於財務關帳。

4.  **進耗存結餘表 (inventory_balances)**
    *   **用途**: 快速產出期初、期末、本期進出的月報表。
    *   **特色**: 透過每月批次作業自 `stock_transactions` 彙總更新，大幅提升報表查詢效能。

### 3.6 批號管理 (Batch / Lot Management)
`batch_no` 欄位貫穿庫存體系的三大核心表（即時庫存、異動明細、結餘表），其設計目的如下：

1.  **追溯性 (Traceability)**:
    *   可追蹤特定批次的原物料是用於生產哪些成品，或銷售給哪些客戶。
    *   當發生品質異常時，可鎖定特定批號進行召回或凍結，而非全面下架。
2.  **效期管理 (Expiration)**:
    *   通常批號會綁定製造日期與有效期限（在 `goods_receipt_items` 或批號主檔中維護）。
    *   支援 **FEFO (First Expired, First Out)** 先到期先出貨的撿貨邏輯。
3.  **成本計算 (Costing)**:
    *   若採用「個別認定法」或「分批 FIFO」，成本是依附在批號上的。
4.  **庫存顆粒度**:
    *   庫存的最小單位定義為：`Material` + `Warehouse` + `Batch No`。
    *   **無批號管理**: 若物料不需批號管理，系統預設存入空字串 `''` (Default Empty)，以統一索引鍵值，避免 SQL `NULL` 分組統計的問題。

## 4. 關鍵選項值建議 (Reference Data)

*   **Document Status (單據狀態)**
    *   `DRAFT`: 編輯中，可修改。
    *   `POSTED`: 已過帳 / 生效。
    *   `REVERSED`: 已沖銷。
*   **Stock Type (庫存狀態)**
    *   `UNRESTRICTED`: 可用。
    *   `INSPECTION`: 待檢。
    *   `BLOCKED`: 凍結。
*   **Issue Type (領料類型)**
    *   `PRODUCTION`: 生產領料（發至 WIP）。
    *   `PRODUCTION_REPORT`: 依生產日報領料。
    *   `COST_CENTER`: 部門費用領用（如文具、耗材）。
    *   `SCRAP`: 報廢 / 銷毀。
    *   `SAMPLE`: 樣品領用（研發 / 業務）。
    *   `SALES_DELIVERY`: 銷售出貨相關領用。
*   **Return Type (退料類型)**
    *   `PRODUCTION`: 生產退料。
    *   `COST_CENTER`: 部門退料。
    *   `SAMPLE`: 樣品退料。
*   **Transaction Type (異動類型)**
    *   `GOODS_RECEIPT`: 採購 / 雜項收貨 (+)。
    *   `PRODUCTION_RECEIPT`: 生產完工入庫 (+)。
    *   `PURCHASE_RETURN`: 採購退貨 (-)。僅用於採購退貨單，不是收貨來源類型。
    *   `DELIVERY`: 銷售出貨 (-)。
    *   `CUSTOMER_RETURN`: 客戶退貨 (+)。僅用於客戶退貨單過帳 / 沖銷，不是收貨來源、不是退料、不是採購退貨。
    *   `STOCK_ISSUE`: 內部領用 (-)。領料單沖銷沿用此類型，進出方向對調。
    *   `STOCK_ISSUE_RETURN`: 領料退料單過帳 (+)。僅用於退料單，不是客戶退貨或採購退貨。
    *   `ADJUSTMENT`: 盤點調整 (+/-)。
    *   `STOCK_TRANSFER`: 倉庫調撥（出庫 / 入庫成對）。
    *   `BACKFLUSH`: 倒沖發料 (-)。

## 5. 檔案路徑對照表

| 表格名稱 | SQL 定義檔路徑 | 說明 |
| :--- | :--- | :--- |
| **warehouses** | `sql/schema_tables/WM/warehouses.sql` | 倉庫主檔 |
| **goods_receipts** | `sql/schema_tables/WM/goods_receipts.sql` | 收貨單表頭 |
| **goods_receipt_items** | `sql/schema_tables/WM/goods_receipt_items.sql` | 收貨單明細 |
| **stock_issues** | `sql/schema_tables/WM/stock_issues.sql` | 領料單表頭 |
| **stock_issue_items** | `sql/schema_tables/WM/stock_issue_items.sql` | 領料單明細 |
| **stock_issue_returns** | `sql/schema_tables/WM/stock_issue_returns.sql` | 退料單表頭 |
| **stock_issue_return_items** | `sql/schema_tables/WM/stock_issue_return_items.sql` | 退料單明細 |
| **purchase_returns** | `sql/schema_tables/WM/purchase_returns.sql` | 採購退貨表頭 |
| **purchase_return_items** | `sql/schema_tables/WM/purchase_return_items.sql` | 採購退貨明細 |
| **customer_returns** | `sql/schema_tables/WM/customer_returns.sql` | 客戶退貨表頭 |
| **customer_return_items** | `sql/schema_tables/WM/customer_return_items.sql` | 客戶退貨明細 |
| **stock_transfers** | `sql/schema_tables/WM/stock_transfers.sql` | 調撥單表頭 |
| **stock_transfer_items** | `sql/schema_tables/WM/stock_transfer_items.sql` | 調撥單明細 |
| **stock_transfer_item_sources** | `sql/schema_tables/WM/stock_transfer_item_sources.sql` | 倒扣補貨明細的來源工單用料 |
| **physical_inventories** | `sql/schema_tables/WM/physical_inventories.sql` | 盤點單表頭 |
| **physical_inventory_items** | `sql/schema_tables/WM/physical_inventory_items.sql` | 盤點單明細 |
| **stock_on_hand** | `sql/schema_tables/WM/stock_on_hand.sql` | 即時庫存量 |
| **stock_transactions** | `sql/schema_tables/WM/stock_transactions.sql` | 庫存異動流水帳 |
| **inventory_periods** | `sql/schema_tables/WM/inventory_periods.sql` | 庫存期間 |
| **inventory_balances** | `sql/schema_tables/WM/inventory_balances.sql` | 進耗存結餘表 |
