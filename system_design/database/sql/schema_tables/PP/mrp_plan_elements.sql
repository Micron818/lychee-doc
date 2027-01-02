
DROP TABLE IF EXISTS lychee_erp.mrp_plan_elements CASCADE
;

CREATE TABLE lychee_erp.mrp_plan_elements
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	mrp_run_id bigint NOT NULL,
	factory_id bigint NOT NULL,
	material_id bigint NOT NULL,
	element_type varchar(30) NOT NULL, -- ON_HAND, INSPECTION_STOCK, DEMAND, SCHEDULED_RECEIPT, PLANNED_RECEIPT
	element_date date NULL,
	quantity numeric(18,6) NULL,
	projected_available numeric(18,6) NULL,
	participates boolean NOT NULL,
	source_type varchar(30) NULL,
	source_id bigint NULL,
	source_order_no varchar(50) NULL,
	mrp_result_id bigint NULL,
	gross_quantity numeric(18,6) NULL,
	excluded_quantity numeric(18,6) NULL,
	parent_mrp_result_id bigint NULL,
	parent_material_id bigint NULL,
	bom_id bigint NULL,
	usage_quantity numeric(18,6) NULL,
	scrap_rate numeric(18,6) NULL,
	parent_quantity numeric(18,6) NULL,
	sort_no integer NOT NULL,
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT mrp_plan_elements_pkey
	PRIMARY KEY (id)
;

ALTER SEQUENCE lychee_erp.mrp_plan_elements_id_seq INCREMENT BY 50;

CREATE INDEX idx_mrp_plan_elements_run_factory_material_sort
	ON lychee_erp.mrp_plan_elements (mrp_run_id ASC, factory_id ASC, material_id ASC, sort_no ASC)
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT fk_mrp_plan_elements_tenant
	FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT fk_mrp_plan_elements_run
	FOREIGN KEY (mrp_run_id) REFERENCES lychee_erp.mrp_runs (id) ON DELETE Cascade ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT fk_mrp_plan_elements_factory
	FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT fk_mrp_plan_elements_material
	FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

ALTER TABLE lychee_erp.mrp_plan_elements ADD CONSTRAINT fk_mrp_plan_elements_parent_material
	FOREIGN KEY (parent_material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.mrp_plan_elements.quantity
	IS '进入净算的数量。参与的供给等于原数量减去扣除；需求为正数。不参与的预计入库为空，未清在 gross_quantity。不参与的需求仍记被跳过的数量'
;

COMMENT ON COLUMN lychee_erp.mrp_plan_elements.projected_available
	IS '计入本行之后的预计可用量；不参与净算时为空'
;

COMMENT ON COLUMN lychee_erp.mrp_plan_elements.mrp_result_id
	IS '计划收货对应的建议，逻辑 id，不建外键'
;

COMMENT ON COLUMN lychee_erp.mrp_plan_elements.parent_material_id
	IS '组件需求的父件物料。有父件数量时填写，展示时读物料主数据，不回读建议'
;
