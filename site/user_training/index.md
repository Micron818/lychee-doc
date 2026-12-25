# 用户训练

面向操作人员与关键管理员。先确认能登录，再看业务如何衔接，然后按岗位跟练。

## 建议顺序

1. [系统入门](./zh/01-getting-started/01-system-overview.md)：登录、界面，以及导出、导入入口。
2. [业务全景](./zh/00-overview/)：模块如何协作。动手前先看。
3. 下表按岗位进入角色手册和流程剧本。

## 角色矩阵

| 角色 | 先看 | 再跟练 |
|------|------|--------|
| 全体 | [业务全景](./zh/00-overview/01-system-process-map.md) | [系统入门](./zh/01-getting-started/01-system-overview.md) |
| 系统管理员 | [业务全景](./zh/00-overview/01-system-process-map.md) | [菜单与权限](./zh/05-admin-ops/01-menu-and-permission.md) |
| 主数据维护 | [业务全景](./zh/00-overview/01-system-process-map.md) | [主数据就绪](./zh/03-process-playbooks/PB-01-master-data-ready.md)、[导入中心](./zh/03-process-playbooks/PB-07-import-center.md) |
| 销售 | [销货闭环](./zh/00-overview/02-order-to-cash.md) | [销售出货](./zh/03-process-playbooks/PB-02-sales-to-delivery.md) |
| 采购 | [采购闭环](./zh/00-overview/03-procure-to-pay.md) | [采购入库与应付](./zh/03-process-playbooks/PB-03-procure-to-pay.md)、[导出与打印](./zh/03-process-playbooks/PB-06-export-and-print.md)、[委外闭环](./zh/03-process-playbooks/PB-08-outsource-loop.md) |
| 仓储 | [采购闭环](./zh/00-overview/03-procure-to-pay.md)、[关账协作](./zh/00-overview/05-period-close-collaboration.md) | [采购入库与应付](./zh/03-process-playbooks/PB-03-procure-to-pay.md)、[库存与财务关账](./zh/03-process-playbooks/PB-05-period-close.md)、[库存盘点](./zh/03-process-playbooks/PB-09-physical-inventory.md) |
| 生产计划 | [计划生产](./zh/00-overview/04-plan-to-produce.md) | [计划到生产回馈](./zh/03-process-playbooks/PB-04-mrp-to-production.md)、[采购入库与应付](./zh/03-process-playbooks/PB-03-procure-to-pay.md)、[委外闭环](./zh/03-process-playbooks/PB-08-outsource-loop.md) |
| 财务 | [销货闭环](./zh/00-overview/02-order-to-cash.md)、[采购闭环](./zh/00-overview/03-procure-to-pay.md)、[关账协作](./zh/00-overview/05-period-close-collaboration.md) | [采购入库与应付](./zh/03-process-playbooks/PB-03-procure-to-pay.md)、[库存与财务关账](./zh/03-process-playbooks/PB-05-period-close.md)、[导入中心](./zh/03-process-playbooks/PB-07-import-center.md)、[销货到收款](./zh/03-process-playbooks/PB-10-order-to-cash.md) |

角色一天怎么干活，见侧栏「角色手册」。

## 流程剧本

| 文档 | 场景 |
|------|------|
| [主数据就绪](./zh/03-process-playbooks/PB-01-master-data-ready.md) | 公司、工厂、物料、客户与供应商 |
| [销售出货](./zh/03-process-playbooks/PB-02-sales-to-delivery.md) | 销售订单、交货单到销售交货领料 |
| [采购入库与应付](./zh/03-process-playbooks/PB-03-procure-to-pay.md) | 下单、收货到应付 |
| [计划到生产回馈](./zh/03-process-playbooks/PB-04-mrp-to-production.md) | 用料清单、需求计划、工单与产量回馈 |
| [库存与财务关账](./zh/03-process-playbooks/PB-05-period-close.md) | 库存期末与成本、会计期间 |
| [导出与打印](./zh/03-process-playbooks/PB-06-export-and-print.md) | 供应商 Excel、订购单打印、导出中心 |
| [导入中心](./zh/03-process-playbooks/PB-07-import-center.md) | 下载模板、上传、跟踪导入结果 |
| [委外闭环](./zh/03-process-playbooks/PB-08-outsource-loop.md) | 委外下单、调拨发料、回货 |
| [库存盘点](./zh/03-process-playbooks/PB-09-physical-inventory.md) | 生成明细、实盘、过账、再关账 |
| [销货到收款](./zh/03-process-playbooks/PB-10-order-to-cash.md) | 出货、开票到收款 |

## 其他

- [术语表](./glossary.md)
- [模块速查](./zh/04-module-quickref/)
- [导入导出上线检查清单](./zh/05-admin-ops/02-export-go-live-checklist.md)
- [越南文](./vi/)
