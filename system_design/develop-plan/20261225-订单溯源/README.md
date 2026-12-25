# 订单溯源（Order Pegging）

本目录以**当前代码实现**为唯一依据，描述订单溯源的现行设计。开发以本文为准。

| 文档 | 说明 |
|------|------|
| [设计.md](./设计.md) | 现行数据、写入链路、查询树、界面，以及溯源在分配/进度/MRP 里的用途 |

相关代码主路径：

- Backend：`lychee-erp-common`（`OrderPegging` / `OrderPeggingServiceImpl` / `OrderPeggingController`），各业务模块的写入与 `*PeggingEnricher`
- Frontend：`src/components/OrderPegging/`，各单据明细或列表上的「溯源分析」
- 表结构：`system_design/database/sql/schema_tables/BASIS/order_peggings.sql`，说明见 `BASIS_schema_design.md` §3.8

专题里仍会碰到溯源、但各自有独立范围的文档：

- [预告订单](../20260904-sales-forecast/README.md)：`SALES_FORECAST` 边与接管
- [原物料采购](../20260825-purchase/README.md)：`MRP_RESULT → PURCHASE_ORDER`
- [委外加工](../20260618-委外加工/README.md)：`PLANNED_ORDER → OUTSOURCE_ORDER → GOODS_RECEIPT`
- [MRP](../20260810-mrp/README.md)：建议与需求挂钩；解释快照另见 [03-explainability.md](../20260810-mrp/03-explainability.md)
