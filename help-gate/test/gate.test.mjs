import assert from 'node:assert/strict'
import { test } from 'node:test'

import { handle } from '../src/gate.mjs'
import { sign } from '../src/token.mjs'

const NOW = 1_700_000_000
const SECRET = 'test-secret'

function memoryStore(files = {}) {
  const calls = []
  return {
    calls,
    async get(key) {
      calls.push(key)
      if (!Object.hasOwn(files, key)) return null
      const value = files[key]
      return Buffer.isBuffer(value) ? value : Buffer.from(value)
    },
  }
}

function response() {
  const headers = {}
  const res = {
    headers,
    statusCode: 0,
    body: Buffer.alloc(0),
    writeHead(status, hdrs) {
      res.statusCode = status
      for (const [key, value] of Object.entries(hdrs)) headers[key.toLowerCase()] = value
    },
    end(data) {
      if (data) res.body = Buffer.isBuffer(data) ? data : Buffer.from(data)
    },
  }
  return res
}

async function request(options, { method = 'GET', url = '/', cookie, files } = {}) {
  const store = options.store || memoryStore(files)
  const res = response()
  await handle(
    { method, url, headers: cookie ? { cookie } : {} },
    res,
    { store, secret: SECRET, previous: '', now: () => NOW, ...options },
  )
  return { res, store }
}

function cookieHeader(token) {
  return `training=${token}`
}

test('a valid ticket sets a host-only cookie and redirects', async () => {
  const ticket = sign(`t1|${NOW + 60}|n1`, SECRET)
  const { res, store } = await request({}, { url: `/enter?ticket=${ticket}` })
  assert.equal(res.statusCode, 302)
  assert.equal(res.headers.location, '/user_training/')
  assert.equal(res.headers['cache-control'], 'no-store')
  assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow')
  assert.match(res.headers['set-cookie'], /^training=[^;]+; HttpOnly; Secure; SameSite=Lax; Path=\/; Max-Age=28800$/)
  assert.doesNotMatch(res.headers['set-cookie'], /domain/i)
  assert.equal(store.calls.length, 0)
  const value = res.headers['set-cookie'].slice('training='.length).split(';')[0]
  assert.equal(sign(`c1|${NOW + 28800}`, SECRET), value)
})

test('expired, bad signature, and swapped tokens do not set a cookie', async () => {
  const cases = [
    sign(`t1|${NOW - 1}|n1`, SECRET),
    sign(`t1|${NOW + 91}|n1`, SECRET),
    `${sign(`t1|${NOW + 60}|n1`, SECRET)}x`,
    sign(`c1|${NOW + 60}`, SECRET),
  ]
  for (const ticket of cases) {
    const { res } = await request({}, { url: `/enter?ticket=${encodeURIComponent(ticket)}` })
    assert.equal(res.statusCode, 403)
    assert.equal(res.headers['set-cookie'], undefined)
    assert.equal(res.headers['cache-control'], 'no-store')
    assert.match(res.body.toString('utf8'), /请登录系统，从右上角账户菜单的「帮助」进入/)
    assert.doesNotMatch(res.body.toString('utf8'), /用户训练/)
  }
})

test('a previous secret still opens the gate and the new cookie uses the current secret', async () => {
  const ticket = sign(`t1|${NOW + 30}|n1`, 'old-secret')
  const { res } = await request(
    { secret: 'new-secret', previous: 'old-secret' },
    { url: `/enter?ticket=${encodeURIComponent(ticket)}` },
  )
  assert.equal(res.statusCode, 302)
  const value = res.headers['set-cookie'].slice('training='.length).split(';')[0]
  assert.equal(value, sign(`c1|${NOW + 28800}`, 'new-secret'))
})

test('missing cookie returns the explanation and does not read the bucket', async () => {
  const store = memoryStore({ 'user_training/index.html': '<h1>用户训练</h1>' })
  const { res } = await request({ store }, { url: '/user_training/' })
  assert.equal(res.statusCode, 403)
  assert.equal(store.calls.length, 0)
  assert.doesNotMatch(res.body.toString('utf8'), /用户训练/)
  assert.equal(res.headers['x-content-type-options'], 'nosniff')
})

