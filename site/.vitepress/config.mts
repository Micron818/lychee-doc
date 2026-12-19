import { defineConfig, type DefaultTheme } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

/**
 * 主站 VitePress。项目根是 `site/`，仓库里的 `system_design/` 在源目录之外，不参与构建。
 *
 * `LYCHEE_SITE=public` 只发布产品介绍，产物在 `.vitepress/dist-public`。
 * `LYCHEE_SITE=help` 发布用户训练，产物在 `.vitepress/dist-help`。
 * 未设置时是本地预览，导航保留首页、产品和用户训练。
 *
 * 内容：`intro/` 产品介绍，`user_training/` 用户训练。
 * 中文为源；越南文入口挂在导航，待内容就绪后再升级为完整 locales。
 * Mermaid：```mermaid 代码块由 vitepress-plugin-mermaid 渲染为流程图。
 */

const siteMode = process.env.LYCHEE_SITE
if (siteMode && siteMode !== 'public' && siteMode !== 'help') {
  throw new Error(`LYCHEE_SITE must be public or help, got: ${siteMode}`)
}

const srcExclude = ['README.md', '**/assets/**', 'user_training/_internal/**']
if (siteMode === 'public') {
  srcExclude.push('user_training/**')
}

function siteDescription(): string {
  if (siteMode === 'public') return 'Lychee ERP 产品介绍'
  if (siteMode === 'help') return 'Lychee ERP 用户训练'
  return 'Lychee ERP 产品介绍与用户训练'
}

function siteNav(): DefaultTheme.NavItem[] {
  const home = { text: '首页', link: '/' }
  const product = { text: '产品', link: '/intro/', activeMatch: '/intro/' }
  const training = { text: '用户训练', link: '/user_training/', activeMatch: '/user_training/' }
  if (siteMode === 'public') return [home, product]
  if (siteMode === 'help') return [training]
  return [home, product, training]
}

