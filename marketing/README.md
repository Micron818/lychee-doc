# Lychee ERP 对外推广资料（`marketing/`）

本目录用于沉淀 Lychee ERP 的客户推广材料，独立于产品站/帮助站（`site/`）和研发设计（`system_design/`）。

> **构建边界**：`.github/workflows/site.yml` 仅监听 `site/**`，本目录不会参与 VitePress 编译，也不会被发布到公开站（`lycheetech.com`）或帮助站（`help.lycheetech.com`）。

## 目录结构

| 路径 | 内容 | 状态 |
|---|---|---|
| [`01-核心定位与母版框架.md`](./01-核心定位与母版框架.md) | 「数字化核心」已定稿定位、边界取舍、母版骨架与决策记录 | 已同步定稿 |
| [`02-视觉与印刷规范.md`](./02-视觉与印刷规范.md) | 复用主站品牌色/字体/Logo、简报与纸本规格、印刷注意点及可复用素材清单 | 二期出稿参考 |
| [`03-系统核心价值.md`](./03-系统核心价值.md) | **第一阶段核心产出**：中文系统核心价值 **V1.0 定稿**（挑战与价值 / 全景蓝图 / 六大能力 / 九大模块 / 平台治理与资料安全） | 已定稿 |
| [`deck/outline.md`](./deck/outline.md) | **简报版**（16:9，12 页）逐页大纲 | 已同步 V1.0 |
| [`deck/deck.html`](./deck/deck.html) | **简报版**排版源（HTML/CSS `@page`）与导出成品 `Lychee-ERP-简报-16x9.pdf` | 已出稿 |
| [`video/`](./video/) | **简报配套视频**（Remotion 16:9 工程，复用 `assets/`，支持音频驱动切页与 TTS 配音脚本） | 已搭建 |
| [`brochure/outline.md`](./brochure/outline.md) | **纸本印刷版**（A4 竖版 12P 对开画册）逐页大纲 | 已同步 V1.0 |
| [`brochure/brochure.html`](./brochure/brochure.html) | **画册版**排版源（HTML/CSS `@page`）与导出成品 `Lychee-ERP-画册-A4-12P.pdf` | 已出稿 |
| [`assets/`](./assets/) | 16 张高分 PNG 截图 + 抽象「数字化核心」矢量主图 `digital-core-hero.svg` | 已就绪 |
| [`scripts/`](./scripts/) | `capture-showcase.mjs`（演示环境 2x PNG）、`render-og-cover.html`、`export-materials.mjs`（复用 `lychee-pdf` Playwright 出图/出 PDF） | 可复现导出 |

导出命令（在 `lychee-doc` 目录执行，需本机已安装 `lychee-pdf` 依赖与 Playwright Chromium）：

```bash
node marketing/scripts/capture-showcase.mjs --headed
node marketing/scripts/export-materials.mjs
node marketing/scripts/export-materials.mjs --preview
```

`capture-showcase.mjs` 按现有 16 张视角从 `footwear-demo` 重截 2x PNG 到 `assets/`。首次需 `--headed` 登录演示环境，会话保存在 `scripts/.auth/`。`--preview` 会把抽检页写到 `scripts/.preview/`。这两个目录都不入库。

## 核心工作流

当前已进入 **第二阶段**：第一阶段中文「系统核心价值文档」已定稿，**第 4 步（主站 `site/` 文案同步）与第 5 步（视觉素材与纯产品版电子出稿）均已完成**；行业案例、量化数据、公司简介、实施周期、部署商务、活码原图与正式送印（CMYK/打样）统一排至第 6 步（下期）。

1. **定口径（已完成）**：在 `01-核心定位与母版框架.md` 固化主/副标题、核心边界与取舍清单。
2. **写透核心价值（第一阶段重点）**：围绕「数字化核心」把系统解决什么问题、怎么形成闭环、有哪些硬核能力、覆盖哪些模块与平台治理讲清楚（客观、克制、不虚构案例或数据）。
3. **分载体裁剪与出稿（二期预留）**：待核心价值文档定稿后，再决定是否同步调整 `site/` 公开站，并基于同一份定稿内容裁剪进 `deck/outline.md`（16:9 简报）与 `brochure/outline.md`（A4 竖版对开画册）。

## 后续逐项讨论与补齐顺序

- [x] **第 1 步：确认品牌主定位与 8 项核心边界**（详见 `01-核心定位与母版框架.md` §1、§4）
- [x] **第 2 步：敲定语言与阶段优先级**（仅中文；第一阶段只做系统核心价值文档，暂不出稿）
- [x] **第 3 步：完成系统核心价值文档并同步骨架**（[`03-系统核心价值.md`](./03-系统核心价值.md) V1.0 已定稿；`01` / `deck` / `brochure` 已对齐）
- [x] **第 4 步（二期）：核对是否同步更新主站 `site/` 文案**（已全面同步 `index.md`、`intro/index.md`、`config.mts` 及首页/产品页 Vue 组件至 V1.0 口径；`og-cover.png` 留待第 5 步一并更新）
- [x] **第 5 步（二期·本期可补齐）：视觉素材与纯产品版电子出稿**（`og-cover.png` 重绘完成、`digital-core-hero.svg` 主图已出、16 张高分 PNG 已归档至 `marketing/assets/`，已导出 `deck/Lychee-ERP-简报-16x9.pdf` 与 `brochure/Lychee-ERP-画册-A4-12P.pdf`）
- [ ] **第 6 步（下期·待商业信息到位）：补齐商业项与正式送印**（行业案例、量化数据、公司简介、实施周期、部署/商务模式；`brochure` 视情况扩为 16P；替换企业微信长期活码原图；完成 CMYK 转色、字体嵌/转曲与 PDF/X-4 印刷打样）
