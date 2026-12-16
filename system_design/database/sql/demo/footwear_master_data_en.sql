-- Footwear demo master data for tenant code `footwear`.
-- Display names in this file are English. The other files are footwear_master_data_vn.sql and footwear_master_data_zh.sql.
-- These files and footwear_master_data_zh_process.sql use the same company code, so apply only one of them to an empty footwear tenant.
-- Company source language is en. Vietnamese and Chinese names live in company_texts.
--
-- Scope: one fictional Vietnamese footwear company and the master data needed
-- before anyone creates documents in the UI. No sales orders, factory orders,
-- purchase or outsource orders, receipts, stock ledger, invoices, journals,
-- or MRP runs. Document numbers and postings stay with the application.
--
-- Not a Liquibase changeset. Do not put this file under db/changelog.
-- It only writes rows whose tenant is `footwear`, looked up by code.
-- Re-running inserts nothing that already exists for the same natural key,
-- and it does not update rows that were changed afterwards.
--
-- Survey on 2026-12-15, local database lychee-demo, schema lychee_erp:
-- tenants were lychee-template (INACTIVE) and footwear (ACTIVE, id 2).
-- footwear had one user and zero companies, materials, partners, and BOMs.
-- Reference data already copied by provision_tenant: material types
-- FG/RM/HIBE/PACK, units Pair/Piece/KG, currencies VND/USD, payment term
-- NET30 (partner_scope BOTH), tax classes MAT-GOODS / BP-DOMESTIC /
-- BP-OVERSEAS, valuation classes VC-FERT / VC-ROH / VC-HIBE / VC-PACK,
-- customer types Distributor / KeyAccount.
--
-- Standard costs are demo unit prices in VND on fiscal period 2026-01.
-- Stock posting resolves STANDARD_COST for the document period and, when
-- that period has no row, the latest earlier active row. They are not a
-- cost-run result and do not create journals.
-- Finished-good codes follow MaterialSkuCodes: {model}-{colorSku}{sizeSku}.
-- Approved BOM low-level codes match LowLevelCodeServiceImpl for a
-- single-level BOM: parent 0, component 1. There is no operation log.
--
-- The script opens a transaction and does not commit. In psql, review the
-- counts, then run COMMIT; or ROLLBACK;
-- `psql -f` disconnects at the end and rolls an open transaction back.
--
--   psql "host=localhost port=5432 dbname=lychee-demo user=lychee_erp" -v ON_ERROR_STOP=1
--   \i lychee-doc/system_design/database/sql/demo/footwear_master_data_en.sql
--   COMMIT;
--
-- To remove this dataset, run footwear_master_data_clear.sql first.
--
-- Expected counts after a first run on an empty footwear tenant:
--   companies 1, factories 1, departments 2, warehouses 3,
--   suppliers 2, customers 2, business_partners 4,
--   colors 2, product_sizes 3, product_size_groups 1, product_size_group_items 3,
--   product_models 1, product_model_colors 2, product_model_size_codes 6,
--   material_categories 4, materials 13, material_factories 13,
--   fiscal_periods 15, inventory_periods 15, exchange_rates 1,
--   fi_costing_policies 1, material_costs 13,
--   bill_of_materials 6, bom_items 36.
--   The footwear user with a null company_id is linked to LYC-FW / HCM01.

BEGIN;

DO $seed$
DECLARE
    v_tenant_id bigint;
    v_user_id bigint;
    v_vnd bigint;
    v_usd bigint;
    v_net30 bigint;
    v_unit_pair bigint;
    v_unit_piece bigint;
    v_unit_kg bigint;
    v_type_fg bigint;
    v_type_rm bigint;
    v_type_hibe bigint;
    v_type_pack bigint;
    v_vc_fert bigint;
    v_vc_roh bigint;
    v_vc_hibe bigint;
    v_vc_pack bigint;
    v_tax_mat bigint;
    v_tax_domestic bigint;
    v_tax_overseas bigint;
    v_cust_dist bigint;
    v_cust_key bigint;
    v_company_id bigint;
    v_factory_id bigint;
    v_supplier_out_id bigint;
    v_group_id bigint;
    v_model_id bigint;
    v_cat_fg bigint;
    v_cat_rm bigint;
    v_cat_hibe bigint;
    v_cat_pack bigint;
    v_period_id bigint;
    v_sku_count integer;
    v_cost_count integer;
