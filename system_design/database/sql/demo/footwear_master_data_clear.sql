-- Remove the footwear demo master data inserted by
-- footwear_master_data_vn.sql, footwear_master_data_zh.sql, footwear_master_data_en.sql,
-- or footwear_master_data_zh_process.sql.
--
-- The seed files share codes, so this one script clears any of them.
-- It deletes organization and product master rows for tenant code `footwear`:
-- company, factory, departments, warehouses, partners, colors, sizes, the
-- SNK01 model, materials, BOMs, periods, the demo exchange rate, the costing
-- policy, and the demo standard costs. It also deletes satellite rows that
-- hang off those records (images, material-supplier links, bank accounts,
-- BOM substitutes).
--
-- Kept: the footwear tenant, its user, and the configuration copied by
-- provision_tenant (menus, permissions, material types, units, tax, accounts,
-- payment terms, options). The user's company, factory, and department links
-- are cleared so a later seed can set them again.
--
-- No CASCADE. Sales orders, stock, invoices, journals, and MRP runs are not
-- deleted. If any of those rows still reference this master data, a delete
-- fails and the open transaction rolls back when the session ends.
--
-- Not a Liquibase changeset. The script opens a transaction and does not
-- commit. In psql, review the counts, then run COMMIT; or ROLLBACK;
-- `psql -f` disconnects at the end and rolls an open transaction back.
--
--   psql "host=localhost port=5432 dbname=lychee-demo user=lychee_erp" -v ON_ERROR_STOP=1
--   \i lychee-doc/system_design/database/sql/demo/footwear_master_data_clear.sql
--   COMMIT;
--
-- After a successful clear, the counts below are all 0.

BEGIN;

DO $clear$
DECLARE
    v_tenant_id bigint;
BEGIN
    SELECT id
    INTO v_tenant_id
    FROM lychee_erp.tenants
    WHERE code = 'footwear'
      AND active_status = 'ACTIVE';
    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'active tenant footwear was not found';
    END IF;

    UPDATE lychee_erp.users
    SET company_id = NULL,
        factory_id = NULL,
        department_id = NULL,
        updated_at = now()
    WHERE tenant_id = v_tenant_id
      AND (company_id IS NOT NULL OR factory_id IS NOT NULL OR department_id IS NOT NULL);

    DELETE FROM lychee_erp.bom_item_substitutes WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.bom_items WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.bill_of_materials WHERE tenant_id = v_tenant_id;

    DELETE FROM lychee_erp.material_images WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.material_suppliers WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.material_costs WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.material_factories WHERE tenant_id = v_tenant_id;

    DELETE FROM lychee_erp.product_model_images WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_model_size_codes WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_model_colors WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.materials WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_models WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_size_group_items WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_size_groups WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.product_sizes WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.colors WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.material_categories WHERE tenant_id = v_tenant_id;

    DELETE FROM lychee_erp.partner_bank_accounts WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.business_partners WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.exchange_rates WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.fi_costing_policies WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.inventory_periods WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.fiscal_periods WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.warehouses WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.customers WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.suppliers WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.departments WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.factories WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.company_bank_accounts WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.company_texts WHERE tenant_id = v_tenant_id;
    DELETE FROM lychee_erp.companies WHERE tenant_id = v_tenant_id;

    RAISE NOTICE 'footwear demo master data cleared for tenant %', v_tenant_id;
END
$clear$;

SELECT
    'companies' AS table_name,
    count(*) AS row_count
FROM lychee_erp.companies
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'materials', count(*) FROM lychee_erp.materials
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'bill_of_materials', count(*) FROM lychee_erp.bill_of_materials
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'customers', count(*) FROM lychee_erp.customers
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'suppliers', count(*) FROM lychee_erp.suppliers
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'users', count(*) FROM lychee_erp.users
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
ORDER BY table_name;

-- Review the counts above, then commit in this same session:
-- COMMIT;
