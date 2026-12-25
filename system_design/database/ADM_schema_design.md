# ADM (Administration) 模組資料庫設計文件

> 欄位以現行資料庫與 `sql/schema_tables` 為準。路徑相對於本檔所在目錄 `system_design/database/`。  
> 主檔啟用狀態欄位為 `active_status`（`ACTIVE` / `INACTIVE`）。  
> 部門主檔已歸 **BASIS**（`departments`），不再屬於 ADM。

## 1. 模組概述
ADM 模組為 ERP 系統的基礎骨幹，負責管理多租戶 (Multi-tenancy)、使用者權限、選單以及全系統共用的參數設定。組織實體（公司、工廠、部門）由 **BASIS** 管理。

## 2. 實體關係圖 (ERD) 概念

```
tenants
  ├── users ── user_roles ── roles ── role_permissions ── permissions ── menus
  │                 │                      │
  │                 └── user_role_scopes   ├── data_permissions
  │                                        └── role_permission_delegations
  ├── role_hierarchy (parent_role → child_role)
  └── option_categories ── option_values
```

## 3. 資料表清單與設計備忘

### 3.1 租戶 (tenants)
*   **用途**: 多租戶隔離的根。業務表以 `tenant_id` 指向本表。
*   **關鍵欄位**:
    *   `code`: 租戶代碼，全域唯一。
    *   `domain`: 可選網域。
    *   `active_status`: `ACTIVE` / `INACTIVE`。
*   **設計決策**: 本表本身沒有 `tenant_id`。

### 3.2 使用者 (users)
*   **用途**: 系統登入主體。身分由外部 IdP 對應。
*   **關鍵欄位**:
    *   `idp_user_id`: IdP 使用者識別，`(tenant_id, idp_user_id)` 唯一。
    *   `username`: 租戶內登入名。
    *   `company_id` / `factory_id` / `department_id`: 預設組織歸屬，可空。
    *   `position`: 職稱文字。
    *   `active_status`: 啟用狀態。
*   **唯一約束**: `(tenant_id, idp_user_id)`；`(tenant_id, username)` 有索引 `uk_user_tenant_username`。

### 3.3 角色與授權 (roles, user_roles, permissions, role_permissions)
*   **roles**: 角色主檔。`code` 租戶內唯一；`level` 為層級；`is_system` 標記系統角色；`active_status` 啟用狀態。
*   **user_roles**: 使用者與角色的指派。`assigned_by` / `assigned_at` 記錄指派人；`expires_at` 可空；`is_active` 控制該筆指派是否生效。
*   **permissions**: 掛在選單上的操作權限。`menu_id` + `action_option_id`（操作碼選項）；`is_system`；`active_status`。
*   **role_permissions**: 角色擁有的權限。`granted_by` / `granted_at` 由服務端寫入。

### 3.4 角色層級 (role_hierarchy)
*   **用途**: 角色繼承。`parent_role_id` 繼承 `child_role_id` 的權限方向由應用解釋。
*   **關鍵欄位**: `parent_role_id`、`child_role_id`。

### 3.5 權限委派 (role_permission_delegations)
*   **用途**: 在有效期間內，把某筆 `role_permissions` 從 `delegator_id` 委派給 `delegatee_id`。
*   **關鍵欄位**:
    *   `start_date` / `end_date`: 委派期間。
    *   `reason`: 委派原因。
    *   `active_status`: 委派是否生效。

### 3.6 資料權限條件 (data_permissions)
*   **用途**: 掛在 `role_permissions` 上的列級條件（舊模型）。組織資料範圍現行以 `user_role_scopes` 為準。
*   **關鍵欄位**:
    *   `role_permission_id`: 對應角色權限，`(tenant_id, role_permission_id)` 唯一。
    *   `scope_option_id`: 範圍選項。
    *   `conditions`: `jsonb` 條件。

### 3.7 指派資料範圍 (user_role_scopes)
*   **用途**: 掛在 `user_roles` 指派上的組織資料範圍，維度為公司、工廠、倉庫。刪除指派時範圍一併刪除。
*   **關鍵欄位**:
    *   `dimension`: `COMPANY`、`FACTORY`、`WAREHOUSE`。
    *   `scope_type`: `ALL`（該維度全部）或 `LIST`（指定清單）。
    *   `value_id`: `LIST` 時必填，指向該維度的主檔 ID；`ALL` 時必須為空。
*   **設計決策**:
    *   存量指派回填 `COMPANY` + `ALL`，上線時可見範圍與原先一致。
    *   資料範圍過濾以 `(tenant_id, 組織列)` 為索引前綴。各業務表上的 `idx_*_tenant_company` / `idx_*_tenant_factory` / `idx_*_tenant_warehouse` 即為此服務；已有以這兩列開頭的更長唯一索引時，不另建。

### 3.8 選單 (menus)
*   **用途**: 前端選單樹與權限掛載點。
*   **關鍵欄位**:
    *   `path`: 路由，`(tenant_id, path)` 唯一。
    *   `locale`: 選單多語 key，例如 `menu.pp.mrpSchedules`。
    *   `access_key`: 選單權限碼，例如 `ADM005`。
    *   `parent_id`: 上層選單。
    *   `is_visible` / `sort_order` / `icon`。
    *   `active_status`: 啟用狀態。

### 3.9 系統參數 (option_categories, option_values)
*   **用途**: 全系統通用下拉選單（幣別、單位以外仍走選項的狀態等）。
*   **option_categories**: `code` 分類碼；`is_system`；`is_active`；`default_value_id` 預設值。
*   **option_values**: `category_id`、`code`、`name`、`sort_order`、`is_system`、`is_active`。
*   **設計決策**: 幣別代碼屬 ADM `option_values`（`CURRENCY`）；公司本位幣與日匯率屬 BASIS。付款條件已改為 FI `fi_payment_terms`，不再用 `PAYMENT_TERM` 選項。

## 4. 檔案路徑對照表

| 表格名稱 | SQL 定義檔路徑 | 說明 |
| :--- | :--- | :--- |
| **tenants** | `sql/schema_tables/ADM/tenants.sql` | 租戶 |
| **users** | `sql/schema_tables/ADM/users.sql` | 使用者主檔 |
| **roles** | `sql/schema_tables/ADM/roles.sql` | 角色主檔 |
| **user_roles** | `sql/schema_tables/ADM/user_roles.sql` | 使用者角色指派 |
| **user_role_scopes** | `sql/schema_tables/ADM/user_role_scopes.sql` | 使用者角色指派的資料範圍 |
| **permissions** | `sql/schema_tables/ADM/permissions.sql` | 選單操作權限 |
| **role_permissions** | `sql/schema_tables/ADM/role_permissions.sql` | 角色權限 |
| **role_hierarchy** | `sql/schema_tables/ADM/role_hierarchy.sql` | 角色層級 |
| **role_permission_delegations** | `sql/schema_tables/ADM/role_permission_delegations.sql` | 權限委派 |
| **data_permissions** | `sql/schema_tables/ADM/data_permissions.sql` | 角色權限上的列級條件 |
| **menus** | `sql/schema_tables/ADM/menus.sql` | 選單 |
| **option_categories** | `sql/schema_tables/ADM/option_categories.sql` | 選項分類 |
| **option_values** | `sql/schema_tables/ADM/option_values.sql` | 選項值 |
