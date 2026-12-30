
DROP TABLE IF EXISTS lychee_erp.stock_transfer_item_sources CASCADE
;

CREATE TABLE lychee_erp.stock_transfer_item_sources
(
	id bigserial NOT NULL,
	tenant_id bigint NOT NULL,
	stock_transfer_item_id bigint NOT NULL,
	source_doc_type varchar(50) NOT NULL,    -- BACKFLUSH_REPLENISH
	production_order_id bigint NOT NULL,    -- 生产工单 ID 快照，无跨模块外键
	production_order_no varchar(50) NOT NULL,    -- 生产工单号快照
	production_order_component_id bigint NOT NULL,    -- 工单用料 ID 快照，无跨模块外键
	component_item_no integer NOT NULL,    -- 工单用料行号快照
	remaining_quantity numeric(18,6) NOT NULL,    -- 导入时剩余需求快照 max(0, required - issued)
	created_at timestamp without time zone NULL,
	updated_at timestamp without time zone NULL,
	created_by bigint NULL,
	updated_by bigint NULL
)
;

ALTER TABLE lychee_erp.stock_transfer_item_sources ADD CONSTRAINT stock_transfer_item_sources_pkey
	PRIMARY KEY (id)
;
ALTER TABLE lychee_erp.stock_transfer_item_sources ADD CONSTRAINT uk_st_item_sources_comp UNIQUE (tenant_id,stock_transfer_item_id,production_order_component_id)
;

CREATE INDEX idx_st_item_sources_item ON lychee_erp.stock_transfer_item_sources (stock_transfer_item_id ASC)
;

CREATE INDEX idx_st_item_sources_po ON lychee_erp.stock_transfer_item_sources (tenant_id ASC, production_order_id ASC)
;

CREATE INDEX idx_st_item_sources_comp ON lychee_erp.stock_transfer_item_sources (tenant_id ASC, production_order_component_id ASC)
;

ALTER TABLE lychee_erp.stock_transfer_item_sources ADD CONSTRAINT fk_st_item_sources_item
	FOREIGN KEY (stock_transfer_item_id) REFERENCES lychee_erp.stock_transfer_items (id) ON DELETE Cascade ON UPDATE No Action
;

COMMENT ON COLUMN lychee_erp.stock_transfer_item_sources.source_doc_type
	IS 'BACKFLUSH_REPLENISH'
;

COMMENT ON COLUMN lychee_erp.stock_transfer_item_sources.remaining_quantity
	IS '导入时剩余需求快照 max(0, required - issued)'
;