test('a valid cookie serves bytes, types, and cache headers without renewing', async () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47])
  const font = Buffer.from([0x77, 0x4f, 0x46, 0x32, 0x00])
  const store = memoryStore({
    'user_training/index.html': '<h1>用户训练</h1>',
    'intro/index.html': '<h1>产品</h1>',
    'assets/app.js': 'console.log(1)',
    'assets/face.woff2': font,
    'LycheeTech.png': png,
    'vp-icons.css': 'body{}',
    'hashmap.json': '{}',
    'favicon.ico': Buffer.from([0, 1]),
  })
  const cookie = cookieHeader(sign(`c1|${NOW + 1000}`, SECRET))
  const page = await request({ store }, { url: '/user_training/?q=1', cookie })
  assert.equal(page.res.statusCode, 200)
  assert.equal(page.res.body.toString('utf8'), '<h1>用户训练</h1>')
  assert.equal(page.res.headers['content-type'], 'text/html; charset=utf-8')
  assert.equal(page.res.headers['cache-control'], 'private, no-cache')
  assert.equal(page.res.headers['set-cookie'], undefined)
  assert.deepEqual(store.calls, ['user_training/index.html'])

  const intro = await request({ store }, { url: '/intro/', cookie })
  assert.equal(intro.res.body.toString('utf8'), '<h1>产品</h1>')

  const script = await request({ store }, { url: '/assets/app.js', cookie })
  assert.equal(script.res.headers['content-type'], 'application/javascript; charset=utf-8')
  assert.equal(script.res.headers['cache-control'], 'private, max-age=31536000')

  const image = await request({ store }, { url: '/LycheeTech.png', cookie })
  assert.equal(image.res.headers['content-type'], 'image/png')
  assert.equal(image.res.headers['cache-control'], 'private, no-cache')
  assert.deepEqual(image.res.body, png)

  const woff = await request({ store }, { url: '/assets/face.woff2', cookie })
  assert.equal(woff.res.headers['content-type'], 'font/woff2')
  assert.deepEqual(woff.res.body, font)

  for (const path of ['/vp-icons.css', '/hashmap.json', '/favicon.ico']) {
    const file = await request({ store }, { url: path, cookie })
    assert.equal(file.res.headers['cache-control'], 'private, no-cache')
  }
  assert.equal((await request({ store }, { url: '/vp-icons.css', cookie })).res.headers['content-type'], 'text/css; charset=utf-8')
  assert.equal((await request({ store }, { url: '/hashmap.json', cookie })).res.headers['content-type'], 'application/json; charset=utf-8')
})

test('root and index.html redirect to user training', async () => {
  const store = memoryStore({ 'index.html': '<h1>Lychee ERP</h1>' })
  const cookie = cookieHeader(sign(`c1|${NOW + 10}`, SECRET))
  for (const url of ['/', '/index.html']) {
    const { res } = await request({ store }, { url, cookie })
    assert.equal(res.statusCode, 302)
    assert.equal(res.headers.location, '/user_training/')
    assert.doesNotMatch(res.body.toString('utf8'), /Lychee ERP/)
  }
  assert.equal(store.calls.length, 0)
})

test('a missing object returns 404.html', async () => {
  const store = memoryStore({ '404.html': 'missing-page' })
  const cookie = cookieHeader(sign(`t1|${NOW + 10}|n1`, SECRET))
  const swapped = await request({ store }, { url: '/no/such.html', cookie })
  assert.equal(swapped.res.statusCode, 403)

  const good = cookieHeader(sign(`c1|${NOW + 10}`, SECRET))
  const { res } = await request({ store }, { url: '/no/such.html', cookie: good })
  assert.equal(res.statusCode, 404)
  assert.equal(res.body.toString('utf8'), 'missing-page')
  assert.equal(res.headers['cache-control'], 'private, no-cache')
  assert.equal(res.headers['set-cookie'], undefined)
})

test('HEAD keeps headers and omits the body', async () => {
  const store = memoryStore({ 'user_training/index.html': 'page' })
  const cookie = cookieHeader(sign(`c1|${NOW + 10}`, SECRET))
  const { res } = await request({ store }, { method: 'HEAD', url: '/user_training/', cookie })
  assert.equal(res.statusCode, 200)
  assert.equal(res.body.length, 0)
  assert.equal(res.headers['content-length'], String(Buffer.byteLength('page')))
})
