-- Add source-list rows for the existing raw-material supplier SUP-MAT.
-- Run this after a footwear master-data seed. The supplier itself is created
-- by that seed; this file only inserts material_suppliers.
--
-- Every material whose type code is RM is linked at factory HCM01. Finished
-- goods, semi-finished goods, accessories, and packaging are left out.
-- Accessories stay with SUP-HIBE when footwear_supplier_hibe_zh.sql has run.
-- last_price copies the active STANDARD_COST for fiscal period 2026-01 when
-- that row exists, so the flat seed and the process seed keep their own prices.
--
-- Re-running inserts nothing that already exists for the same
-- factory, material, and supplier. A material becomes the default source only
-- when it does not already have one.
-- footwear_master_data_clear.sql removes these rows with the other footwear
-- master data.
--
-- The script opens a transaction and does not commit. In psql, review the
-- rows, then run COMMIT; or ROLLBACK;
--
--   psql "host=localhost port=5432 dbname=lychee-demo user=lychee_erp" -v ON_ERROR_STOP=1
--   \i lychee-doc/system_design/database/sql/demo/footwear_supplier_material_zh.sql
--   COMMIT;

BEGIN;

DO $seed$
DECLARE
    v_tenant_id bigint;
    v_vnd bigint;
    v_factory_id bigint;
    v_supplier_id bigint;
    v_linked integer;
BEGIN
    SELECT id
    INTO v_tenant_id
    FROM lychee_erp.tenants
    WHERE code = 'footwear'
      AND active_status = 'ACTIVE';
    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'active tenant footwear was not found';
    END IF;

    SELECT ov.id
    INTO v_vnd
    FROM lychee_erp.option_values ov
    JOIN lychee_erp.option_categories oc
        ON oc.id = ov.category_id
       AND oc.tenant_id = ov.tenant_id
    WHERE ov.tenant_id = v_tenant_id
      AND oc.code = 'CURRENCY'
      AND ov.code = 'VND';
    IF v_vnd IS NULL THEN
        RAISE EXCEPTION 'footwear is missing option CURRENCY/VND';
    END IF;

    SELECT id
    INTO v_factory_id
    FROM lychee_erp.factories
    WHERE tenant_id = v_tenant_id
      AND code = 'HCM01';
    IF v_factory_id IS NULL THEN
        RAISE EXCEPTION 'footwear factory HCM01 was not found; load a master-data seed first';
    END IF;

    SELECT id
    INTO v_supplier_id
    FROM lychee_erp.suppliers
    WHERE tenant_id = v_tenant_id
      AND code = 'SUP-MAT';
    IF v_supplier_id IS NULL THEN
        RAISE EXCEPTION 'footwear supplier SUP-MAT was not found; load a master-data seed first';
    END IF;

    INSERT INTO lychee_erp.material_suppliers (
        tenant_id, factory_id, material_id, supplier_id, is_default,
        purchase_unit_id, min_order_quantity, lead_time_days, last_price,
        currency_option_id, valid_from, remarks, created_at, updated_at
    )
    SELECT
        v_tenant_id,
        v_factory_id,
        m.id,
        v_supplier_id,
        NOT EXISTS (
            SELECT 1
            FROM lychee_erp.material_suppliers current_default
            WHERE current_default.tenant_id = v_tenant_id
              AND current_default.factory_id = v_factory_id
              AND current_default.material_id = m.id
              AND current_default.is_default = true
        ),
        COALESCE(m.purchase_unit_id, m.base_unit_id),
        1,
        14,
        cost.unit_cost,
        v_vnd,
        date '2026-01-01',
        '虚构演示货源',
        now(),
        now()
    FROM lychee_erp.materials m
    JOIN lychee_erp.material_types mt
        ON mt.id = m.material_type_id
       AND mt.tenant_id = m.tenant_id
       AND mt.code = 'RM'
    LEFT JOIN LATERAL (
        SELECT mc.unit_cost
        FROM lychee_erp.material_costs mc
        JOIN lychee_erp.fiscal_periods fp
            ON fp.id = mc.fiscal_period_id
        WHERE mc.tenant_id = m.tenant_id
          AND mc.material_id = m.id
          AND mc.cost_method = 'STANDARD_COST'
          AND mc.is_active = true
          AND fp.fiscal_year = 2026
          AND fp.period_no = 1
        ORDER BY mc.id
        LIMIT 1
    ) cost ON true
    WHERE m.tenant_id = v_tenant_id
      AND NOT EXISTS (
          SELECT 1
          FROM lychee_erp.material_suppliers existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.factory_id = v_factory_id
            AND existing.material_id = m.id
            AND existing.supplier_id = v_supplier_id
      );

    SELECT count(*)
    INTO v_linked
    FROM lychee_erp.material_suppliers link
    JOIN lychee_erp.materials m ON m.id = link.material_id
    JOIN lychee_erp.material_types mt
        ON mt.id = m.material_type_id
       AND mt.code = 'RM'
    WHERE link.tenant_id = v_tenant_id
      AND link.factory_id = v_factory_id
      AND link.supplier_id = v_supplier_id;
    IF v_linked < 1 THEN
        RAISE EXCEPTION 'expected at least one RM source row for SUP-MAT';
    END IF;

    RAISE NOTICE 'footwear raw-material source list prepared for supplier %, % materials', v_supplier_id, v_linked;
END
$seed$;

SELECT
    s.code,
    s.name,
    m.code AS material_code,
    link.is_default,
    link.lead_time_days,
    link.last_price
FROM lychee_erp.suppliers s
JOIN lychee_erp.tenants t ON t.id = s.tenant_id
JOIN lychee_erp.material_suppliers link
    ON link.tenant_id = s.tenant_id
   AND link.supplier_id = s.id
JOIN lychee_erp.materials m ON m.id = link.material_id
WHERE t.code = 'footwear'
  AND s.code = 'SUP-MAT'
ORDER BY m.code;

-- Review the rows above, then commit in this same session:
-- COMMIT;
