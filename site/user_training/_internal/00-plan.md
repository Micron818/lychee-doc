# 用户训练编写索引

> 本文件不随主站发布。公开入口是 [`index.md`](../index.md)。  
> 编写日期：2026-08-01  
> 修订：2026-12-25  
> 状态：**骨架与剧本按现行菜单整体整理**；过期剧本已按现行界面回改（vi 待同步）
> 语言策略：**仅维护中文（zh）与越南文（vi）两套**；先完成中文，再同步越南文  
> 功能范围：以系统界面当前中文菜单名为准

## 目标

面向终端用户与关键管理员，提供可课堂讲授、可自学跟练的操作文档。文档只讲「谁、何时、点哪里、结果怎样」。

## 如何浏览（VitePress）

在 `lychee-doc/site` 执行：

```bash
pnpm install
pnpm dev
```

然后打开本地站点，从 [训练首页](../index.md) 或站点导航「用户训练」进入。构建说明见 `site/README.md`。

## 语言与版本同步

| 约定 | 说明 |
|------|------|
| 主语言 | 中文，从 [整体流程](../zh/00-overview/) 进入 |
| 第二语言 | 越南文，目录 [`vi/`](../vi/)，中文稳定后再翻译 |
| 不维护 | 英文用户手册（系统界面三语文案仍可保留 en） |
| 同步规则 | 以中文为源；改中文后必须在 PR / 变更记录中标注「待同步 vi」；vi 文件路径与 zh 一一对应 |
| 术语 | 统一见 [`glossary.md`](../glossary.md)；缩写（SO/PO/GR 等）两语共用 |
| 菜单名 | 一律用系统界面中文名；勿直接使用 SQL 菜单表英文 `name` |

写作规范与截图约定写在仓库内的 `00-conventions.md`，不随主站发布。

## 文档分层

| 层级 | 目录 | 用途 |
|------|------|------|
| L0 总纲 | 公开首页 `index.md` + 本编写索引 + 约定 + 术语表 | 学员入口、训练计划、语言策略 |
| L0.5 整体流程 | `zh/00-overview/` | 跨模块业务全景、价值链概念图（不写逐步点击） |
| 入门 | `zh/01-getting-started/` | 登录、界面、导出/导入中心 |
| L1 角色手册 | `zh/02-roles/` | 按岗位一天怎么干活 |
| L2 流程剧本 | `zh/03-process-playbooks/` | 端到端场景（主战场） |
| 速查 | `zh/04-module-quickref/` | 模块入口、状态、禁忌（薄文档） |
| 运维开通 | `zh/05-admin-ops/` | 菜单/权限/导入导出等上线配置 |

建议阅读顺序：**总纲 → 入门（登录）→ 整体流程 → 角色手册 → 流程剧本**。

## 角色矩阵（训练分班参考）

公开首页保留同名「角色矩阵」，供入门与管理员文档引用。

| 角色 | 主要模块 | 概念（OV） | 优先剧本 |
|------|----------|------------|----------|
| 全体 | — | OV-01 | 系统入门 |
| 系统管理员 | ADM | OV-01 | 权限与菜单开通 |
| 主数据维护 | BASIS / MM / SD 客户 / SCM 供应商 | OV-01 | PB-01、PB-07 |
| 销售 | SD | OV-02 | PB-02 |
| 采购 | SCM | OV-03 | PB-03、PB-06、PB-08 |
| 仓储 | WM | OV-03、OV-05 | PB-03、PB-05、PB-09 |
| 生产计划 | PP | OV-04 | PB-04、PB-03（采购交接）、PB-08（协同） |
| 财务 | FI | OV-02、OV-03、OV-05 | PB-03、PB-05、PB-07、PB-10 |

## 流程剧本（准备期优先填满顺序）

下列剧本与现行菜单功能为**同一套训练材料**，按课堂依赖关系排序（先主数据与出入库主链，再导入/委外/盘点/收款等场景）。

| 编号 | 文档 | 场景 |
|------|------|------|
| PB-01 | [主数据就绪](../zh/03-process-playbooks/PB-01-master-data-ready.md) | 公司/工厂/物料/客户/供应商就绪 |
| PB-02 | [销售出货](../zh/03-process-playbooks/PB-02-sales-to-delivery.md) | SO → DN → 销售交货领料 |
| PB-03 | [采购入库与应付](../zh/03-process-playbooks/PB-03-procure-to-pay.md) | 工作台 / 手工 → PO → GR → AP |
| PB-04 | [计划到生产回馈](../zh/03-process-playbooks/PB-04-mrp-to-production.md) | BOM → FO → MRP → PLO → MO → MOR |
| PB-05 | [库存与财务关账](../zh/03-process-playbooks/PB-05-period-close.md) | 库存期末 ↔ 成本结算 / 会计期间 |
| PB-06 | [导出与打印](../zh/03-process-playbooks/PB-06-export-and-print.md) | 供应商 Excel、订购单打印 / PDF、导出中心 |
| PB-07 | [导入中心](../zh/03-process-playbooks/PB-07-import-center.md) | 模板下载 → 上传 → 导入中心跟踪 / 错误报告 |
| PB-08 | [委外闭环](../zh/03-process-playbooks/PB-08-outsource-loop.md) | OSO → 委外调拨 → 委外收货 →（AP） |
| PB-09 | [库存盘点](../zh/03-process-playbooks/PB-09-physical-inventory.md) | 生成明细 → 实盘 → 完成盘点 → 过账 |
| PB-10 | [销货到收款](../zh/03-process-playbooks/PB-10-order-to-cash.md) | DN → AR → 收付款 |

