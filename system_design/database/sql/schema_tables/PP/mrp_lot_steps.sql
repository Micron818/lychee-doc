
DROP TABLE IF EXISTS lychee_erp.mrp_lot_steps CASCADE
;

CREATE TABLE lychee_erp.mrp_lot_steps
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	mrp_run_id bigint NOT NULL,
	factory_id bigint NOT NULL,
	material_id bigint NOT NULL,
	mrp_result_id bigint NOT NULL,
	step_no integer NOT NULL,
	step_code varchar(20) NOT NULL,
	input_quantity numeric(18,6) NOT NULL DEFAULT 0,
	output_quantity numeric(18,6) NOT NULL DEFAULT 0,
	required_date date NOT NULL,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.mrp_lot_steps ADD CONSTRAINT mrp_lot_steps_pkey
	PRIMARY KEY (id)
;

ALTER SEQUENCE lychee_erp.mrp_lot_steps_id_seq INCREMENT BY 50;

CREATE INDEX idx_mrp_lot_steps_run_result_step
	ON lychee_erp.mrp_lot_steps (mrp_run_id ASC, mrp_result_id ASC, step_no ASC)
;

ALTER TABLE lychee_erp.mrp_lot_steps ADD CONSTRAINT fk_mrp_lot_steps_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_lot_steps ADD CONSTRAINT fk_mrp_lot_steps_run
	FOREIGN KEY (mrp_run_id) REFERENCES lychee_erp.mrp_runs (id) ON DELETE Cascade ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_lot_steps ADD CONSTRAINT fk_mrp_lot_steps_factory
	FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_lot_steps ADD CONSTRAINT fk_mrp_lot_steps_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.mrp_lot_steps.mrp_result_id
	IS '建议的逻辑 id，不建外键；结果被再生清理删除后数量桥仍保留'
;