BEGIN
    SELECT id
    INTO v_tenant_id
    FROM lychee_erp.tenants
    WHERE code = 'footwear'
      AND active_status = 'ACTIVE';
    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'active tenant footwear was not found';
    END IF;

    SELECT id
    INTO v_user_id
    FROM lychee_erp.users
    WHERE tenant_id = v_tenant_id
      AND active_status = 'ACTIVE'
    ORDER BY id
    LIMIT 1;
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'footwear has no active user to approve the demo BOMs';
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

    SELECT ov.id
    INTO v_usd
    FROM lychee_erp.option_values ov
    JOIN lychee_erp.option_categories oc
        ON oc.id = ov.category_id
       AND oc.tenant_id = ov.tenant_id
    WHERE ov.tenant_id = v_tenant_id
      AND oc.code = 'CURRENCY'
      AND ov.code = 'USD';
    IF v_usd IS NULL THEN
        RAISE EXCEPTION 'footwear is missing option CURRENCY/USD';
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

    SELECT id INTO v_unit_pair
    FROM lychee_erp.material_units
    WHERE tenant_id = v_tenant_id AND code = 'Pair' AND active_status = 'ACTIVE';
    SELECT id INTO v_unit_piece
    FROM lychee_erp.material_units
    WHERE tenant_id = v_tenant_id AND code = 'Piece' AND active_status = 'ACTIVE';
    SELECT id INTO v_unit_kg
    FROM lychee_erp.material_units
    WHERE tenant_id = v_tenant_id AND code = 'KG' AND active_status = 'ACTIVE';
    IF v_unit_pair IS NULL OR v_unit_piece IS NULL OR v_unit_kg IS NULL THEN
        RAISE EXCEPTION 'footwear is missing active unit Pair, Piece, or KG';
    END IF;

    SELECT id INTO v_type_fg FROM lychee_erp.material_types
    WHERE tenant_id = v_tenant_id AND code = 'FG' AND active_status = 'ACTIVE';
    SELECT id INTO v_type_rm FROM lychee_erp.material_types
    WHERE tenant_id = v_tenant_id AND code = 'RM' AND active_status = 'ACTIVE';
    SELECT id INTO v_type_hibe FROM lychee_erp.material_types
    WHERE tenant_id = v_tenant_id AND code = 'HIBE' AND active_status = 'ACTIVE';
    SELECT id INTO v_type_pack FROM lychee_erp.material_types
    WHERE tenant_id = v_tenant_id AND code = 'PACK' AND active_status = 'ACTIVE';
    IF v_type_fg IS NULL OR v_type_rm IS NULL OR v_type_hibe IS NULL OR v_type_pack IS NULL THEN
        RAISE EXCEPTION 'footwear is missing material type FG, RM, HIBE, or PACK';
    END IF;

    SELECT id INTO v_vc_fert FROM lychee_erp.valuation_classes
    WHERE tenant_id = v_tenant_id AND code = 'VC-FERT';
    SELECT id INTO v_vc_roh FROM lychee_erp.valuation_classes
    WHERE tenant_id = v_tenant_id AND code = 'VC-ROH';
    SELECT id INTO v_vc_hibe FROM lychee_erp.valuation_classes
    WHERE tenant_id = v_tenant_id AND code = 'VC-HIBE';
    SELECT id INTO v_vc_pack FROM lychee_erp.valuation_classes
    WHERE tenant_id = v_tenant_id AND code = 'VC-PACK';
    IF v_vc_fert IS NULL OR v_vc_roh IS NULL OR v_vc_hibe IS NULL OR v_vc_pack IS NULL THEN
        RAISE EXCEPTION 'footwear is missing valuation class VC-FERT, VC-ROH, VC-HIBE, or VC-PACK';
    END IF;

    SELECT id INTO v_tax_mat FROM lychee_erp.tax_classes
    WHERE tenant_id = v_tenant_id AND code = 'MAT-GOODS' AND class_scope = 'MATERIAL' AND is_active = true;
    SELECT id INTO v_tax_domestic FROM lychee_erp.tax_classes
    WHERE tenant_id = v_tenant_id AND code = 'BP-DOMESTIC' AND class_scope = 'PARTNER' AND is_active = true;
    SELECT id INTO v_tax_overseas FROM lychee_erp.tax_classes
    WHERE tenant_id = v_tenant_id AND code = 'BP-OVERSEAS' AND class_scope = 'PARTNER' AND is_active = true;
    IF v_tax_mat IS NULL OR v_tax_domestic IS NULL OR v_tax_overseas IS NULL THEN
        RAISE EXCEPTION 'footwear is missing tax class MAT-GOODS, BP-DOMESTIC, or BP-OVERSEAS';
    END IF;

    SELECT ov.id
    INTO v_cust_dist
    FROM lychee_erp.option_values ov
    JOIN lychee_erp.option_categories oc
        ON oc.id = ov.category_id
       AND oc.tenant_id = ov.tenant_id
    WHERE ov.tenant_id = v_tenant_id
      AND oc.code = 'CUSTOMER_TYPE'
      AND ov.code = 'Distributor';
    SELECT ov.id
    INTO v_cust_key
    FROM lychee_erp.option_values ov
    JOIN lychee_erp.option_categories oc
        ON oc.id = ov.category_id
       AND oc.tenant_id = ov.tenant_id
    WHERE ov.tenant_id = v_tenant_id
      AND oc.code = 'CUSTOMER_TYPE'
      AND ov.code = 'KeyAccount';
    IF v_cust_dist IS NULL OR v_cust_key IS NULL THEN
        RAISE EXCEPTION 'footwear is missing customer type Distributor or KeyAccount';
    END IF;

    INSERT INTO lychee_erp.companies (
        tenant_id, code, name, tax_id, address, source_locale, phone, email,
        level, manager, description, local_currency_id, default_payment_term_id,
        country_code, active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, 'LYC-FW', 'Lychee Sample Footwear Co., Ltd.', '0310999001',
        'Lot M1, Sample Industrial Park, Thu Duc, Ho Chi Minh City', 'en',
        '02873009900', 'hello@footwear-demo.example',
        1, 'Tran Minh Mau', 'Fictional footwear company for demonstration. Not for real business.',
        v_vnd, v_net30, 'VN', 'ACTIVE', now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.companies
        WHERE tenant_id = v_tenant_id AND code = 'LYC-FW'
    );

    SELECT id INTO v_company_id
    FROM lychee_erp.companies
    WHERE tenant_id = v_tenant_id AND code = 'LYC-FW';

    INSERT INTO lychee_erp.company_texts (
        tenant_id, company_id, locale, name, address, created_at, updated_at
    )
    SELECT v_tenant_id, v_company_id, src.locale, src.name, src.address, now(), now()
    FROM (
        VALUES
            ('zh_CN', '荔枝鞋业示例有限公司',
             '胡志明市守德市示例工业区 M1 号'),
            ('vi', 'Công ty TNHH Giày Mẫu Lychee',
             'Lô M1, Khu công nghiệp mẫu, Thủ Đức, TP. Hồ Chí Minh')
    ) AS src(locale, name, address)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.company_texts existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.locale = src.locale
    );

    INSERT INTO lychee_erp.factories (
        tenant_id, company_id, code, name, active_status, created_at, updated_at
    )
    SELECT v_tenant_id, v_company_id, 'HCM01', 'Thu Duc Plant', 'ACTIVE', now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.factories
        WHERE tenant_id = v_tenant_id AND company_id = v_company_id AND code = 'HCM01'
    );

    SELECT id INTO v_factory_id
    FROM lychee_erp.factories
    WHERE tenant_id = v_tenant_id AND company_id = v_company_id AND code = 'HCM01';

    INSERT INTO lychee_erp.departments (
        tenant_id, company_id, code, name, description, active_status, created_at, updated_at
    )
    SELECT v_tenant_id, v_company_id, src.code, src.name, src.description, 'ACTIVE', now(), now()
    FROM (
        VALUES
            ('CUT', 'Cutting shop', 'Cutting and stitching for the demo'),
            ('WH', 'Finished-goods warehouse', 'Warehouse for the demo')
    ) AS src(code, name, description)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.departments existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.code = src.code
    );

    INSERT INTO lychee_erp.suppliers (
        tenant_id, code, name, tax_id, supplier_type, active_status,
        address_local, phone, email, contact_person, currency_option_id,
        tax_class_id, description, created_at, updated_at
    )
    SELECT
        v_tenant_id, src.code, src.name, src.tax_id, src.supplier_type, 'ACTIVE',
        src.address_local, src.phone, src.email, src.contact_person, v_vnd,
        v_tax_domestic, 'Fictional demo supplier', now(), now()
    FROM (
        VALUES
            ('SUP-MAT', 'Sample Material Supplier', '0310999101', 'MATERIAL',
             'Binh Duong', '02743009901', 'material@footwear-demo.example', 'Le Ha Mau'),
            ('OUT-STITCH', 'Sample Stitching Workshop', '0310999102', 'OUTSOURCE',
             'Dong Nai', '02513009902', 'stitch@footwear-demo.example', 'Pham Gia Mau')
    ) AS src(code, name, tax_id, supplier_type, address_local, phone, email, contact_person)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.suppliers existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    SELECT id INTO v_supplier_out_id
    FROM lychee_erp.suppliers
    WHERE tenant_id = v_tenant_id AND code = 'OUT-STITCH';

    INSERT INTO lychee_erp.customers (
        tenant_id, code, name, short_name, tax_id, email, phone,
        address_billing, address_shipping, contact_person, contact_phone, contact_email,
        currency_option_id, tax_class_id, customer_type_option_id, remarks,
        active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, src.code, src.name, src.short_name, src.tax_id, src.email, src.phone,
        src.address, src.address, src.contact_person, src.phone, src.email,
        src.currency_id, src.tax_class_id, src.customer_type_id, 'Fictional demo customer',
        'ACTIVE', now(), now()
    FROM (
        VALUES
            ('CUS-DIST', 'Sample Distributor', 'Dist. Sample', '0310999201',
             'dist@footwear-demo.example', '02873009921',
             'District 1, Ho Chi Minh City', 'Nguyen An Mau',
             v_vnd, v_tax_domestic, v_cust_dist),
            ('CUS-EXP', 'Sample Export Buyer', 'Export Sample', '0990000001',
             'export@footwear-demo.example', '+65 6000 9901',
             '1 Sample Road, Singapore', 'Lee Sample',
             v_usd, v_tax_overseas, v_cust_key)
    ) AS src(code, name, short_name, tax_id, email, phone, address, contact_person,
             currency_id, tax_class_id, customer_type_id)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.customers existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    INSERT INTO lychee_erp.business_partners (
        tenant_id, partner_type, source_id, partner_code, partner_name, tax_id,
        payment_term_id, status, created_at, updated_at
    )
    SELECT
        s.tenant_id, 'SUPPLIER', s.id, s.code, s.name, s.tax_id,
        v_net30, 'ACTIVE', now(), now()
    FROM lychee_erp.suppliers s
    WHERE s.tenant_id = v_tenant_id
      AND s.code IN ('SUP-MAT', 'OUT-STITCH')
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.business_partners bp
          WHERE bp.tenant_id = s.tenant_id
            AND bp.partner_type = 'SUPPLIER'
            AND bp.source_id = s.id
      );

    INSERT INTO lychee_erp.business_partners (
        tenant_id, partner_type, source_id, partner_code, partner_name, tax_id,
        payment_term_id, status, created_at, updated_at
    )
    SELECT
        c.tenant_id, 'CUSTOMER', c.id, c.code, c.name, c.tax_id,
        v_net30, 'ACTIVE', now(), now()
    FROM lychee_erp.customers c
    WHERE c.tenant_id = v_tenant_id
      AND c.code IN ('CUS-DIST', 'CUS-EXP')
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.business_partners bp
          WHERE bp.tenant_id = c.tenant_id
            AND bp.partner_type = 'CUSTOMER'
            AND bp.source_id = c.id
      );

    INSERT INTO lychee_erp.warehouses (
        tenant_id, code, name, address, factory_id, is_mrp_relevant,
        warehouse_type, supplier_id, active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, src.code, src.name, 'Thu Duc', v_factory_id, src.mrp_relevant,
        src.warehouse_type, src.supplier_id, 'ACTIVE', now(), now()
    FROM (
        VALUES
            ('RM01', 'Raw-material warehouse', true, 'RAW_MATERIAL', NULL::bigint),
            ('FG01', 'Finished-goods warehouse', true, 'FINISHED_GOODS', NULL::bigint),
            ('OS01', 'Outsource warehouse', false, 'OUTSOURCE', v_supplier_out_id)
    ) AS src(code, name, mrp_relevant, warehouse_type, supplier_id)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.warehouses existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    INSERT INTO lychee_erp.colors (
        tenant_id, code, name, hex_code, active_status, created_at, updated_at
    )
    SELECT v_tenant_id, src.code, src.name, src.hex_code, 'ACTIVE', now(), now()
    FROM (
        VALUES
            ('BLK', 'Black', '#1A1A1A'),
            ('WHT', 'White', '#F4F4F4')
    ) AS src(code, name, hex_code)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.colors existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    INSERT INTO lychee_erp.product_sizes (
        tenant_id, code, name, sequence, active_status, created_at, updated_at
    )
    SELECT v_tenant_id, src.code, src.name, src.sequence, 'ACTIVE', now(), now()
    FROM (
        VALUES
            ('36', 'EU 36', 10),
            ('38', 'EU 38', 20),
            ('40', 'EU 40', 30)
    ) AS src(code, name, sequence)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.product_sizes existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    INSERT INTO lychee_erp.product_size_groups (
        tenant_id, code, name, active_status, created_at, updated_at
    )
    SELECT v_tenant_id, 'EU', 'Adult EU', 'ACTIVE', now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.product_size_groups
        WHERE tenant_id = v_tenant_id AND code = 'EU'
    );

    SELECT id INTO v_group_id
    FROM lychee_erp.product_size_groups
    WHERE tenant_id = v_tenant_id AND code = 'EU';

    INSERT INTO lychee_erp.product_size_group_items (
        tenant_id, size_group_id, product_size_id, sequence, created_at, updated_at
    )
    SELECT v_tenant_id, v_group_id, sz.id, sz.sequence, now(), now()
    FROM lychee_erp.product_sizes sz
    WHERE sz.tenant_id = v_tenant_id
      AND sz.code IN ('36', '38', '40')
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.product_size_group_items existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.size_group_id = v_group_id
            AND existing.product_size_id = sz.id
      );

    INSERT INTO lychee_erp.product_models (
        tenant_id, code, name, description, size_group_id, active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, 'SNK01', 'Court sneaker', 'Fictional demo style, black and white, EU 36/38/40.',
        v_group_id, 'ACTIVE', now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.product_models
        WHERE tenant_id = v_tenant_id AND code = 'SNK01'
    );

    SELECT id INTO v_model_id
    FROM lychee_erp.product_models
    WHERE tenant_id = v_tenant_id AND code = 'SNK01';

    INSERT INTO lychee_erp.product_model_colors (
        tenant_id, product_model_id, color_id, sku_code, sequence, created_at, updated_at
    )
    SELECT v_tenant_id, v_model_id, col.id, col.code, src.sequence, now(), now()
    FROM (
        VALUES
            ('BLK', 10),
            ('WHT', 20)
    ) AS src(color_code, sequence)
    JOIN lychee_erp.colors col
        ON col.tenant_id = v_tenant_id
       AND col.code = src.color_code
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.product_model_colors existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.product_model_id = v_model_id
          AND existing.color_id = col.id
    );

    INSERT INTO lychee_erp.product_model_size_codes (
        tenant_id, product_model_id, color_id, product_size_id, sku_code, created_at, updated_at
    )
    SELECT v_tenant_id, v_model_id, col.id, sz.id, sz.code, now(), now()
    FROM lychee_erp.colors col
    JOIN lychee_erp.product_sizes sz
        ON sz.tenant_id = col.tenant_id
    WHERE col.tenant_id = v_tenant_id
      AND col.code IN ('BLK', 'WHT')
      AND sz.code IN ('36', '38', '40')
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.product_model_size_codes existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.product_model_id = v_model_id
            AND existing.color_id = col.id
            AND existing.product_size_id = sz.id
      );

    INSERT INTO lychee_erp.material_categories (
        tenant_id, code, name, level, description, code_strategy, is_seq_shared,
        active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, src.code, src.name, 1, 'Fictional demo category', src.code_strategy, false,
        'ACTIVE', now(), now()
    FROM (
        VALUES
            ('CAT-FG', 'Finished shoes', 'FASHION_VARIANT'),
            ('CAT-RM', 'Footwear materials', 'MANUAL'),
            ('CAT-HIBE', 'Footwear accessories', 'MANUAL'),
            ('CAT-PACK', 'Shoe boxes', 'MANUAL')
    ) AS src(code, name, code_strategy)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.material_categories existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    SELECT id INTO v_cat_fg FROM lychee_erp.material_categories
    WHERE tenant_id = v_tenant_id AND code = 'CAT-FG';
    SELECT id INTO v_cat_rm FROM lychee_erp.material_categories
    WHERE tenant_id = v_tenant_id AND code = 'CAT-RM';
    SELECT id INTO v_cat_hibe FROM lychee_erp.material_categories
    WHERE tenant_id = v_tenant_id AND code = 'CAT-HIBE';
    SELECT id INTO v_cat_pack FROM lychee_erp.material_categories
    WHERE tenant_id = v_tenant_id AND code = 'CAT-PACK';

    INSERT INTO lychee_erp.materials (
        tenant_id, material_category_id, material_type_id, valuation_class_id, tax_class_id,
        code, name, specification, base_unit_id, purchase_unit_id, sales_unit_id,
        is_unlimited_over_receipt, low_level_code, is_fashion_variant, active_status,
        created_at, updated_at
    )
    SELECT
        v_tenant_id,
        CASE src.material_type
            WHEN 'RM' THEN v_cat_rm
            WHEN 'HIBE' THEN v_cat_hibe
            ELSE v_cat_pack
        END,
        CASE src.material_type
            WHEN 'RM' THEN v_type_rm
            WHEN 'HIBE' THEN v_type_hibe
            ELSE v_type_pack
        END,
        CASE src.material_type
            WHEN 'RM' THEN v_vc_roh
            WHEN 'HIBE' THEN v_vc_hibe
            ELSE v_vc_pack
        END,
        v_tax_mat,
        src.code, src.name, 'Fictional demo material', src.unit_id, src.unit_id, src.unit_id,
        true, 1, false, 'ACTIVE', now(), now()
    FROM (
        VALUES
            ('RM-UPPER-BLK', 'Black upper', 'RM', v_unit_piece),
            ('RM-UPPER-WHT', 'White upper', 'RM', v_unit_piece),
            ('RM-SOLE', 'Rubber sole', 'RM', v_unit_piece),
            ('RM-LINING', 'Lining', 'RM', v_unit_piece),
            ('HIBE-LACE', 'Shoelace', 'HIBE', v_unit_piece),
            ('HIBE-GLUE', 'Glue', 'HIBE', v_unit_kg),
            ('PACK-BOX', 'Shoe box', 'PACK', v_unit_piece)
    ) AS src(code, name, material_type, unit_id)
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.materials existing
        WHERE existing.tenant_id = v_tenant_id AND existing.code = src.code
    );

    INSERT INTO lychee_erp.materials (
        tenant_id, material_category_id, material_type_id, valuation_class_id, tax_class_id,
        product_model_id, color_id, product_size_id,
        code, name, specification,
        base_unit_id, purchase_unit_id, sales_unit_id,
        is_unlimited_over_receipt, low_level_code, is_fashion_variant, active_status,
        created_at, updated_at
    )
    SELECT
        v_tenant_id, v_cat_fg, v_type_fg, v_vc_fert, v_tax_mat,
        v_model_id, col.id, sz.id,
        'SNK01-' || btrim(pmc.sku_code) || btrim(pmsc.sku_code),
        concat_ws(' ', 'SNK01-' || btrim(pmc.sku_code), col.name, 'Court sneaker', sz.name),
        'Fictional demo style',
        v_unit_pair, v_unit_pair, v_unit_pair,
        true, 0, true, 'ACTIVE', now(), now()
    FROM lychee_erp.product_model_colors pmc
    JOIN lychee_erp.colors col ON col.id = pmc.color_id
    JOIN lychee_erp.product_model_size_codes pmsc
        ON pmsc.tenant_id = pmc.tenant_id
       AND pmsc.product_model_id = pmc.product_model_id
       AND pmsc.color_id = pmc.color_id
    JOIN lychee_erp.product_sizes sz ON sz.id = pmsc.product_size_id
    WHERE pmc.tenant_id = v_tenant_id
      AND pmc.product_model_id = v_model_id
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.materials existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.code = 'SNK01-' || btrim(pmc.sku_code) || btrim(pmsc.sku_code)
      );

    SELECT count(*)
    INTO v_sku_count
    FROM lychee_erp.materials
    WHERE tenant_id = v_tenant_id
      AND code IN (
          'SNK01-BLK36', 'SNK01-BLK38', 'SNK01-BLK40',
          'SNK01-WHT36', 'SNK01-WHT38', 'SNK01-WHT40'
      );
    IF v_sku_count <> 6 THEN
        RAISE EXCEPTION 'expected 6 SNK01 finished-good SKUs, found %', v_sku_count;
    END IF;

    INSERT INTO lychee_erp.material_factories (
        tenant_id, factory_id, material_id, receiving_warehouse_id, issue_warehouse_id,
        is_batch_mandatory, is_backflush, under_issue_tolerance, under_delivery_tolerance,
        created_at, updated_at
    )
    SELECT
        v_tenant_id,
        v_factory_id,
        m.id,
        wh_recv.id,
        wh_issue.id,
        false, false, 0, 0, now(), now()
    FROM lychee_erp.materials m
    JOIN lychee_erp.warehouses wh_recv
        ON wh_recv.tenant_id = m.tenant_id
       AND wh_recv.code = CASE WHEN m.is_fashion_variant THEN 'FG01' ELSE 'RM01' END
    JOIN lychee_erp.warehouses wh_issue
        ON wh_issue.tenant_id = m.tenant_id
       AND wh_issue.code = CASE WHEN m.is_fashion_variant THEN 'FG01' ELSE 'RM01' END
    WHERE m.tenant_id = v_tenant_id
      AND (
          m.code IN (
              'RM-UPPER-BLK', 'RM-UPPER-WHT', 'RM-SOLE', 'RM-LINING',
              'HIBE-LACE', 'HIBE-GLUE', 'PACK-BOX'
          )
          OR m.code LIKE 'SNK01-%'
      )
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.material_factories existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.factory_id = v_factory_id
            AND existing.material_id = m.id
      );

    INSERT INTO lychee_erp.fiscal_periods (
        tenant_id, company_id, fiscal_year, period_no, start_date, end_date,
        is_closed, created_at, updated_at
    )
    SELECT
        v_tenant_id,
        v_company_id,
        extract(year FROM month_start)::integer,
        extract(month FROM month_start)::integer,
        month_start::date,
        (month_start + interval '1 month' - interval '1 day')::date,
        false, now(), now()
    FROM generate_series(date '2026-01-01', date '2027-03-01', interval '1 month') AS month_start
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.fiscal_periods existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.fiscal_year = extract(year FROM month_start)::integer
          AND existing.period_no = extract(month FROM month_start)::integer
    );

    INSERT INTO lychee_erp.inventory_periods (
        tenant_id, factory_id, fiscal_year, period_no, start_date, end_date,
        is_closed, created_at, updated_at
    )
    SELECT
        v_tenant_id,
        v_factory_id,
        extract(year FROM month_start)::integer,
        extract(month FROM month_start)::integer,
        month_start::date,
        (month_start + interval '1 month' - interval '1 day')::date,
        false, now(), now()
    FROM generate_series(date '2026-01-01', date '2027-03-01', interval '1 month') AS month_start
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.inventory_periods existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.factory_id = v_factory_id
          AND existing.fiscal_year = extract(year FROM month_start)::integer
          AND existing.period_no = extract(month FROM month_start)::integer
    );

    INSERT INTO lychee_erp.exchange_rates (
        tenant_id, company_id, from_currency_id, to_currency_id,
        rate_date, rate_type, rate, remarks, created_at, updated_at
    )
    SELECT
        v_tenant_id, v_company_id, v_usd, v_vnd,
        date '2026-01-01', 'STANDARD', 25000, 'Fictional demo rate, not a market quote.', now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.exchange_rates existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.from_currency_id = v_usd
          AND existing.to_currency_id = v_vnd
          AND existing.rate_type = 'STANDARD'
          AND existing.rate_date = date '2026-01-01'
    );

    INSERT INTO lychee_erp.fi_costing_policies (
        tenant_id, company_id, default_cost_method, variance_settlement, oh_absorption_basis,
        require_posted_cost_run_on_close, require_standard_cost_on_stock_post,
        created_at, updated_at
    )
    SELECT
        v_tenant_id, v_company_id, 'STANDARD_COST', 'FULL_TO_PL', 'LABOR_HOURS',
        false, true, now(), now()
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.fi_costing_policies existing
        WHERE existing.tenant_id = v_tenant_id AND existing.company_id = v_company_id
    );

    SELECT id INTO v_period_id
    FROM lychee_erp.fiscal_periods
    WHERE tenant_id = v_tenant_id
      AND company_id = v_company_id
      AND fiscal_year = 2026
      AND period_no = 1;

    INSERT INTO lychee_erp.material_costs (
        tenant_id, company_id, material_id, fiscal_period_id,
        cost_method, unit_cost, material_cost, labor_cost, overhead_cost,
        is_active, calculated_at, created_at, updated_at
    )
    SELECT
        v_tenant_id, v_company_id, m.id, v_period_id,
        'STANDARD_COST', src.unit_cost, src.unit_cost, 0, 0,
        true, now(), now(), now()
    FROM (
        VALUES
            ('RM-UPPER-BLK', 45000::numeric),
            ('RM-UPPER-WHT', 45000::numeric),
            ('RM-SOLE', 35000::numeric),
            ('RM-LINING', 12000::numeric),
            ('HIBE-LACE', 3000::numeric),
            ('HIBE-GLUE', 80000::numeric),
            ('PACK-BOX', 8000::numeric),
            ('SNK01-BLK36', 250000::numeric),
            ('SNK01-BLK38', 250000::numeric),
            ('SNK01-BLK40', 250000::numeric),
            ('SNK01-WHT36', 250000::numeric),
            ('SNK01-WHT38', 250000::numeric),
            ('SNK01-WHT40', 250000::numeric)
    ) AS src(code, unit_cost)
    JOIN lychee_erp.materials m
        ON m.tenant_id = v_tenant_id
       AND m.code = src.code
    WHERE NOT EXISTS (
        SELECT 1 FROM lychee_erp.material_costs existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.material_id = m.id
          AND existing.fiscal_period_id = v_period_id
          AND existing.cost_method = 'STANDARD_COST'
    );

    SELECT count(*)
    INTO v_cost_count
    FROM lychee_erp.material_costs mc
    JOIN lychee_erp.materials m ON m.id = mc.material_id
    WHERE mc.tenant_id = v_tenant_id
      AND mc.company_id = v_company_id
      AND mc.fiscal_period_id = v_period_id
      AND mc.cost_method = 'STANDARD_COST'
      AND m.code IN (
          'RM-UPPER-BLK', 'RM-UPPER-WHT', 'RM-SOLE', 'RM-LINING',
          'HIBE-LACE', 'HIBE-GLUE', 'PACK-BOX',
          'SNK01-BLK36', 'SNK01-BLK38', 'SNK01-BLK40',
          'SNK01-WHT36', 'SNK01-WHT38', 'SNK01-WHT40'
      );
    IF v_cost_count <> 13 THEN
        RAISE EXCEPTION 'expected 13 demo standard costs on 2026-01, found %', v_cost_count;
    END IF;

    INSERT INTO lychee_erp.bill_of_materials (
        tenant_id, product_material_id, version, valid_from, description,
        bom_status, approved_by, approved_at, created_at, updated_at
    )
    SELECT
        v_tenant_id, m.id, 'V1', date '2026-01-01', 'Single-level demo usage',
        'APPROVED', v_user_id, now(), now(), now()
    FROM lychee_erp.materials m
    WHERE m.tenant_id = v_tenant_id
      AND m.code IN (
          'SNK01-BLK36', 'SNK01-BLK38', 'SNK01-BLK40',
          'SNK01-WHT36', 'SNK01-WHT38', 'SNK01-WHT40'
      )
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.bill_of_materials existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.product_material_id = m.id
            AND existing.version = 'V1'
      );

    INSERT INTO lychee_erp.bom_items (
        tenant_id, bom_id, item_no, component_material_id, quantity, scrap_rate,
        is_backflush, substitution_strategy, active_status, created_at, updated_at
    )
    SELECT
        v_tenant_id, bom.id, src.item_no, comp.id, src.qty, 0,
        false, 'MANUAL', 'ACTIVE', now(), now()
    FROM lychee_erp.bill_of_materials bom
    JOIN lychee_erp.materials fg ON fg.id = bom.product_material_id
    JOIN lychee_erp.colors col ON col.id = fg.color_id
    JOIN LATERAL (
        VALUES
            (10, CASE col.code
                WHEN 'BLK' THEN 'RM-UPPER-BLK'
                WHEN 'WHT' THEN 'RM-UPPER-WHT'
            END, 2::numeric),
            (20, 'RM-SOLE', 2::numeric),
            (30, 'RM-LINING', 2::numeric),
            (40, 'HIBE-LACE', 2::numeric),
            (50, 'HIBE-GLUE', 0.030000),
            (60, 'PACK-BOX', 1::numeric)
    ) AS src(item_no, component_code, qty) ON src.component_code IS NOT NULL
    JOIN lychee_erp.materials comp
        ON comp.tenant_id = v_tenant_id
       AND comp.code = src.component_code
    WHERE bom.tenant_id = v_tenant_id
      AND bom.version = 'V1'
      AND fg.code LIKE 'SNK01-%'
      AND NOT EXISTS (
          SELECT 1 FROM lychee_erp.bom_items existing
          WHERE existing.tenant_id = v_tenant_id
            AND existing.bom_id = bom.id
            AND existing.item_no = src.item_no
      );

    IF EXISTS (
        SELECT bom.id
        FROM lychee_erp.bill_of_materials bom
        JOIN lychee_erp.materials fg ON fg.id = bom.product_material_id
        LEFT JOIN lychee_erp.bom_items bi ON bi.bom_id = bom.id
        WHERE bom.tenant_id = v_tenant_id
          AND bom.version = 'V1'
          AND fg.code IN (
              'SNK01-BLK36', 'SNK01-BLK38', 'SNK01-BLK40',
              'SNK01-WHT36', 'SNK01-WHT38', 'SNK01-WHT40'
          )
        GROUP BY bom.id
        HAVING count(bi.id) < 6
    ) THEN
        RAISE EXCEPTION 'each SNK01 V1 BOM must have 6 component lines';
    END IF;

    UPDATE lychee_erp.users
    SET company_id = v_company_id,
        factory_id = v_factory_id,
        updated_at = now()
    WHERE id = v_user_id
      AND tenant_id = v_tenant_id
      AND company_id IS NULL;

    RAISE NOTICE 'footwear master seed prepared for tenant %', v_tenant_id;
END
$seed$;

SELECT
    'companies' AS table_name,
    count(*) AS row_count
FROM lychee_erp.companies
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'factories', count(*) FROM lychee_erp.factories
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'departments', count(*) FROM lychee_erp.departments
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'warehouses', count(*) FROM lychee_erp.warehouses
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'suppliers', count(*) FROM lychee_erp.suppliers
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'customers', count(*) FROM lychee_erp.customers
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'business_partners', count(*) FROM lychee_erp.business_partners
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'materials', count(*) FROM lychee_erp.materials
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'bill_of_materials', count(*) FROM lychee_erp.bill_of_materials
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'bom_items', count(*) FROM lychee_erp.bom_items
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
UNION ALL
SELECT 'material_costs', count(*) FROM lychee_erp.material_costs
WHERE tenant_id = (SELECT id FROM lychee_erp.tenants WHERE code = 'footwear')
ORDER BY table_name;

-- Review the counts above, then commit in this same session:
-- COMMIT;
