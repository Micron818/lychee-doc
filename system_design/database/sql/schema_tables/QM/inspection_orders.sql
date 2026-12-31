DROP TABLE IF EXISTS lychee_erp.inspection_orders CASCADE;

CREATE TABLE lychee_erp.inspection_orders
(
    id bigserial NOT NULL,
    tenant_id bigint NOT NULL,
    code varchar(50) NOT NULL,
    factory_id bigint NOT NULL,
    warehouse_id bigint NULL,
    inspection_type varchar(20) NOT NULL, -- INCOMING, IN_PROCESS, FINAL, OUTGOING
    inspection_date date NOT NULL,
    inspection_plan_id bigint NULL,
    material_id bigint NOT NULL,
    batch_no varchar(50) NOT NULL DEFAULT '',
    base_unit_id bigint NOT NULL,
    quantity numeric(18,6) NOT NULL, -- 送檢數量
    sample_size numeric(18,6) NULL,  -- 抽樣數量
    source_doc_type varchar(30) NOT NULL, -- GOODS_RECEIPT_ITEM, PRODUCTION_REPORT, PRODUCTION_ORDER, DELIVERY_ITEM, MANUAL
    source_doc_id bigint NULL,
    source_doc_no varchar(50) NULL,
    source_doc_item_id bigint NULL,
    source_doc_item_no integer NULL,
    status varchar(20) NOT NULL DEFAULT 'DRAFT', -- DRAFT, POSTED, REVERSED
    overall_result varchar(20) NOT NULL DEFAULT 'PENDING', -- PENDING, PASSED, FAILED
    usage_decision varchar(20) NULL, -- ACCEPT, CONCESSION, REJECT, SCRAP
    inspector_id bigint NULL,
    decided_by bigint NULL,
    decided_at timestamp without time zone NULL,
    remarks text NULL,
    created_at timestamp without time zone NULL,
    updated_at timestamp without time zone NULL,
    created_by bigint NULL,
    updated_by bigint NULL
);

ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT inspection_orders_pkey PRIMARY KEY (id);
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT uk_inspection_orders_tenant_code UNIQUE (tenant_id, code);
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT ck_inspection_orders_qty_positive CHECK (quantity > 0);
CREATE INDEX idx_inspection_orders_factory_status ON lychee_erp.inspection_orders (tenant_id, factory_id, status, inspection_date);
CREATE INDEX idx_inspection_orders_material ON lychee_erp.inspection_orders (tenant_id, material_id, batch_no);
CREATE INDEX idx_inspection_orders_source ON lychee_erp.inspection_orders (tenant_id, source_doc_type, source_doc_id, source_doc_item_id);
CREATE UNIQUE INDEX uk_inspection_orders_active_source_item
    ON lychee_erp.inspection_orders (tenant_id, source_doc_type, source_doc_item_id)
    WHERE source_doc_item_id IS NOT NULL AND status <> 'REVERSED';

ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_tenant FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_factory FOREIGN KEY (factory_id) REFERENCES lychee_erp.factories (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_warehouse FOREIGN KEY (warehouse_id) REFERENCES lychee_erp.warehouses (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_plan FOREIGN KEY (inspection_plan_id) REFERENCES lychee_erp.inspection_plans (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_material FOREIGN KEY (material_id) REFERENCES lychee_erp.materials (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_base_unit FOREIGN KEY (base_unit_id) REFERENCES lychee_erp.material_units (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_inspector FOREIGN KEY (inspector_id) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_decided_by FOREIGN KEY (decided_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_created_by FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_orders ADD CONSTRAINT fk_inspection_orders_updated_by FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;

COMMENT ON COLUMN lychee_erp.inspection_orders.inspection_type IS 'INCOMING, IN_PROCESS, FINAL, OUTGOING';
COMMENT ON COLUMN lychee_erp.inspection_orders.source_doc_type IS 'GOODS_RECEIPT_ITEM, PRODUCTION_REPORT, PRODUCTION_ORDER, DELIVERY_ITEM, MANUAL';
COMMENT ON COLUMN lychee_erp.inspection_orders.status IS 'DRAFT, POSTED, REVERSED';
COMMENT ON COLUMN lychee_erp.inspection_orders.overall_result IS 'PENDING, PASSED, FAILED';
COMMENT ON COLUMN lychee_erp.inspection_orders.usage_decision IS 'ACCEPT, CONCESSION, REJECT, SCRAP';
