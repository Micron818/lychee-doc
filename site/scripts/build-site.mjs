import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const mode = process.argv[2]
if (mode !== 'public' && mode !== 'help') {
  console.error('usage: node scripts/build-site.mjs public|help')
  process.exit(1)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, '.vitepress', mode === 'public' ? 'dist-public' : 'dist-help')
const maxBytes = 6 * 1024 * 1024

const build = spawnSync('pnpm', ['exec', 'vitepress', 'build'], {
  cwd: root,
  env: { ...process.env, LYCHEE_SITE: mode },
  stdio: 'inherit',
  shell: true,
})
if (build.status !== 0) process.exit(build.status ?? 1)

if (mode === 'help') {
  assertHelp(dist, maxBytes)
} else {
  assertPublic(dist)
}

function assertHelp(dir, limit) {
  const index = path.join(dir, 'user_training', 'index.html')
  if (!existsSync(index)) {
    console.error('help dist is missing user_training/index.html')
    process.exit(1)
  }
  const helpHtml = readFileSync(index, 'utf8')
  if (helpHtml.includes('lycheetech.com/android-chrome-512x512.png') || helpHtml.includes('lycheetech.com/images/og-cover')) {
    console.error('help dist must not contain public site og:image meta tags')
    process.exit(1)
  }
  let failed = false
  walk(dir, (file, size) => {
    if (size > limit) {
      console.error(`${file} is ${size} bytes, over ${limit}`)
      failed = true
    }
  })
  if (failed) process.exit(1)
  console.log(`every file in ${dir} is within ${limit} bytes`)
}

function assertPublic(dir) {
  if (existsSync(path.join(dir, 'user_training'))) {
    console.error('public dist must not contain user_training/')
    process.exit(1)
  }
  for (const rel of ['index.html', path.join('intro', 'index.html')]) {
    const htmlPath = path.join(dir, rel)
    if (!existsSync(htmlPath)) {
      console.error(`public dist is missing ${rel}`)
      process.exit(1)
    }
    const html = readFileSync(htmlPath, 'utf8')
    if (!/property="og:image"\s+content="https:\/\/lycheetech\.com\/images\/og-cover\.png"/.test(html)) {
      console.error(`${htmlPath} is missing expected og:image meta tag pointing to https://lycheetech.com/images/og-cover.png`)
      process.exit(1)
    }
  }
  if (!existsSync(path.join(dir, 'images', 'og-cover.png'))) {
    console.error('public dist is missing images/og-cover.png')
    process.exit(1)
  }
  const forbiddenHtmlTerms = ['用户训练', 'help.lycheetech.com', 'khh-test']
  let failed = false
  walk(dir, (file) => {
    if (!/\.(html|js|css|json|svg)$/.test(file)) return
    const text = readFileSync(file, 'utf8')
    if (file.endsWith('.html')) {
      for (const term of forbiddenHtmlTerms) {
        if (text.includes(term)) {
          console.error(`${file} must not contain ${term}`)
          failed = true
        }
      }
    }
    if (text.includes('菜单与权限开通')) {
      console.error(`${file} still contains 菜单与权限开通`)
      failed = true
    }
  })
  if (failed) process.exit(1)
  console.log(`public dist checks passed for ${dir}`)
}

function walk(dir, visit) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    const stat = statSync(full)
    if (stat.isDirectory()) walk(full, visit)
    else visit(full, stat.size)
  }
}
