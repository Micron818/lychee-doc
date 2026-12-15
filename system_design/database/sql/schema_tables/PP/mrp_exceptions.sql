
DROP TABLE IF EXISTS lychee_erp.mrp_exceptions CASCADE
;

CREATE TABLE lychee_erp.mrp_exceptions
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	mrp_run_id bigint NOT NULL,
	factory_id bigint NOT NULL,
	material_id bigint NOT NULL,
	severity varchar(20) NOT NULL,
	code varchar(50) NOT NULL,
	mrp_result_id bigint NULL,
	lookup_date date NULL,
	bom_id bigint NULL,
	bom_version varchar(20) NULL,
	bom_status varchar(20) NULL,
	valid_from date NULL,
	valid_to date NULL,
	source_type varchar(30) NULL,
	source_id bigint NULL,
	source_order_no varchar(50) NULL,
	quantity numeric(18,6) NULL,
	related_quantity numeric(18,6) NULL,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.mrp_exceptions ADD CONSTRAINT mrp_exceptions_pkey
	PRIMARY KEY (id)
;

ALTER SEQUENCE lychee_erp.mrp_exceptions_id_seq INCREMENT BY 50;

CREATE INDEX idx_mrp_exceptions_run_severity
	ON lychee_erp.mrp_exceptions (mrp_run_id ASC, severity ASC)
;

CREATE INDEX idx_mrp_exceptions_run_factory_material
	ON lychee_erp.mrp_exceptions (mrp_run_id ASC, factory_id ASC, material_id ASC)
;

ALTER TABLE lychee_erp.mrp_exceptions ADD CONSTRAINT fk_mrp_exceptions_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_exceptions ADD CONSTRAINT fk_mrp_exceptions_run
	FOREIGN KEY (mrp_run_id) REFERENCES lychee_erp.mrp_runs (id) ON DELETE Cascade ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_exceptions ADD CONSTRAINT fk_mrp_exceptions_factory
	FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_exceptions ADD CONSTRAINT fk_mrp_exceptions_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.mrp_exceptions.mrp_result_id
	IS '建议的逻辑 id，不建外键'
;

COMMENT ON COLUMN lychee_erp.mrp_exceptions.lookup_date
	IS 'BOM 查询日，即计划开工日'
;
