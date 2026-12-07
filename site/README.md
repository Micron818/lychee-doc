# 主站与帮助站

Lychee 文档站，基于 VitePress。只构建本目录。仓库上一级的 `system_design/` 是研发设计，不在这里编译，也不发布。仓库里的 `help-gate/` 是帮助站门禁，不参与 VitePress 编译。

公开站只发布产品介绍。用户训练由帮助构建发布到帮助桶。

## 目录

| 路径 | 说明 |
|------|------|
| [`intro/`](./intro/) | 产品介绍。两次构建都包含 |
| [`user_training/`](./user_training/) | 用户训练。公开构建排除，帮助构建发布 |
| [`.vitepress/`](./.vitepress/) | VitePress 配置。`LYCHEE_SITE` 决定导航和产物目录 |

站点页面使用 `index.md`。`README.md`、`user_training/assets/` 与 `user_training/_internal/` 只在仓库里阅读，已从构建中排除。`_internal/00-plan.md` 是训练文档的编写索引，`_internal/00-conventions.md` 是写作约定。

## 本地预览

```bash
cd lychee-doc/site
pnpm install
pnpm dev
```

`pnpm dev` 不设置 `LYCHEE_SITE`，导航保留首页、产品和用户训练。

| 命令 | `LYCHEE_SITE` | 产物 |
|------|---------------|------|
| `pnpm dev` | 不设置 | 开发服务 |
| `pnpm build:public` | `public` | `.vitepress/dist-public` |
| `pnpm build:help` | `help` | `.vitepress/dist-help` |

帮助构建会检查每一个文件不超过 6 MiB。

## 发布

`.github/workflows/site.yml` 在拉取请求里两次构建都要成功。推送到 `main` 且变更涉及 `site/**` 时，先把帮助产物同步到 `lycheetech-help`，再把公开产物同步到 `lycheetech-site`。两个桶都使用 `--delete`。帮助桶使用 `ALIYUN_HELP_ACCESS_KEY_ID` 与 `ALIYUN_HELP_ACCESS_KEY_SECRET`。密钥缺失时帮助同步失败，不用公开桶密钥代替。

## 语言

- 用户训练只维护中文与越南文
- 中文为源；`user_training/vi` 与 `zh` 路径一一对应
- 不维护英文用户手册