function userTrainingSidebar(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: '总纲',
      collapsed: false,
      items: [
        { text: '训练首页', link: '/user_training/' },
        { text: '术语表', link: '/user_training/glossary.html' },
      ],
    },
    {
      text: '入门',
      collapsed: false,
      items: [
        { text: '系统入门', link: '/user_training/zh/01-getting-started/01-system-overview.html' },
        { text: '导出中心', link: '/user_training/zh/01-getting-started/02-export-center.html' },
        { text: '导入中心', link: '/user_training/zh/01-getting-started/03-import-center.html' },
      ],
    },
    {
      text: '整体流程',
      collapsed: false,
      items: [
        { text: '本节索引', link: '/user_training/zh/00-overview/' },
        { text: 'OV-01 系统流程地图', link: '/user_training/zh/00-overview/01-system-process-map.html' },
        { text: 'OV-02 销货闭环', link: '/user_training/zh/00-overview/02-order-to-cash.html' },
        { text: 'OV-03 采购闭环', link: '/user_training/zh/00-overview/03-procure-to-pay.html' },
        { text: 'OV-04 计划生产', link: '/user_training/zh/00-overview/04-plan-to-produce.html' },
        { text: 'OV-05 关账协作', link: '/user_training/zh/00-overview/05-period-close-collaboration.html' },
      ],
    },
    {
      text: '角色手册',
      collapsed: false,
      items: [
        { text: '系统管理员', link: '/user_training/zh/02-roles/role-admin.html' },
        { text: '主数据维护', link: '/user_training/zh/02-roles/role-master-data.html' },
        { text: '销售', link: '/user_training/zh/02-roles/role-sales.html' },
        { text: '采购', link: '/user_training/zh/02-roles/role-procurement.html' },
        { text: '仓储', link: '/user_training/zh/02-roles/role-warehouse.html' },
        { text: '生产计划', link: '/user_training/zh/02-roles/role-production.html' },
        { text: '财务', link: '/user_training/zh/02-roles/role-finance.html' },
      ],
    },
    {
      text: '流程剧本',
      collapsed: false,
      items: [
        { text: 'PB-01 主数据就绪', link: '/user_training/zh/03-process-playbooks/PB-01-master-data-ready.html' },
        { text: 'PB-02 销售出货', link: '/user_training/zh/03-process-playbooks/PB-02-sales-to-delivery.html' },
        { text: 'PB-03 采购入库与应付', link: '/user_training/zh/03-process-playbooks/PB-03-procure-to-pay.html' },
        { text: 'PB-04 计划到生产回馈', link: '/user_training/zh/03-process-playbooks/PB-04-mrp-to-production.html' },
        { text: 'PB-05 库存与财务关账', link: '/user_training/zh/03-process-playbooks/PB-05-period-close.html' },
        { text: 'PB-06 导出与打印', link: '/user_training/zh/03-process-playbooks/PB-06-export-and-print.html' },
        { text: 'PB-07 导入中心', link: '/user_training/zh/03-process-playbooks/PB-07-import-center.html' },
        { text: 'PB-08 委外闭环', link: '/user_training/zh/03-process-playbooks/PB-08-outsource-loop.html' },
        { text: 'PB-09 库存盘点', link: '/user_training/zh/03-process-playbooks/PB-09-physical-inventory.html' },
        { text: 'PB-10 销货到收款', link: '/user_training/zh/03-process-playbooks/PB-10-order-to-cash.html' },
      ],
    },
    {
      text: '模块速查',
      collapsed: true,
      items: [
        { text: '速查索引', link: '/user_training/zh/04-module-quickref/' },
        { text: 'ADM 系统管理', link: '/user_training/zh/04-module-quickref/adm.html' },
        { text: 'BASIS 基础资料', link: '/user_training/zh/04-module-quickref/basis.html' },
        { text: 'MM 物料', link: '/user_training/zh/04-module-quickref/mm.html' },
        { text: 'SD 销售', link: '/user_training/zh/04-module-quickref/sd.html' },
        { text: 'SCM 采购', link: '/user_training/zh/04-module-quickref/scm.html' },
        { text: 'WM 仓储', link: '/user_training/zh/04-module-quickref/wm.html' },
        { text: 'PP 生产计划', link: '/user_training/zh/04-module-quickref/pp.html' },
        { text: 'FI 财务', link: '/user_training/zh/04-module-quickref/fi.html' },
        { text: 'RPT 报表中心', link: '/user_training/zh/04-module-quickref/report.html' },
      ],
    },
    {
      text: '运维开通',
      collapsed: true,
      items: [
        { text: '菜单与权限', link: '/user_training/zh/05-admin-ops/01-menu-and-permission.html' },
        { text: '导入导出上线检查清单', link: '/user_training/zh/05-admin-ops/02-export-go-live-checklist.html' },
      ],
    },
    {
      text: '越南文',
      collapsed: true,
      items: [{ text: '尚未发布', link: '/user_training/vi/' }],
    },
  ]
}

