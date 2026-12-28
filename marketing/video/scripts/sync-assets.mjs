import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videoRoot = path.resolve(__dirname, '..');
const marketingDir = path.resolve(videoRoot, '..');
const docRoot = path.resolve(marketingDir, '..');
const outDir = path.join(videoRoot, 'public', 'assets');

mkdirSync(outDir, { recursive: true });

// Keep a single source of truth in marketing/assets and site/public/images
const sources = [
  // Hero SVG
  [path.join(marketingDir, 'assets', 'digital-core-hero.svg'), 'digital-core-hero.svg'],
  // Product screenshots & PDF previews
  [path.join(marketingDir, 'assets', 'mm08-material-variants.png'), 'mm08-material-variants.png'],
  [path.join(marketingDir, 'assets', 'pp01-bom-variants.png'), 'pp01-bom-variants.png'],
  [path.join(marketingDir, 'assets', 'sd03-sales-order-pegging.png'), 'sd03-sales-order-pegging.png'],
  [path.join(marketingDir, 'assets', 'pp05-mrp-run-history.png'), 'pp05-mrp-run-history.png'],
  [path.join(marketingDir, 'assets', 'scm05-outsource-order.png'), 'scm05-outsource-order.png'],
  [path.join(marketingDir, 'assets', 'wm09-stock-tx-outsource.png'), 'wm09-stock-tx-outsource.png'],
  [path.join(marketingDir, 'assets', 'pp08-mor-stock-allocation.png'), 'pp08-mor-stock-allocation.png'],
  [path.join(marketingDir, 'assets', 'fi3010-ar-invoice-je.png'), 'fi3010-ar-invoice-je.png'],
  [path.join(marketingDir, 'assets', 'fi3060-grir-balance.png'), 'fi3060-grir-balance.png'],
  [path.join(marketingDir, 'assets', 'sd04-delivery-note-pdf.png'), 'sd04-delivery-note-pdf.png'],
  [path.join(marketingDir, 'assets', 'scm05-outsource-order-pdf.png'), 'scm05-outsource-order-pdf.png'],
  [path.join(marketingDir, 'assets', 'fi3050-receipt-pdf.png'), 'fi3050-receipt-pdf.png'],
  // Brand assets
  [path.join(docRoot, 'site', 'public', 'images', 'logo.svg'), 'logo.svg'],
  [path.join(docRoot, 'site', 'public', 'images', 'logo-dark.svg'), 'logo-dark.svg'],
  [path.join(docRoot, 'site', 'public', 'images', 'wechat-qr.png'), 'wechat-qr.png'],
];

let copied = 0;
for (const [src, name] of sources) {
  if (!existsSync(src)) {
    throw new Error(`Missing source asset: ${src}`);
  }
  copyFileSync(src, path.join(outDir, name));
  copied++;
}

console.log(`Synced ${copied} assets into public/assets/`);
