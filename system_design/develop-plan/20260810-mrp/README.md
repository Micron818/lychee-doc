# MRP 系统设计

本目录文档以**当前代码实现**为唯一依据，描述现有能力，并给出后续演进计划。

| 文档 | 说明 |
|------|------|
| [01-current-capability.md](./01-current-capability.md) | 现有功能盘点（As-Is） |
| [02-evolution-plan.md](./02-evolution-plan.md) | 演进计划（To-Be，分阶段） |
| [03-explainability.md](./03-explainability.md) | 运算可解释性：供需快照、例外码、数量桥（设计；表和界面已落地，文首状态未改） |
| [04-pending-shipment-on-hand.md](./04-pending-shipment-on-hand.md) | 销售订单已完工未出货的数量不进入 MRP 可用库存 |
| [05-protected-plo-remainder.md](./05-protected-plo-remainder.md) | 工厂订单明细上已有确认或已转计划单时，未超过明细数量的差额仍可转计划单 |
| [06-bulk-persist.md](./06-bulk-persist.md) | 结果、追溯和四张解释表改为按 50 个 id 分段领取，使已配置的 JDBC batch 生效 |

相关代码主路径：

- Backend：`lychee-erp-pp`（`MrpServiceImpl` / `MrpCalculationEngine` / `MrpScheduleServiceImpl` / `MrpScheduleJob`）
- Frontend：`lychee-frontend/src/pages/pp/mrp-runs`、`mrp-parameters`、`mrp-schedules`
