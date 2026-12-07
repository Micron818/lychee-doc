import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { start } from './src/server.mjs'

// Local stand-in for the help bucket. Keys are the object keys the gate
// derives from the URL. A missing file is null, the same as OSS NoSuchKey.
export function fileStore(root) {
  const base = path.resolve(root)
  return {
    async get(key) {
      const file = resolveInside(base, key)
      if (!file) return null
      try {
        return await readFile(file)
      } catch (error) {
        if (error && (error.code === 'ENOENT' || error.code === 'EISDIR')) return null
        throw error
      }
    },
  }
}

function resolveInside(base, key) {
  if (typeof key !== 'string' || key.length === 0) return null
  if (key.startsWith('/') || key.includes('\\') || key.includes('\0')) return null
  const segments = key.split('/')
  if (segments.some((segment) => segment.length === 0 || segment === '.' || segment === '..' || segment.includes(':'))) {
    return null
  }
  const file = path.resolve(base, ...segments)
  const prefix = base.endsWith(path.sep) ? base : base + path.sep
  if (!file.startsWith(prefix)) return null
  return file
}

function serveLocal() {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const root = path.resolve(process.env.HELP_CONTENT_ROOT || path.join(here, '../site/.vitepress/dist-help'))
  const index = path.join(root, 'user_training', 'index.html')
  if (!existsSync(index)) {
    console.error(`help content is missing ${index}`)
    console.error('run pnpm build:help in lychee-doc/site')
    process.exit(1)
  }
  start(fileStore(root))
}

const entry = process.argv[1]
if (entry && fileURLToPath(import.meta.url).toLowerCase() === path.resolve(entry).toLowerCase()) {
  serveLocal()
}
