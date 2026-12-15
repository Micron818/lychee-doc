
DROP TABLE IF EXISTS lychee_erp.mrp_material_plans CASCADE
;

CREATE TABLE lychee_erp.mrp_material_plans
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	mrp_run_id bigint NOT NULL,
	factory_id bigint NOT NULL,
	material_id bigint NOT NULL,
	on_hand_quantity numeric(18,6) NULL,
	safety_stock_quantity numeric(18,6) NOT NULL DEFAULT 0,
	manufactured boolean NOT NULL,
	low_level_code integer NOT NULL,
	parameter_id bigint NULL,
	parameter_level varchar(40) NOT NULL,
	lot_sizing_procedure varchar(20) NOT NULL,
	min_lot_size numeric(18,6) NOT NULL DEFAULT 0,
	max_lot_size numeric(18,6) NOT NULL DEFAULT 0,
	rounding_value numeric(18,6) NOT NULL DEFAULT 0,
	fixed_lot_size numeric(18,6) NOT NULL DEFAULT 0,
	period_days integer NOT NULL DEFAULT 0,
	lead_time_days numeric(10,2) NOT NULL DEFAULT 0,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT mrp_material_plans_pkey
	PRIMARY KEY (id)
;

ALTER SEQUENCE lychee_erp.mrp_material_plans_id_seq INCREMENT BY 50;

CREATE UNIQUE INDEX uq_mrp_material_plans_run_factory_material
	ON lychee_erp.mrp_material_plans (mrp_run_id ASC, factory_id ASC, material_id ASC)
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT fk_mrp_material_plans_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT fk_mrp_material_plans_run
	FOREIGN KEY (mrp_run_id) REFERENCES lychee_erp.mrp_runs (id) ON DELETE Cascade ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT fk_mrp_material_plans_factory
	FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT fk_mrp_material_plans_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_material_plans ADD CONSTRAINT fk_mrp_material_plans_parameter
	FOREIGN KEY (parameter_id) REFERENCES lychee_erp.mrp_parameters (id) ON DELETE Set Null ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.mrp_material_plans.on_hand_quantity
	IS '进入净算的可用库存，等于仓库可用量减去待出货占用；未进净算则为空'
;

COMMENT ON COLUMN lychee_erp.mrp_material_plans.parameter_level
	IS '命中的 MrpParameterLevel；LEVEL_5_SYSTEM_DEFAULT 或参数行被删后 parameter_id 为空'
;
