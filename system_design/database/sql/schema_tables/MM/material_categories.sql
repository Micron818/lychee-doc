 

DROP TABLE IF EXISTS lychee_erp.material_categories CASCADE
;

CREATE TABLE lychee_erp.material_categories
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	parent_id bigint NULL,
	code varchar(50) NOT NULL,
	name varchar(100) NULL,
	level integer NOT NULL,
	description text NULL,
	code_strategy varchar(30) NULL,
	code_prefix varchar(20) NULL,
	seq_length integer NULL,
	date_format varchar(20) NULL,
	is_seq_shared boolean NOT NULL DEFAULT false,
	active_status varchar(20) NOT NULL DEFAULT 'ACTIVE',    -- ACTIVE, INACTIVE
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT material_categories_pkey
	PRIMARY KEY (id)
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT uk_material_categories_tenant_code UNIQUE (tenant_id,code)
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT ck_material_categories_prefix
	CHECK (code_prefix IS NULL OR code_prefix ~ '^[A-Z0-9_-]{1,20}$')
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT ck_material_categories_seq_length
	CHECK (seq_length IS NULL OR (seq_length >= 2 AND seq_length <= 10))
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT ck_material_categories_shared
	CHECK (NOT (parent_id IS NULL AND is_seq_shared = true))
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT ck_material_categories_strategy
	CHECK (code_strategy IS NULL OR code_strategy IN ('FASHION_VARIANT', 'SEQUENTIAL', 'MANUAL'))
;

CREATE INDEX idx_material_categories_parent ON lychee_erp.material_categories (parent_id ASC)
;

CREATE INDEX idx_material_categories_strategy ON lychee_erp.material_categories (tenant_id ASC, code_strategy ASC)
	WHERE code_strategy IS NOT NULL
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT fk_material_categories_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT fk_material_categories_parent
	FOREIGN KEY (parent_id) REFERENCES lychee_erp.material_categories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT fk_material_categories_created_by
	FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.material_categories ADD CONSTRAINT fk_material_categories_updated_by
	FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.material_categories.code_strategy
	IS '编码策略: FASHION_VARIANT(款色码变体), SEQUENTIAL(序列流水号), MANUAL(手工输入). 为空则继承父分类'
;

COMMENT ON COLUMN lychee_erp.material_categories.code_prefix
	IS '自定义编码前缀 (仅限大写英文字母、数字及连字符，如 FAB, MAT-01). 若为空则默认使用分类自身 code 作为流水号前缀'
;

COMMENT ON COLUMN lychee_erp.material_categories.seq_length
	IS '流水号长度 (补零位宽 2~10 位). 数据库允许为空以支持向上继承，全链为空时由系统服务默认 5 位'
;

COMMENT ON COLUMN lychee_erp.material_categories.date_format
	IS '可选静态日期掩码 (如 yyMM). 主数据建议为空 (主数据跨期永不重置)'
;

COMMENT ON COLUMN lychee_erp.material_categories.is_seq_shared
	IS '是否与上级号池属主共用同一流水号池 (true 时 seq_key 锚定号池属主分类 ID)'
;

COMMENT ON COLUMN lychee_erp.material_categories.active_status
	IS 'ACTIVE, INACTIVE'
;
