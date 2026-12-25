import { createRequire } from 'node:module'
import { mkdirSync, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const marketingDir = path.resolve(__dirname, '..')
const docRoot = path.resolve(marketingDir, '..')
const require = createRequire(import.meta.url)

// Reuse Playwright installed in sibling lychee-pdf repo
const playwrightPath = path.resolve(docRoot, '..', 'lychee-pdf', 'node_modules', 'playwright')
const { chromium } = require(playwrightPath)

const previewDir = path.join(__dirname, '.preview')
const savePreviews = process.argv.includes('--preview')
if (savePreviews) mkdirSync(previewDir, { recursive: true })

async function waitForImages(page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    const imgs = Array.from(document.images)
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve()
        return new Promise((resolve, reject) => {
          img.addEventListener('load', resolve, { once: true })
          img.addEventListener('error', () => reject(new Error(`Failed to load image: ${img.src}`)), { once: true })
        })
      }),
    )
  })
}

async function run() {
  const browser = await chromium.launch()
  try {
    // 1. Render og-cover.png (1200x630)
    const ogHtml = path.join(__dirname, 'render-og-cover.html')
    const ogOut = path.join(docRoot, 'site', 'public', 'images', 'og-cover.png')
    {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
      await page.goto(pathToFileURL(ogHtml).href, { waitUntil: 'networkidle' })
      await waitForImages(page)
      await page.screenshot({ path: ogOut, type: 'png', fullPage: false })
      await page.close()
      console.log(`OG cover exported: ${ogOut} (${(statSync(ogOut).size / 1024).toFixed(1)} KB)`)
    }

    // 2. Render 16:9 Deck PDF
    const deckHtml = path.join(marketingDir, 'deck', 'deck.html')
    const deckOut = path.join(marketingDir, 'deck', 'Lychee-ERP-简报-16x9.pdf')
    {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
      await page.goto(pathToFileURL(deckHtml).href, { waitUntil: 'networkidle' })
      await waitForImages(page)
      await page.pdf({
        path: deckOut,
        preferCSSPageSize: true,
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      })
      if (savePreviews) {
        const slides = await page.locator('.slide').all()
        console.log(`Deck slide count: ${slides.length}`)
        for (const idx of [0, 2, 3, 6, 8, 11]) {
          if (slides[idx]) {
            await slides[idx].screenshot({ path: path.join(previewDir, `deck-p${idx + 1}.png`) })
          }
        }
      }
      await page.close()
      console.log(`Deck PDF exported: ${deckOut} (${(statSync(deckOut).size / 1024 / 1024).toFixed(2)} MB)`)
    }

    // 3. Render A4 12P Brochure PDF
    const brochureHtml = path.join(marketingDir, 'brochure', 'brochure.html')
    const brochureOut = path.join(marketingDir, 'brochure', 'Lychee-ERP-画册-A4-12P.pdf')
    {
      const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 })
      await page.goto(pathToFileURL(brochureHtml).href, { waitUntil: 'networkidle' })
      await waitForImages(page)
      await page.pdf({
        path: brochureOut,
        preferCSSPageSize: true,
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      })
      if (savePreviews) {
        const pages = await page.locator('.page').all()
        console.log(`Brochure page count: ${pages.length}`)
        for (const idx of [0, 1, 3, 5, 7, 11]) {
          if (pages[idx]) {
            await pages[idx].screenshot({ path: path.join(previewDir, `brochure-p${idx + 1}.png`) })
          }
        }
      }
      await page.close()
      console.log(`Brochure PDF exported: ${brochureOut} (${(statSync(brochureOut).size / 1024 / 1024).toFixed(2)} MB)`)
    }
  } finally {
    await browser.close()
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
