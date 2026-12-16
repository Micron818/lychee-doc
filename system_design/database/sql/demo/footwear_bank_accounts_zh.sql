-- Demo bank accounts for tenant code `footwear`.
-- Run this after a footwear master-data seed. Display names are Chinese.
--
-- Company LYC-FW gets three accounts, bound to the provisioned cash GL accounts:
--   CASH-VND  -> 1001 库存现金
--   BANK-VND  -> 100202 越南技商银行-越盾户, default VND account
--   BANK-USD  -> 100201 汇丰银行-香港账户, default USD account
-- The account holder is the company name already stored on LYC-FW.
--
-- Each existing business partner from the demo seeds gets one collection
-- account. SUP-HIBE is included when that supplier has been added.
-- The account name copies the partner name.
--
-- Re-running skips an account that already exists. Company accounts are
-- matched by account_code. Partner accounts are matched by partner and
-- account number. footwear_master_data_clear.sql removes these rows.
--
-- The script opens a transaction and does not commit. In psql, review the
-- rows, then run COMMIT; or ROLLBACK;
--
--   psql "host=localhost port=5432 dbname=lychee-demo user=lychee_erp" -v ON_ERROR_STOP=1
--   \i lychee-doc/system_design/database/sql/demo/footwear_bank_accounts_zh.sql
--   COMMIT;

BEGIN;

DO $seed$
DECLARE
    v_tenant_id bigint;
    v_company_id bigint;
    v_company_name varchar(100);
    v_vnd bigint;
    v_usd bigint;
    v_gl_cash bigint;
    v_gl_vnd bigint;
    v_gl_usd bigint;
    v_company_accounts integer;
    v_partner_accounts integer;
