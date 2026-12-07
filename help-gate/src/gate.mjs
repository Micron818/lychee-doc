import { acceptCookie, acceptTicket, cookiePayload, sign, verify } from './token.mjs'

const EXPLAIN =
  '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>Lychee</title></head><body><p>请登录系统，从右上角账户菜单的「帮助」进入。</p></body></html>'

const ROOT_NO_CACHE = new Set(['vp-icons.css', 'hashmap.json', 'favicon.ico', 'LycheeTech.png'])

const CONTENT_TYPES = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml; charset=utf-8',
  woff2: 'font/woff2',
  png: 'image/png',
  ico: 'image/x-icon',
  webp: 'image/webp',
  gif: 'image/gif',
}

export async function handle(req, res, options) {
  const method = String(req.method || 'GET').toUpperCase()
  const headOnly = method === 'HEAD'
  if (method !== 'GET' && method !== 'HEAD') {
    sendExplain(res, 405, 'private, no-cache', headOnly)
    return
  }

  const url = new URL(req.url || '/', 'http://help.local')
  const now = Math.floor(Number(options.now()))
  if (url.pathname === '/enter') {
    await enter(res, url, options, now, headOnly)
    return
  }

  const cookie = readCookie(headerValue(req.headers, 'cookie'), 'training')
  if (!cookie || !acceptCookie(verify(cookie, secretsOf(options)) || '', now)) {
    sendExplain(res, 403, 'private, no-cache', headOnly)
    return
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    send(res, 302, { Location: '/user_training/', 'Cache-Control': 'private, no-cache' }, '', headOnly)
    return
  }

  const key = objectKey(url.pathname)
  if (!key) {
    await sendMissing(res, options, headOnly)
    return
  }
  const bytes = await options.store.get(key)
  if (!bytes) {
    await sendMissing(res, options, headOnly)
    return
  }
  send(
    res,
    200,
    { 'Content-Type': contentType(key), 'Cache-Control': cacheControl(key) },
    bytes,
    headOnly,
  )
}

async function enter(res, url, options, now, headOnly) {
  const ticket = url.searchParams.get('ticket')
  const payload = ticket ? verify(ticket, secretsOf(options)) : null
  if (!payload || !acceptTicket(payload, now)) {
    sendExplain(res, 403, 'no-store', headOnly)
    return
  }
  const value = sign(cookiePayload(now), options.secret)
  send(
    res,
    302,
    {
      Location: '/user_training/',
      'Cache-Control': 'no-store',
      'Set-Cookie': `training=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`,
    },
    '',
    headOnly,
  )
}

async function sendMissing(res, options, headOnly) {
  const page = await options.store.get('404.html')
  const body = page ?? Buffer.from('<!DOCTYPE html><html lang="zh-CN"><body><p>Not found.</p></body></html>')
  send(res, 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-cache' }, body, headOnly)
}

function sendExplain(res, status, cacheControl, headOnly) {
  send(res, status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cacheControl }, EXPLAIN, headOnly)
}

function send(res, status, headers, body, headOnly) {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(body)
  res.writeHead(status, {
    ...headers,
    'Content-Length': String(payload.length),
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
  })
  if (headOnly) res.end()
  else res.end(payload)
}

function secretsOf(options) {
  return [options.secret, options.previous]
}

export function objectKey(pathname) {
  if (!pathname.startsWith('/') || pathname.includes('\\') || pathname.includes('\0')) return null
  const segments = pathname.split('/')
  if (segments.some((segment) => segment === '..' || segment === '.')) return null
  const last = segments[segments.length - 1]
  const dot = last.lastIndexOf('.')
  if (dot > 0) return pathname.slice(1)
  if (pathname.endsWith('/')) return `${pathname.slice(1)}index.html`
  return null
}

function cacheControl(key) {
  if (key.endsWith('.html')) return 'private, no-cache'
  if (!key.includes('/') && ROOT_NO_CACHE.has(key)) return 'private, no-cache'
  if (key.startsWith('assets/') && /\.(js|css|woff2|png|webp|svg|gif|json)$/.test(key)) {
    return 'private, max-age=31536000'
  }
  return 'private, no-cache'
}

function contentType(key) {
  const dot = key.lastIndexOf('.')
  const ext = dot >= 0 ? key.slice(dot + 1).toLowerCase() : ''
  return CONTENT_TYPES[ext] || 'application/octet-stream'
}

function headerValue(headers, name) {
  if (!headers) return ''
  const value = headers[name] ?? headers[name.toLowerCase()]
  if (Array.isArray(value)) return value.join('; ')
  return value || ''
}

function readCookie(header, name) {
  for (const part of String(header).split(';')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim()
  }
  return ''
}