export default withMermaid({
  ...defineConfig({
    title: 'Lychee ERP',
    description: siteDescription(),
    lang: 'zh-CN',
    // 保留 .html，页面地址与 OSS 对象键一致。目录首页仍用结尾斜杠。
    // README、截图目录，以及 user_training/_internal 整段不作为页面。
    // 公开构建再排除整个 user_training。
    srcExclude,
    ...(siteMode === 'public' ? { outDir: '.vitepress/dist-public' } : {}),
    ...(siteMode === 'help' ? { outDir: '.vitepress/dist-help' } : {}),

    head: [
      ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
      ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' }],
      ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' }],
      ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
      ['link', { rel: 'manifest', href: '/site.webmanifest' }],
      ['meta', { name: 'theme-color', content: '#0056b3' }],
    ],

    // 仅公开站构建注入 Open Graph / 分享元数据，避免污染帮助站产物
    transformHead({ pageData }) {
      if (siteMode !== 'public') return []

      const siteOrigin = 'https://lycheetech.com'
      const isHome = pageData.relativePath === 'index.md'
      const isIntro = pageData.relativePath === 'intro/index.md'

      const title = isHome
        ? 'Lychee ERP — 面向鞋服及离散制造的业财一体 ERP'
        : `${pageData.title} | Lychee ERP`
      const description =
        pageData.description ||
        (isHome
          ? '打通销售、采购与委外、计划生产、仓储与财务关账，支持款色码变体与全链路溯源。'
          : isIntro
            ? '了解 Lychee ERP 九大核心模块、销货/采购委外/计划生产/库存关账全流程及在线鞋业演示环境。'
            : siteDescription())

      // 与 01-架构与部署.md 一致：未开启 cleanUrls，目录首页以 / 结尾
      const pagePath = pageData.relativePath
        .replace(/index\.md$/, '')
        .replace(/\.md$/, '.html')
      const url = `${siteOrigin}/${pagePath}`

      // 过渡期复用已定稿的 512x512 PNG；专属 1200x630 横幅就绪后替换为 /images/og-cover.png 并切回 summary_large_image
      const image = `${siteOrigin}/android-chrome-512x512.png`
      const imageWidth = '512'
      const imageHeight = '512'

      return [
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:site_name', content: 'Lychee ERP' }],
        ['meta', { property: 'og:locale', content: 'zh_CN' }],
        ['meta', { property: 'og:title', content: title }],
        ['meta', { property: 'og:description', content: description }],
        ['meta', { property: 'og:url', content: url }],
        ['meta', { property: 'og:image', content: image }],
        ['meta', { property: 'og:image:type', content: 'image/png' }],
        ['meta', { property: 'og:image:width', content: imageWidth }],
        ['meta', { property: 'og:image:height', content: imageHeight }],
        ['meta', { name: 'twitter:card', content: 'summary' }],
        ['meta', { name: 'twitter:title', content: title }],
        ['meta', { name: 'twitter:description', content: description }],
        ['meta', { name: 'twitter:image', content: image }],
        ['meta', { itemprop: 'image', content: image }],
      ]
    },

    // pnpm 下预构建 mermaid，避免开发态 ambiguous export
    vite: {
      optimizeDeps: {
        include: ['mermaid'],
      },
    },

    themeConfig: {
      logo: {
        light: '/images/logo.svg',
        dark: '/images/logo-dark.svg',
        alt: 'Lychee ERP',
      },
      siteTitle: 'Lychee ERP',

      nav: siteNav(),

      // 帮助构建里，站点标题进入用户训练。
      ...(siteMode === 'help' ? { logoLink: '/user_training/' } : {}),

      // 产品介绍只有一页，页内小节由右侧「本页目录」列出。侧栏留给多页的用户训练。
      sidebar: siteMode === 'public' ? {} : { '/user_training/': userTrainingSidebar() },

      search: {
        provider: 'local',
        options: {
          locales: {
            root: {
              translations: {
                button: { buttonText: '搜索', buttonAriaLabel: '搜索文档' },
                modal: {
                  noResultsText: '没有找到相关结果',
                  resetButtonTitle: '清除查询',
                  footer: {
                    selectText: '选择',
                    navigateText: '切换',
                    closeText: '关闭',
                  },
                },
              },
            },
          },
        },
      },

      outline: {
        label: '本页目录',
        level: [2, 3],
      },

      docFooter: {
        prev: '上一页',
        next: '下一页',
      },

      // 公开站与本地预览使用自定义 SiteFooter（layout-bottom 插槽），避免双页脚
      ...(siteMode === 'help'
        ? {
            footer: {
              message: '面向制造企业的业财一体 ERP（销售 · 采购与委外 · 计划生产 · 仓储 · 财务）',
              copyright: 'Copyright © 2026 LycheeTech',
            },
          }
        : {}),

      returnToTopLabel: '回到顶部',
      sidebarMenuLabel: '菜单',
      darkModeSwitchLabel: '主题',
      lightModeSwitchTitle: '切换到浅色',
      darkModeSwitchTitle: '切换到深色',

      socialLinks: [],
    },
  }),
  // Mermaid 科技蓝节点配色；深色模式由插件按 html.dark 切换
  mermaid: {
    theme: 'base',
    themeVariables: {
      primaryColor: '#eef5fc',
      primaryTextColor: '#1e293b',
      primaryBorderColor: '#0056b3',
      lineColor: '#475569',
      secondaryColor: '#f8fafc',
      secondaryTextColor: '#1e293b',
      secondaryBorderColor: '#94a3b8',
      tertiaryColor: '#f1f5f9',
      tertiaryBorderColor: '#cbd5e1',
      clusterBkg: '#f8fafc',
      clusterBorder: '#cbd5e1',
      fontFamily: "'Inter', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif",
      fontSize: '14px',
    },
    flowchart: {
      htmlLabels: true,
      curve: 'basis',
      nodeSpacing: 40,
      rankSpacing: 48,
      padding: 16,
    },
  },
})
