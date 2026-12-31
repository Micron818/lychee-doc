DROP TABLE IF EXISTS lychee_erp.inspection_results CASCADE;

CREATE TABLE lychee_erp.inspection_results
(
    id bigserial NOT NULL,
    tenant_id bigint NOT NULL,
    inspection_order_id bigint NOT NULL,
    inspection_plan_item_id bigint NULL,
    inspection_characteristic_id bigint NOT NULL,
    item_no integer NOT NULL,
    sample_no integer NOT NULL DEFAULT 1,
    data_type varchar(20) NOT NULL, -- NUMERIC, BOOLEAN, TEXT
    target_value numeric(18,6) NULL,
    lower_limit numeric(18,6) NULL,
    upper_limit numeric(18,6) NULL,
    text_value_expected varchar(100) NULL,
    is_mandatory boolean NOT NULL DEFAULT true,
    measured_value numeric(18,6) NULL, -- 實測數值
    boolean_value boolean NULL,
    text_value varchar(100) NULL,      -- 文字結果 (for qualitative)
    is_passed boolean NULL,            -- 該項目是否合格；未錄入時允許 NULL
    defect_code varchar(50) NULL,
    remarks text NULL,
    created_at timestamp without time zone NULL,
    updated_at timestamp without time zone NULL,
    created_by bigint NULL,
    updated_by bigint NULL
);

ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT inspection_results_pkey PRIMARY KEY (id);
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT uk_inspection_results_order_sample UNIQUE (tenant_id, inspection_order_id, inspection_characteristic_id, sample_no);
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT uk_inspection_results_order_item_no UNIQUE (tenant_id, inspection_order_id, item_no);
CREATE INDEX idx_inspection_results_order ON lychee_erp.inspection_results (inspection_order_id ASC);

ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_tenant FOREIGN KEY (tenant_id) REFERENCES lychee_erp.tenants (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_order FOREIGN KEY (inspection_order_id) REFERENCES lychee_erp.inspection_orders (id) ON DELETE Cascade ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_plan_item FOREIGN KEY (inspection_plan_item_id) REFERENCES lychee_erp.inspection_plan_items (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_char FOREIGN KEY (inspection_characteristic_id) REFERENCES lychee_erp.inspection_characteristics (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_created_by FOREIGN KEY (created_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;
ALTER TABLE lychee_erp.inspection_results ADD CONSTRAINT fk_inspection_results_updated_by FOREIGN KEY (updated_by) REFERENCES lychee_erp.users (id) ON DELETE No Action ON UPDATE No Action;

COMMENT ON COLUMN lychee_erp.inspection_results.data_type IS 'NUMERIC, BOOLEAN, TEXT';
