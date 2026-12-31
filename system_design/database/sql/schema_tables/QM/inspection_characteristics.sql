DROP TABLE IF EXISTS lychee_erp.inspection_characteristics CASCADE;

CREATE TABLE lychee_erp.inspection_characteristics
(
    id bigserial NOT NULL,
    tenant_id bigint NOT NULL,
    code varchar(50) NOT NULL,
    name varchar(100) NOT NULL,
    description text NULL,
    data_type varchar(20) NOT NULL, -- NUMERIC, BOOLEAN, TEXT
    uom_id bigint NULL, -- Unit of Measure for the characteristic (e.g., cm, kg)
    active_status varchar(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE
    created_at timestamp without time zone NULL,
    updated_at timestamp without time zone NULL,
    created_by bigint NULL,
    updated_by bigint NULL
);

ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT inspection_characteristics_pkey PRIMARY KEY (id);
ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT uk_inspection_characteristics_tenant_code UNIQUE (tenant_id, code);

ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT fk_inspection_characteristics_tenant FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT fk_inspection_characteristics_uom FOREIGN KEY (uom_id) REFERENCES lychee_erp.material_units (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT fk_inspection_characteristics_created_by FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_characteristics ADD CONSTRAINT fk_inspection_characteristics_updated_by FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;

COMMENT ON COLUMN lychee_erp.inspection_characteristics.data_type IS 'NUMERIC, BOOLEAN, TEXT';
COMMENT ON COLUMN lychee_erp.inspection_characteristics.active_status IS 'ACTIVE, INACTIVE';
