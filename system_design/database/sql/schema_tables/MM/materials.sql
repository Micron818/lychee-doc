 

DROP TABLE IF EXISTS lychee_erp.materials CASCADE
;

CREATE TABLE lychee_erp.materials
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	code varchar(50) NOT NULL,
	material_category_id bigint NOT NULL,
	material_type_id bigint NULL,
	valuation_class_id bigint NULL,
	tax_class_id bigint NULL,
	product_model_id bigint NULL,
	color_id bigint NULL,
	product_size_id bigint NULL,
	name varchar(200) NOT NULL,
	specification text NULL,
	base_unit_id bigint NOT NULL,
	purchase_unit_id bigint NULL,
	sales_unit_id bigint NULL,
	active_status varchar(20) NOT NULL DEFAULT 'ACTIVE',    -- ACTIVE, INACTIVE
	is_unlimited_over_receipt boolean NOT NULL   DEFAULT true,
	over_receipt_tolerance numeric(18,6) NULL,
	low_level_code integer NOT NULL DEFAULT 0,
	is_fashion_variant boolean NOT NULL DEFAULT false,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT materials_pkey
	PRIMARY KEY (id)
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT uk_materials_tenant_code UNIQUE (tenant_id,code)
;

CREATE UNIQUE INDEX uk_materials_tenant_fashion_variant_color
    ON lychee_erp.materials (tenant_id, product_model_id, color_id, product_size_id)
    WHERE is_fashion_variant = true
      AND product_model_id IS NOT NULL
      AND color_id IS NOT NULL
      AND product_size_id IS NOT NULL
;

CREATE UNIQUE INDEX uk_materials_tenant_fashion_variant_nocolor
    ON lychee_erp.materials (tenant_id, product_model_id, product_size_id)
    WHERE is_fashion_variant = true
      AND product_model_id IS NOT NULL
      AND color_id IS NULL
      AND product_size_id IS NOT NULL
;

CREATE INDEX idx_materials_fashion_variant
    ON lychee_erp.materials (tenant_id ASC, is_fashion_variant ASC, product_model_id ASC)
;

CREATE INDEX idx_materials_color ON lychee_erp.materials (color_id ASC)
;

CREATE INDEX idx_materials_product_model ON lychee_erp.materials (product_model_id ASC)
;

CREATE INDEX idx_materials_category ON lychee_erp.materials (material_category_id ASC)
;

CREATE INDEX idx_materials_base_unit ON lychee_erp.materials (base_unit_id ASC)
;

CREATE INDEX idx_materials_product_size ON lychee_erp.materials (product_size_id ASC)
;

CREATE INDEX idx_materials_type ON lychee_erp.materials (material_type_id ASC)
;

CREATE INDEX idx_materials_valuation_class ON lychee_erp.materials (valuation_class_id ASC)
;

CREATE INDEX ix_materials_tax_class ON lychee_erp.materials (tax_class_id ASC)
;

CREATE INDEX idx_materials_llc ON lychee_erp.materials (tenant_id ASC, low_level_code ASC)
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_category
	FOREIGN KEY (material_category_id) REFERENCES lychee_erp.material_categories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_type
	FOREIGN KEY (material_type_id) REFERENCES lychee_erp.material_types (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_valuation_class
	FOREIGN KEY (valuation_class_id) REFERENCES lychee_erp.valuation_classes (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_tax_class
	FOREIGN KEY (tax_class_id) REFERENCES lychee_erp.tax_classes (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_product_model
	FOREIGN KEY (product_model_id) REFERENCES lychee_erp.product_models (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_color
	FOREIGN KEY (color_id) REFERENCES lychee_erp.colors (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_product_size
	FOREIGN KEY (product_size_id) REFERENCES lychee_erp.product_sizes (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_base_unit
	FOREIGN KEY (base_unit_id) REFERENCES lychee_erp.material_units (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_purchase_unit
	FOREIGN KEY (purchase_unit_id) REFERENCES lychee_erp.material_units (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_sales_unit
	FOREIGN KEY (sales_unit_id) REFERENCES lychee_erp.material_units (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_created_by
	FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.materials ADD CONSTRAINT fk_materials_updated_by
	FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.materials.active_status
	IS 'ACTIVE, INACTIVE'
;

COMMENT ON COLUMN lychee_erp.materials.is_fashion_variant
	IS '物化标记: 所属物料分类是否生效 FASHION_VARIANT 变体策略 (用于变体子系统索引与查询分流)'
;
