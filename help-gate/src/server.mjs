import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { handle } from './gate.mjs'
import { ossStore } from './store.mjs'

/**
 * Help-site gate. Listens on FC_SERVER_PORT (default 9000).
 * TRAINING_TICKET_SECRET signs and verifies. TRAINING_TICKET_SECRET_PREVIOUS
 * is optional and is only used when verifying. OSS credentials come from the
 * function role (ALIBABA_CLOUD_ACCESS_KEY_ID / SECRET / SECURITY_TOKEN).
 */
export function start() {
  const secret = process.env.TRAINING_TICKET_SECRET || ''
  if (!secret) {
    console.error('TRAINING_TICKET_SECRET is required')
    process.exit(1)
  }
  const store = ossStore()
  const port = Number(process.env.FC_SERVER_PORT || 9000)
  const server = http.createServer((req, res) => {
    handle(req, res, {
      store,
      secret,
      previous: process.env.TRAINING_TICKET_SECRET_PREVIOUS || '',
      now: () => Math.floor(Date.now() / 1000),
    }).catch((error) => {
      const code = error && error.code ? error.code : 'error'
      console.error('request failed', code)
      if (res.headersSent) {
        res.destroy()
        return
      }
      const body = Buffer.from('The help site is temporarily unavailable.')
      res.writeHead(500, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': String(body.length),
        'Cache-Control': 'private, no-cache',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow',
      })
      res.end(body)
    })
  })
  server.listen(port, '0.0.0.0')
  return server
}

const entry = process.argv[1]
if (entry && fileURLToPath(import.meta.url).toLowerCase() === path.resolve(entry).toLowerCase()) {
  start()
}
