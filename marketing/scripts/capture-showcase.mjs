import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const marketingDir = path.resolve(__dirname, '..')
const docRoot = path.resolve(marketingDir, '..')
const require = createRequire(import.meta.url)

// Reuse Playwright installed in sibling lychee-pdf repo
const playwrightPath = path.resolve(docRoot, '..', 'lychee-pdf', 'node_modules', 'playwright')
const { chromium } = require(playwrightPath)

const demoOrigin = 'https://footwear-demo.lycheetech.com'
const outDir = path.join(marketingDir, 'assets')
const workDir = path.join(__dirname, '.preview')
const authDir = path.join(__dirname, '.auth')
const headed = process.argv.includes('--headed')

mkdirSync(outDir, { recursive: true })
mkdirSync(workDir, { recursive: true })
mkdirSync(authDir, { recursive: true })

async function gotoApp(page, urlPath) {
  await page.goto(`${demoOrigin}${urlPath}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  })
  await page.waitForTimeout(1200)
  if (page.url().includes('auth-demo')) {
    throw new Error(`redirected to login from ${urlPath}`)
  }
}

async function ensureLoggedIn(page) {
  await page.goto(`${demoOrigin}/sd/sales-orders`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  })
  if (!page.url().includes('auth-demo')) return
  if (!headed) {
    throw new Error('demo session missing; rerun with --headed and log in once')
  }
  console.log('请在打开的浏览器中登录 footwear-demo，登录成功后脚本会继续截图。')
  await page.waitForURL((url) => url.origin === demoOrigin && !url.pathname.startsWith('/auth/'), {
    timeout: 300000,
  })
}

async function expandSider(page) {
  const collapsed = page.locator('.ant-layout-sider-collapsed')
  if ((await collapsed.count()) === 0) return
  const trigger = page.locator(
    '.ant-pro-sider-collapsed-button, .ant-layout-sider-zero-width-trigger, .ant-pro-global-header-collapsed-button',
  )
  if ((await trigger.count()) > 0) {
    await trigger.first().click()
    await page.waitForTimeout(400)
    return
  }
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('span, button, div')].find((el) =>
      el.className?.toString().includes('collapsed-button'),
    )
    btn?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await page.waitForTimeout(400)
}

async function clickRowView(page, rowText) {
  const row = page.locator('.ant-table-row', { hasText: rowText }).first()
  await row.waitFor({ timeout: 20000 })
  await row.getByText('查看').click()
}

async function selectAllRows(page) {
  await page.locator('.ant-table-thead .ant-checkbox-input').first().evaluate((el) => el.click())
}

async function savePdfFromPreview(page, fileName) {
  const iframe = page.locator('iframe.pdf-preview-iframe')
  await iframe.waitFor({ timeout: 30000 })
  const src = await iframe.getAttribute('src')
  if (!src) throw new Error(`no pdf iframe src for ${fileName}`)
  const bytes = await page.evaluate(async (url) => {
    const res = await fetch(url)
    const buf = await res.arrayBuffer()
    return Array.from(new Uint8Array(buf))
  }, src)
  const pdfPath = path.join(workDir, fileName)
  writeFileSync(pdfPath, Buffer.from(bytes))
  return pdfPath
}

async function rasterizePdf(browser, pdfPath, pngPath) {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1800 },
    deviceScaleFactor: 2,
  })
  await page.goto(`${pathToFileURL(pdfPath).href}#toolbar=0&navpanes=0&scrollbar=0`, {
    waitUntil: 'networkidle',
    timeout: 60000,
  })
  await page.waitForTimeout(800)
  await page.screenshot({ path: pngPath, type: 'png', fullPage: true })
  await page.close()
}

async function closeOverlays(page) {
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
  }
}

async function queryStock(page, warehouseText, materialText) {
  await gotoApp(page, '/wm/stock-transactions')
  await page.getByText('库存流水').first().waitFor({ timeout: 20000 })
  const warehouse = page.locator('.ant-form-item', { hasText: '仓库' }).locator('.ant-select').first()
  await warehouse.click()
  await page.locator('.ant-select-item-option').filter({ hasText: warehouseText }).first().click()
  const material = page.locator('.ant-form-item', { hasText: '物料' }).locator('input').first()
  await material.fill(materialText)
  await page.getByRole('button', { name: /查\s*询/ }).click()
  await page.waitForTimeout(1500)
}

async function selectWizardModel(page, buttonName, modalTitle) {
  await page.getByRole('button', { name: buttonName }).click()
  await page.locator('.ant-modal-title', { hasText: modalTitle }).waitFor({ timeout: 15000 })
  await page.locator('.ant-modal .ant-select').first().click()
  await page.locator('.ant-select-item-option').filter({ hasText: 'SNK01' }).first().click()
  await page.getByRole('button', { name: '下一步' }).click()
  await page.getByText('选择本款颜色').waitFor({ timeout: 15000 })
  const selectAll = page.locator('.ant-modal').getByText('全选', { exact: true })
  await selectAll.nth(0).click()
  await selectAll.nth(1).click()
  await page.waitForTimeout(400)
}