## 中文文档索引

### 整体流程

- [本节索引](../zh/00-overview/)
- [OV-01 系统整体流程地图](../zh/00-overview/01-system-process-map.md)
- [OV-02 销货闭环（概念）](../zh/00-overview/02-order-to-cash.md)
- [OV-03 采购闭环（概念）](../zh/00-overview/03-procure-to-pay.md)
- [OV-04 计划生产（概念）](../zh/00-overview/04-plan-to-produce.md)
- [OV-05 关账协作（概念）](../zh/00-overview/05-period-close-collaboration.md)

### 入门

- [系统入门](../zh/01-getting-started/01-system-overview.md)
- [导出中心使用说明](../zh/01-getting-started/02-export-center.md)
- [导入中心使用说明](../zh/01-getting-started/03-import-center.md)

### 角色手册

- [系统管理员](../zh/02-roles/role-admin.md)
- [主数据维护](../zh/02-roles/role-master-data.md)
- [销售](../zh/02-roles/role-sales.md)
- [采购](../zh/02-roles/role-procurement.md)
- [仓储](../zh/02-roles/role-warehouse.md)
- [生产计划](../zh/02-roles/role-production.md)
- [财务](../zh/02-roles/role-finance.md)

### 模块速查

- [模块速查索引](../zh/04-module-quickref/)

### 运维开通

- [菜单与权限开通](../zh/05-admin-ops/01-menu-and-permission.md)
- [导入导出功能上线检查清单](../zh/05-admin-ops/02-export-go-live-checklist.md)

## 越南文

公开页 [`vi/index.md`](../vi/index.md) 只说明越南文尚未发布，并指向中文训练。同步规则见 `00-conventions.md`。目录与 `zh/` 镜像；中文试讲稳定后再翻译。

| 分组 | 状态 |
|------|------|
| 00-overview（OV-01～OV-05） | 未开始 |
| 01-getting-started（含导入中心） | 未开始 |
| 02-roles | 未开始 |
| 03-process-playbooks（PB-01～PB-10） | 未开始 |
| 04-module-quickref | 未开始 |
| 05-admin-ops | 未开始 |

## 规则对照（不发布）

学员页只保留已经改写成操作语言的规则。研发文档路径记在这里。

| 剧本 | 研发文档 |
|------|----------|
| PB-02 销售出货 | 交货单下达后由库存领料「销售交货」出库；预告订单见 `system_design/develop-plan/20260904-sales-forecast/` |
| PB-04 计划到生产回馈 | `lychee-doc/system_design/develop-plan/20260623-工單/设计.md`、`20260918-plo-workbench/`、`20261212-库存领料/设计.md` |
| PB-05 库存与财务关账 | `lychee-doc/system_design/develop-plan/20260817-财务/01.控制库存与财务的关帐控制.md` |
| PB-08 委外闭环 | `lychee-doc/system_design/develop-plan/20260618-委外加工/` |
| PB-09 库存盘点 | `lychee-doc/system_design/develop-plan/20261206-盘点作业按钮/设计.md` |

## 资产

截图统一放在 `assets/screenshots/`，按模块分子目录；规范见 `00-conventions.md`。

## 进度约定

1. 当前处于**训练文件准备阶段**（尚未开课）：以 `menus_20260808` 与界面菜单名为整体范围，整理 OV / 角色 / 速查 / **PB-01～PB-10**。  
2. 准备期优先按上表顺序填满剧本正文，并在训练环境自行走通；角色手册与模块速查与剧本同步完善。  
3. 开课后：第 0 节用 **OV-01** 建全景；专篇 OV-02～05 作预习/串讲；分班跟练对应 PB。  
4. 中文试讲一轮后冻结术语表，启动 `vi/` 同步（含 `vi/00-overview/` 镜像）。  
5. 此后若系统新增功能，再以新剧本追加，并更新本索引与 OV 总图（若影响主价值链）；菜单名变更以系统界面为准回改正文。  
6. **2026-08-28**：采购主路径改为采购订单页工作台（MRP 待转 / 请购待转 / 手工新增），已回改 OV-03、PB-03、采购与生产角色手册及 SCM/PP 速查；**vi 待同步**。  
7. **2026-12-25**：按现行界面回改过期剧本与配套页——PB-02 补销售交货领料与 SFO；PB-03 补收货导入与「从收货单生成」；PB-04 补核准/下达/过账/异常处理；PB-08 发料改为委外调拨；PB-09 改为生成明细与底栏作业；PB-10 补「从交货单生成」。同步 OV、角色手册、速查缺项菜单与术语表。仍只服务开课训练，不做在岗按页帮助。**vi 待同步**。
