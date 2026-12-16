-- Add one fictional accessories supplier for tenant code `footwear`.
-- Display name is Chinese. Run this after a footwear master-data seed.
--
-- The supplier type list has no accessories value. Purchased accessories use
-- CONSUMABLE, which the Chinese UI shows as 耗材. This supplier is the source
-- for existing HIBE materials (shoelace and glue) at factory HCM01 when those
-- materials are already loaded. It does not replace the raw-material supplier
-- SUP-MAT or the stitching workshop OUT-STITCH.
--
-- Re-running inserts nothing that already exists for the same natural key.
-- footwear_master_data_clear.sql removes this supplier with the other
-- footwear master data.
--
-- The script opens a transaction and does not commit. In psql, review the
-- row, then run COMMIT; or ROLLBACK;
--
--   psql "host=localhost port=5432 dbname=lychee-demo user=lychee_erp" -v ON_ERROR_STOP=1
--   \i lychee-doc/system_design/database/sql/demo/footwear_supplier_hibe_zh.sql
--   COMMIT;

BEGIN;

DO $seed$
DECLARE
    v_tenant_id bigint;
    v_vnd bigint;
    v_net30 bigint;
    v_tax_domestic bigint;
    v_factory_id bigint;
    v_supplier_id bigint;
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
    INTO v_net30
    FROM lychee_erp.fi_payment_terms
    WHERE tenant_id = v_tenant_id
      AND code = 'NET30'
      AND partner_scope = 'BOTH'
      AND is_active = true;
    IF v_net30 IS NULL THEN
        RAISE EXCEPTION 'footwear is missing active payment term NET30 with scope BOTH';
    END IF;

    SELECT id
    INTO v_tax_domestic
    FROM lychee_erp.tax_classes
    WHERE tenant_id = v_tenant_id
      AND code = 'BP-DOMESTIC'
      AND class_scope = 'PARTNER'
      AND is_active = true;
    IF v_tax_domestic IS NULL THEN
        RAISE EXCEPTION 'footwear is missing tax class BP-DOMESTIC';
    END IF;

    SELECT id
    INTO v_factory_id
    FROM lychee_erp.factories
    WHERE tenant_id = v_tenant_id
      AND code = 'HCM01';
    IF v_factory_id IS NULL THEN
        RAISE EXCEPTION 'footwear factory HCM01 was not found; load a master-data seed first';
    END IF;

    INSERT INTO lychee_erp.suppliers (
        tenant_id, code, name, tax_id, supplier_type, active_status,
        address_local, phone, email, contact_person, currency_option_id,
        tax_class_id, description, created_at, updated_at
    )
    SELECT
        v_tenant_id, 'SUP-HIBE', '示例辅料供应商', '0310999103', 'CONSUMABLE', 'ACTIVE',
        '西宁', '02763009903', 'accessory@footwear-demo.example', '陈辅样',
        v_vnd, v_tax_domestic, '虚构演示辅料供应商，供应鞋带与胶水。', now(), now()
    WHERE NOT EXISTS (
        SELECT 1
        FROM lychee_erp.suppliers existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.code = 'SUP-HIBE'
    );

    SELECT id
    INTO v_supplier_id
    FROM lychee_erp.suppliers
    WHERE tenant_id = v_tenant_id
      AND code = 'SUP-HIBE';

    INSERT INTO lychee_erp.business_partners (
        tenant_id, partner_type, source_id, partner_code, partner_name, tax_id,
        payment_term_id, status, created_at, updated_at
    )
    SELECT
        s.tenant_id, 'SUPPLIER', s.id, s.code, s.name, s.tax_id,
        v_net30, 'ACTIVE', now(), now()
    FROM lychee_erp.suppliers s
    WHERE s.id = v_supplier_id
      AND NOT EXISTS (
          SELECT 1
          FROM lychee_erp.business_partners bp
          WHERE bp.tenant_id = s.tenant_id
            AND bp.partner_type = 'SUPPLIER'
            AND bp.source_id = s.id
      );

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
        m.base_unit_id,
        1,
        7,
        src.last_price,
        v_vnd,
        date '2026-01-01',
        '虚构演示货源',
        now(),
        now()
    FROM (
        VALUES
            ('HIBE-LACE', 3000::numeric),
            ('HIBE-GLUE', 80000::numeric)
    ) AS src(material_code, last_price)
    JOIN lychee_erp.materials m
        ON m.tenant_id = v_tenant_id
       AND m.code = src.material_code
    WHERE NOT EXISTS (
        SELECT 1
        FROM lychee_erp.material_suppliers existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.factory_id = v_factory_id
          AND existing.material_id = m.id
          AND existing.supplier_id = v_supplier_id
    );

    IF (
        SELECT count(*)
        FROM lychee_erp.material_suppliers link
        JOIN lychee_erp.materials m ON m.id = link.material_id
        WHERE link.tenant_id = v_tenant_id
          AND link.supplier_id = v_supplier_id
          AND m.code IN ('HIBE-LACE', 'HIBE-GLUE')
    ) < 2 THEN
        RAISE EXCEPTION 'expected source rows for HIBE-LACE and HIBE-GLUE';
    END IF;

    RAISE NOTICE 'footwear accessories supplier SUP-HIBE prepared for tenant %', v_tenant_id;
END
$seed$;

SELECT
    s.code,
    s.name,
    s.supplier_type,
    bp.partner_code,
    m.code AS material_code,
    link.is_default,
    link.lead_time_days,
    link.last_price
FROM lychee_erp.suppliers s
JOIN lychee_erp.tenants t ON t.id = s.tenant_id
LEFT JOIN lychee_erp.business_partners bp
    ON bp.tenant_id = s.tenant_id
   AND bp.partner_type = 'SUPPLIER'
   AND bp.source_id = s.id
LEFT JOIN lychee_erp.material_suppliers link
    ON link.tenant_id = s.tenant_id
   AND link.supplier_id = s.id
LEFT JOIN lychee_erp.materials m ON m.id = link.material_id
WHERE t.code = 'footwear'
  AND s.code = 'SUP-HIBE'
ORDER BY m.code;

-- Review the rows above, then commit in this same session:
-- COMMIT;