const context = await chromium.launchPersistentContext(authDir, {
  headless: !headed,
  viewport: { width: 1680, height: 945 },
  deviceScaleFactor: 2,
  locale: 'zh-CN',
})
await context.route('**/login-status-iframe**', (route) => route.abort())
const page = context.pages()[0] ?? (await context.newPage())
const pdfJobs = []
const results = {}

async function run(name, fn) {
  try {
    await fn()
    results[name] = 'ok'
    console.log(`OK ${name}`)
  } catch (error) {
    results[name] = String(error?.message || error)
    console.log(`FAIL ${name}: ${results[name]}`)
    await page.screenshot({
      path: path.join(workDir, `fail-${name}.png`),
      type: 'png',
    })
    await closeOverlays(page)
  }
}

try {
  await ensureLoggedIn(page)

  await run('sd03-sales-order-workbench', async () => {
    await gotoApp(page, '/sd/sales-orders')
    await page.getByText('SO2026120003').first().waitFor({ timeout: 20000 })
    await expandSider(page)
    await page.waitForTimeout(500)
    await page.screenshot({
      path: path.join(outDir, 'sd03-sales-order-workbench.png'),
      type: 'png',
    })
  })

  await run('sd03-sales-order-pegging', async () => {
    await gotoApp(page, '/sd/sales-orders')
    await clickRowView(page, 'SO2026120001')
    await page.getByRole('tab', { name: '订单明细' }).click()
    const itemRow = page.locator('.ant-table-row', { hasText: 'SNK01-BLK36' }).first()
    await itemRow.getByText('溯源分析').click()
    await page.getByText('溯源分析').first().waitFor({ timeout: 20000 })
    await page.waitForTimeout(2000)
    await page.locator('.ant-drawer-content').last().screenshot({
      path: path.join(outDir, 'sd03-sales-order-pegging.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('sd03-sales-detail-pdf', async () => {
    await gotoApp(page, '/sd/sales-orders')
    await page.getByText('SO2026120003').first().waitFor({ timeout: 20000 })
    await selectAllRows(page)
    await page.getByRole('button', { name: '销售明细表' }).click()
    pdfJobs.push({
      pdfPath: await savePdfFromPreview(page, 'sd03-sales-detail-pdf.pdf'),
      pngName: 'sd03-sales-detail-pdf.png',
    })
    await closeOverlays(page)
  })

  await run('sd04-delivery-note-pdf', async () => {
    await gotoApp(page, '/sd/deliveries')
    await page.getByText('DN20261230001').first().waitFor({ timeout: 20000 })
    const row = page.locator('.ant-table-row', { hasText: 'DN20261230001' }).first()
    const printBtn = row.locator('button').filter({ has: page.locator('.anticon-printer') })
    if ((await printBtn.count()) > 0) {
      await printBtn.first().click()
    } else {
      await clickRowView(page, 'DN20261230001')
      await page.getByRole('button', { name: '打印' }).click()
    }
    pdfJobs.push({
      pdfPath: await savePdfFromPreview(page, 'sd04-delivery-note-pdf.pdf'),
      pngName: 'sd04-delivery-note-pdf.png',
    })
    await closeOverlays(page)
  })

  await run('sd04-delivery-billing-pdf', async () => {
    await gotoApp(page, '/sd/deliveries')
    await page.getByText('DN20261230001').first().waitFor({ timeout: 20000 })
    await selectAllRows(page)
    await page.getByRole('button', { name: '请款明细' }).click()
    pdfJobs.push({
      pdfPath: await savePdfFromPreview(page, 'sd04-delivery-billing-pdf.pdf'),
      pngName: 'sd04-delivery-billing-pdf.png',
    })
    await closeOverlays(page)
  })

  await run('scm05-outsource-order', async () => {
    await gotoApp(page, '/scm/outsource-orders')
    await clickRowView(page, 'OSO20261216001')
    await page.getByRole('tab', { name: '订单明细' }).click()
    await page.getByText('发料组件').first().waitFor({ timeout: 20000 })
    await page.waitForTimeout(800)
    await page.locator('.ant-drawer-content').last().screenshot({
      path: path.join(outDir, 'scm05-outsource-order.png'),
      type: 'png',
    })
  })

  await run('scm05-outsource-order-pdf', async () => {
    const printBtn = page.getByLabel(/编辑委外加工订单/).getByRole('button', { name: '打印' })
    if ((await printBtn.count()) === 0) {
      await gotoApp(page, '/scm/outsource-orders')
      await clickRowView(page, 'OSO20261216001')
    }
    await page.getByLabel(/编辑委外加工订单/).getByRole('button', { name: '打印' }).click()
    pdfJobs.push({
      pdfPath: await savePdfFromPreview(page, 'scm05-outsource-order-pdf.pdf'),
      pngName: 'scm05-outsource-order-pdf.png',
    })
    await closeOverlays(page)
  })

  await run('mm08-material-variants', async () => {
    await gotoApp(page, '/mm/materials')
    await selectWizardModel(page, '变体生成', '生成物料变体')
    await page.locator('.ant-modal-content').screenshot({
      path: path.join(outDir, 'mm08-material-variants.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('pp01-bom-variants', async () => {
    await gotoApp(page, '/pp/bill-of-materials')
    await selectWizardModel(page, '按款生成 BOM', '按款生成 BOM')
    await page.locator('.ant-modal-content').screenshot({
      path: path.join(outDir, 'pp01-bom-variants.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('pp05-mrp-run-history', async () => {
    await gotoApp(page, '/pp/mrp-runs')
    await page.getByText('MRP202612160001').first().waitFor({ timeout: 20000 })
    await page.getByText('MRP202612160001').first().click()
    await page.getByRole('tab', { name: '运算结果' }).click()
    await page.getByText('HIBE-AUX-001').first().waitFor({ timeout: 20000 })
    await page.waitForTimeout(800)
    await page.locator('.ant-drawer-content').last().screenshot({
      path: path.join(outDir, 'pp05-mrp-run-history.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('pp08-mor-stock-allocation', async () => {
    await gotoApp(page, '/pp/production-reports')
    await clickRowView(page, 'MOR202612170002')
    await page.getByRole('tab', { name: '倒扣料明细' }).click()
    await page.getByText('RM-RUBBER').first().waitFor({ timeout: 20000 })
    const expanders = page.locator('.ant-drawer .ant-table-row-expand-icon')
    const count = await expanders.count()
    for (let i = 0; i < count; i += 1) {
      await expanders.nth(i).click()
      await page.waitForTimeout(200)
    }
    await page.waitForTimeout(500)
    await page.locator('.ant-drawer-content').last().screenshot({
      path: path.join(outDir, 'pp08-mor-stock-allocation.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('wm09-stock-tx-outsource', async () => {
    await queryStock(page, 'OS01', 'RM')
    await page.locator('.ant-table-row', { hasText: 'OS01' }).first().waitFor({ timeout: 20000 })
    await page.screenshot({
      path: path.join(outDir, 'wm09-stock-tx-outsource.png'),
      type: 'png',
    })
  })

  await run('wm09-stock-tx-wip', async () => {
    await queryStock(page, 'WIP01', 'SF-UPPER-BLK')
    await page.locator('.ant-table-row', { hasText: 'WIP01' }).first().waitFor({ timeout: 20000 })
    await page.screenshot({
      path: path.join(outDir, 'wm09-stock-tx-wip.png'),
      type: 'png',
    })
  })

  await run('fi3010-ar-invoice-je', async () => {
    await gotoApp(page, '/fi/ar-invoices')
    await page.getByText('AR2026120001').first().waitFor({ timeout: 20000 })
    await clickRowView(page, 'AR2026120001')
    await page.getByRole('button', { name: '查看凭证' }).click()
    await page.getByRole('tab', { name: '分录明细' }).click()
    await page.getByText('1122').first().waitFor({ timeout: 20000 })
    await page.waitForTimeout(800)
    await page.locator('.ant-drawer-content').last().screenshot({
      path: path.join(outDir, 'fi3010-ar-invoice-je.png'),
      type: 'png',
    })
    await closeOverlays(page)
  })

  await run('fi3060-grir-balance', async () => {
    await gotoApp(page, '/fi/gr-ir-balance')
    await page.getByText('GR/IR').first().waitFor({ timeout: 20000 })
    const company = page.locator('.ant-select').first()
    await company.click()
    await page.locator('.ant-select-item-option').filter({ hasText: 'LYC-FW' }).first().click()
    await page.getByRole('button', { name: /查\s*询/ }).click()
    await page.getByText('借方合计').waitFor({ timeout: 20000 })
    await page.waitForTimeout(600)
    await page.screenshot({
      path: path.join(outDir, 'fi3060-grir-balance.png'),
      type: 'png',
    })
  })

  await run('fi3050-receipt-pdf', async () => {
    await gotoApp(page, '/fi/payments')
    await page.getByText('PY20261230001').first().waitFor({ timeout: 20000 })
    const row = page.locator('.ant-table-row', { hasText: 'PY20261230001' }).first()
    const printBtn = row.locator('button').filter({ has: page.locator('.anticon-printer') })
    if ((await printBtn.count()) > 0) {
      await printBtn.first().click()
    } else {
      await clickRowView(page, 'PY20261230001')
      await page.getByRole('button', { name: '打印' }).click()
    }
    pdfJobs.push({
      pdfPath: await savePdfFromPreview(page, 'fi3050-receipt-pdf.pdf'),
      pngName: 'fi3050-receipt-pdf.png',
    })
    await closeOverlays(page)
  })

  const browser = context.browser()
  for (const job of pdfJobs) {
    await rasterizePdf(browser, job.pdfPath, path.join(outDir, job.pngName))
    results[job.pngName] = 'ok'
    console.log(`OK ${job.pngName}`)
  }
} finally {
  await context.close()
}

const failed = Object.entries(results).filter(([, status]) => status !== 'ok')
console.log(JSON.stringify(results, null, 2))
if (failed.length > 0) process.exit(1)
