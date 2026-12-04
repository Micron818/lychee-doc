 

DROP TABLE IF EXISTS lychee_erp.bom_item_substitutes CASCADE
;

CREATE TABLE lychee_erp.bom_item_substitutes
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	bom_item_id bigint NOT NULL,
	material_id bigint NOT NULL,
	priority integer NOT NULL,
	conversion_factor numeric(18,6) NOT NULL   DEFAULT 1,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT bom_item_substitutes_pkey
	PRIMARY KEY (id)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT uk_bom_item_substitutes_material UNIQUE (tenant_id,bom_item_id,material_id)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT uk_bom_item_substitutes_priority UNIQUE (tenant_id,bom_item_id,priority)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT ck_bom_item_substitutes_priority CHECK (priority >= 1)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT ck_bom_item_substitutes_conversion_factor CHECK (conversion_factor > 0)
;

CREATE INDEX ix_bom_item_substitutes_item ON lychee_erp.bom_item_substitutes (bom_item_id ASC)
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT fk_bom_item_substitutes_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT fk_bom_item_substitutes_item
	FOREIGN KEY (bom_item_id) REFERENCES lychee_erp.bom_items (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT fk_bom_item_substitutes_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT fk_bom_item_substitutes_created_by
	FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.bom_item_substitutes ADD CONSTRAINT fk_bom_item_substitutes_updated_by
	FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;
