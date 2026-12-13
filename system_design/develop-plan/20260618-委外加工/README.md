# 委外加工

本目录说明委外订单的单据、备料、发料、收货和消耗。01 至 03 按当前代码整理。04 是尚未实现的发料仓库规则，开发从 04 进入。

委外订单属于 SCM。产出行是向供应商收回的成品或半成品，单价是加工费。组件行是投入：本厂发料的组件经库存调拨进入供应商委外仓，供应商自备的组件不发料。收货在 WM。过账后回写已收数量，并按收货比例记录组件消耗。

| 文档 | 说明 |
|------|------|
| [01-单据与状态.md](./01-单据与状态.md) | 三张表、状态、发布、取消发布、结案 |
| [02-开单与备料.md](./02-开单与备料.md) | 计划单拉入、BOM 展开、手工备料、半成品分层 |
| [03-发料收货与消耗.md](./03-发料收货与消耗.md) | 调拨发料、实物收货、数量回写、委外仓倒冲 |
| [04-发料仓库.md](./04-发料仓库.md) | 建议默认取物料工厂的发料仓库；选库存和保存仍按仓库类型（待实现） |
| [发料仓库优先级.md](./发料仓库优先级.md) | 备案暂不使用。仓库发料优先级方案留档，不作为开发依据 |

表结构以 `system_design/database/sql/schema_tables/SCM/` 下的 `outsource_orders.sql`、`outsource_order_items.sql`、`outsource_order_components.sql` 为准，字段说明见 `SCM_schema_design.md` 第 3.5 节。

订购单打印见 `20261114-委外订购单打印`。委外进度报表见 `20260818-report/17-示例-委外进度报表.md`。

相关代码：

- SCM：`OutsourceOrderServiceImpl`、`OutsourceOrderItemServiceImpl`、`OutsourceOrderComponentServiceImpl`、`OutsourceOrderLayeringServiceImpl`、`RemoteOutsourceOrderServiceImpl`
- PP：`RemotePlannedOrderServiceImpl`（拉单回写、完工进度、删除回滚）
- WM：`StockTransferItemServiceImpl`、`StockTransferServiceImpl`、`GoodsReceiptGenerationServiceImpl`、`GoodsReceiptServiceImpl`、`OutsourceInventoryServiceImpl`
- 前端：`lychee-frontend/src/pages/scm/outsource-orders`
