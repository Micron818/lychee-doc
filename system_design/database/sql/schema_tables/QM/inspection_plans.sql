DROP TABLE IF EXISTS lychee_erp.inspection_plans CASCADE;

CREATE TABLE lychee_erp.inspection_plans
(
    id bigserial NOT NULL,
    tenant_id bigint NOT NULL,
    factory_id bigint NOT NULL,
    code varchar(50) NOT NULL,
    material_id bigint NOT NULL,
    inspection_type varchar(20) NOT NULL, -- INCOMING, IN_PROCESS, FINAL, OUTGOING
    version varchar(20) NOT NULL DEFAULT '1.0',
    valid_from date NOT NULL,
    valid_to date NULL,
    sampling_note varchar(200) NULL,
    description text NULL,
    active_status varchar(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, INACTIVE
    created_at timestamp without time zone NULL,
    updated_at timestamp without time zone NULL,
    created_by bigint NULL,
    updated_by bigint NULL
);

ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT inspection_plans_pkey PRIMARY KEY (id);
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT uk_inspection_plans_tenant_code UNIQUE (tenant_id, code);
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT uk_inspection_plans_biz UNIQUE (tenant_id, factory_id, material_id, inspection_type, version);
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT ck_inspection_plans_valid_dates CHECK (valid_to IS NULL OR valid_to >= valid_from);
CREATE INDEX idx_inspection_plans_lookup ON lychee_erp.inspection_plans (tenant_id, factory_id, material_id, inspection_type, active_status);

ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT fk_inspection_plans_tenant FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT fk_inspection_plans_factory FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT fk_inspection_plans_material FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT fk_inspection_plans_created_by FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_plans ADD CONSTRAINT fk_inspection_plans_updated_by FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;

COMMENT ON COLUMN lychee_erp.inspection_plans.inspection_type IS 'INCOMING, IN_PROCESS, FINAL, OUTGOING';
COMMENT ON COLUMN lychee_erp.inspection_plans.active_status IS 'ACTIVE, INACTIVE';
