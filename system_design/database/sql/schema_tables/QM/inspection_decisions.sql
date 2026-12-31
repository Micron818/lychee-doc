DROP TABLE IF EXISTS lychee_erp.inspection_decisions CASCADE;

CREATE TABLE lychee_erp.inspection_decisions
(
    id bigserial NOT NULL,
    tenant_id bigint NOT NULL,
    inspection_order_id bigint NOT NULL,
    item_no integer NOT NULL,
    usage_decision varchar(20) NOT NULL, -- ACCEPT, CONCESSION, REJECT, SCRAP
    quantity numeric(18,6) NOT NULL,
    from_stock_type varchar(20) NOT NULL DEFAULT 'INSPECTION', -- INSPECTION
    to_stock_type varchar(20) NOT NULL, -- UNRESTRICTED, BLOCKED
    target_warehouse_id bigint NULL,
    defect_code varchar(50) NULL,
    remarks text NULL,
    created_at timestamp without time zone NULL,
    updated_at timestamp without time zone NULL,
    created_by bigint NULL,
    updated_by bigint NULL
);

ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT inspection_decisions_pkey PRIMARY KEY (id);
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT ck_inspection_decisions_qty_positive CHECK (quantity > 0);
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT uk_inspection_decisions_order_item_no UNIQUE (tenant_id, inspection_order_id, item_no);
CREATE INDEX idx_inspection_decisions_order ON lychee_erp.inspection_decisions (inspection_order_id ASC);

ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT fk_inspection_decisions_tenant FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT fk_inspection_decisions_order FOREIGN KEY (inspection_order_id) REFERENCES lychee_erp.inspection_orders (id) ON DELETE Cascade ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT fk_inspection_decisions_warehouse FOREIGN KEY (target_warehouse_id) REFERENCES lychee_erp.warehouses (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT fk_inspection_decisions_created_by FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_decisions ADD CONSTRAINT fk_inspection_decisions_updated_by FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;

COMMENT ON COLUMN lychee_erp.inspection_decisions.usage_decision IS 'ACCEPT, CONCESSION, REJECT, SCRAP';
COMMENT ON COLUMN lychee_erp.inspection_decisions.from_stock_type IS 'INSPECTION';
COMMENT ON COLUMN lychee_erp.inspection_decisions.to_stock_type IS 'UNRESTRICTED, BLOCKED';
