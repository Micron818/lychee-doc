# 库存调拨（Stock Transfer / ST）

本目录描述库存调拨。[设计.md](./设计.md) 以当前代码为准，记录已经落地的单据。[线边仓补货.md](./线边仓补货.md) 记录内部调拨按倒扣用料补发料仓库。

库存调拨把同一工厂内一个仓库的物料移到另一个仓库。`INTERNAL` 是仓间调拨；`OUTSOURCE` 是委外发料，把本厂原料仓或在制品仓的组件调入该供应商在本工厂的仓库。

| 文档 | 说明 |
|------|------|
| [设计.md](./设计.md) | 现行单据、库存预留与过账、委外导入、界面、接口与权限 |
| [线边仓补货.md](./线边仓补货.md) | 内部调拨按倒扣用料补发料仓库 |

相关代码主路径：

- Backend：`lychee-erp-wm` 的 `StockTransferController`、`StockTransferServiceImpl`、`StockTransferItemServiceImpl`、`OutsourceIssueAllocationServiceImpl`；库存账 `StockOnHandInventoryServiceImpl`
- Frontend：`src/pages/wm/stock-transfers/`，接口 `src/services/wm/stock-transfer/`
- 表结构：`system_design/database/sql/schema_tables/WM/stock_transfers.sql`、`stock_transfer_items.sql`，说明见 `WM_schema_design.md` §3.4.3

专题里仍会碰到调拨、但各自有独立范围的文档：

- [委外加工](../20260618-委外加工/README.md)：委外订单、待发组件、发料回写、收货倒冲。调拨侧的发料仓库建议见 [04-发料仓库.md](../20260618-委外加工/04-发料仓库.md)
- [库存领料](../20261212-库存领料/设计.md)：生产领料锁定发料仓库。委外调拨的选库存和保存仍允许本厂 `WIP`、`RAW_MATERIAL`
- 用户训练：[PB-08 委外闭环](../../../site/user_training/zh/03-process-playbooks/PB-08-outsource-loop.md)