BEGIN
    SELECT id
    INTO v_tenant_id
    FROM lychee_erp.tenants
    WHERE code = 'footwear'
      AND active_status = 'ACTIVE';
    IF v_tenant_id IS NULL THEN
        RAISE EXCEPTION 'active tenant footwear was not found';
    END IF;

    SELECT id, name
    INTO v_company_id, v_company_name
    FROM lychee_erp.companies
    WHERE tenant_id = v_tenant_id
      AND code = 'LYC-FW';
    IF v_company_id IS NULL THEN
        RAISE EXCEPTION 'footwear company LYC-FW was not found; load a master-data seed first';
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
    SELECT ov.id
    INTO v_usd
    FROM lychee_erp.option_values ov
    JOIN lychee_erp.option_categories oc
        ON oc.id = ov.category_id
       AND oc.tenant_id = ov.tenant_id
    WHERE ov.tenant_id = v_tenant_id
      AND oc.code = 'CURRENCY'
      AND ov.code = 'USD';
    IF v_vnd IS NULL OR v_usd IS NULL THEN
        RAISE EXCEPTION 'footwear is missing option CURRENCY/VND or CURRENCY/USD';
    END IF;

    SELECT id INTO v_gl_cash
    FROM lychee_erp.gl_accounts
    WHERE tenant_id = v_tenant_id AND code = '1001';
    SELECT id INTO v_gl_vnd
    FROM lychee_erp.gl_accounts
    WHERE tenant_id = v_tenant_id AND code = '100202';
    SELECT id INTO v_gl_usd
    FROM lychee_erp.gl_accounts
    WHERE tenant_id = v_tenant_id AND code = '100201';
    IF v_gl_cash IS NULL OR v_gl_vnd IS NULL OR v_gl_usd IS NULL THEN
        RAISE EXCEPTION 'footwear is missing GL account 1001, 100201, or 100202';
    END IF;

    INSERT INTO lychee_erp.company_bank_accounts (
        tenant_id, company_id, account_code, account_name, account_type,
        bank_name, bank_branch, account_no, account_holder,
        currency_option_id, gl_account_id, is_default, status, remarks,
        created_at, updated_at
    )
    SELECT
        v_tenant_id, v_company_id, src.account_code, src.account_name, src.account_type,
        src.bank_name, src.bank_branch, src.account_no, v_company_name,
        src.currency_id, src.gl_account_id, src.is_default, 'ACTIVE', '虚构演示账户',
        now(), now()
    FROM (
        VALUES
            ('CASH-VND', '库存现金', 'CASH', NULL::varchar, NULL::varchar, NULL::varchar,
             v_vnd, v_gl_cash, false),
            ('BANK-VND', '越盾基本户', 'BANK', '越南技商银行', '守德支行', '19036699001234',
             v_vnd, v_gl_vnd, true),
            ('BANK-USD', '美元基本户', 'BANK', '汇丰银行', '香港分行', '848990012345',
             v_usd, v_gl_usd, true)
    ) AS src(account_code, account_name, account_type, bank_name, bank_branch, account_no,
             currency_id, gl_account_id, is_default)
    WHERE NOT EXISTS (
        SELECT 1
        FROM lychee_erp.company_bank_accounts existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.company_id = v_company_id
          AND existing.account_code = src.account_code
    );

    INSERT INTO lychee_erp.partner_bank_accounts (
        tenant_id, partner_id, bank_name, bank_branch, account_no, account_name,
        currency_option_id, is_default, status, remarks, created_at, updated_at
    )
    SELECT
        v_tenant_id, bp.id, src.bank_name, src.bank_branch, src.account_no, bp.partner_name,
        src.currency_id,
        NOT EXISTS (
            SELECT 1
            FROM lychee_erp.partner_bank_accounts current_default
            WHERE current_default.tenant_id = v_tenant_id
              AND current_default.partner_id = bp.id
              AND current_default.is_default = true
        ),
        'ACTIVE', '虚构演示账户', now(), now()
    FROM (
        VALUES
            ('SUP-MAT', '越南投资发展银行', '平阳支行', '19009901004567', v_vnd),
            ('SUP-HIBE', '越南西贡商信银行', '西宁支行', '19009903004567', v_vnd),
            ('OUT-STITCH', '越南农业银行', '同奈支行', '19009902004567', v_vnd),
            ('CUS-DIST', '越南外贸银行', '第一郡支行', '19009921004567', v_vnd),
            ('CUS-EXP', '星展银行', '新加坡分行', '07209901004567', v_usd)
    ) AS src(partner_code, bank_name, bank_branch, account_no, currency_id)
    JOIN lychee_erp.business_partners bp
        ON bp.tenant_id = v_tenant_id
       AND bp.partner_code = src.partner_code
    WHERE NOT EXISTS (
        SELECT 1
        FROM lychee_erp.partner_bank_accounts existing
        WHERE existing.tenant_id = v_tenant_id
          AND existing.partner_id = bp.id
          AND existing.account_no = src.account_no
    );

    SELECT count(*)
    INTO v_company_accounts
    FROM lychee_erp.company_bank_accounts
    WHERE tenant_id = v_tenant_id
      AND company_id = v_company_id
      AND account_code IN ('CASH-VND', 'BANK-VND', 'BANK-USD');
    IF v_company_accounts <> 3 THEN
        RAISE EXCEPTION 'expected 3 company bank accounts, found %', v_company_accounts;
    END IF;

    SELECT count(*)
    INTO v_partner_accounts
    FROM lychee_erp.partner_bank_accounts pba
    JOIN lychee_erp.business_partners bp ON bp.id = pba.partner_id
    WHERE pba.tenant_id = v_tenant_id
      AND bp.partner_code IN ('SUP-MAT', 'OUT-STITCH', 'CUS-DIST', 'CUS-EXP');
    IF v_partner_accounts < 4 THEN
        RAISE EXCEPTION 'expected bank accounts for SUP-MAT, OUT-STITCH, CUS-DIST, and CUS-EXP';
    END IF;

    RAISE NOTICE 'footwear bank accounts prepared for tenant %', v_tenant_id;
END
$seed$;

SELECT
    'company' AS owner_kind,
    c.code AS owner_code,
    a.account_code AS account_code,
    a.account_name,
    a.account_type,
    a.bank_name,
    a.account_no,
    a.is_default
FROM lychee_erp.company_bank_accounts a
JOIN lychee_erp.companies c ON c.id = a.company_id
JOIN lychee_erp.tenants t ON t.id = a.tenant_id
WHERE t.code = 'footwear'
  AND c.code = 'LYC-FW'
  AND a.account_code IN ('CASH-VND', 'BANK-VND', 'BANK-USD')
UNION ALL
SELECT
    'partner',
    bp.partner_code,
    pba.account_no,
    pba.account_name,
    NULL,
    pba.bank_name,
    pba.account_no,
    pba.is_default
FROM lychee_erp.partner_bank_accounts pba
JOIN lychee_erp.business_partners bp ON bp.id = pba.partner_id
JOIN lychee_erp.tenants t ON t.id = pba.tenant_id
WHERE t.code = 'footwear'
  AND bp.partner_code IN ('SUP-MAT', 'SUP-HIBE', 'OUT-STITCH', 'CUS-DIST', 'CUS-EXP')
ORDER BY owner_kind, owner_code;

-- Review the rows above, then commit in this same session:
-- COMMIT;
