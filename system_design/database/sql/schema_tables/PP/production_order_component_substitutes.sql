 

DROP TABLE IF EXISTS lychee_erp.production_order_component_substitutes CASCADE
;

CREATE TABLE lychee_erp.production_order_component_substitutes
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	production_order_component_id bigint NOT NULL,
	material_id bigint NOT NULL,
	priority integer NOT NULL,
	conversion_factor numeric(18,6) NOT NULL   DEFAULT 1,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT production_order_component_substitutes_pkey
	PRIMARY KEY (id)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT uk_po_component_substitutes_material UNIQUE (tenant_id,production_order_component_id,material_id)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT uk_po_component_substitutes_priority UNIQUE (tenant_id,production_order_component_id,priority)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT ck_po_component_substitutes_priority CHECK (priority >= 1)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT ck_po_component_substitutes_conversion_factor CHECK (conversion_factor > 0)
;

CREATE INDEX ix_po_component_substitutes_component ON lychee_erp.production_order_component_substitutes (production_order_component_id ASC)
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT fk_po_component_substitutes_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT fk_po_component_substitutes_component
	FOREIGN KEY (production_order_component_id) REFERENCES lychee_erp.production_order_components (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT fk_po_component_substitutes_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT fk_po_component_substitutes_created_by
	FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.production_order_component_substitutes ADD CONSTRAINT fk_po_component_substitutes_updated_by
	FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action
;
