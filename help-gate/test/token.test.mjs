import assert from 'node:assert/strict'
import { test } from 'node:test'

import { acceptCookie, acceptTicket, sign, verify } from '../src/token.mjs'

const SECRET = 'test-secret'
const NOW = 1_700_000_000

test('ticket and cookie fixtures', () => {
  assert.equal(
    sign('t1|1893456000|n1', SECRET),
    'dDF8MTg5MzQ1NjAwMHxuMQ.ip8uY_zpdf5TSKqBj53IdDoEPyAAT0m4Pyd9Ccsg2Ec',
  )
  assert.equal(
    sign('c1|1893484800', SECRET),
    'YzF8MTg5MzQ4NDgwMA.DLTuPaBG1QYTYo7-lI6nYuGCRZed5U0cmwIioCVPr6U',
  )
})

test('verify accepts the current secret and then the previous one', () => {
  const current = sign('c1|1700028800', 'new-secret')
  const previous = sign('c1|1700028800', 'old-secret')
  assert.equal(verify(current, ['new-secret', 'old-secret']), 'c1|1700028800')
  assert.equal(verify(previous, ['new-secret', 'old-secret']), 'c1|1700028800')
  assert.equal(verify(previous, ['new-secret']), null)
  assert.equal(verify(`${current}x`, ['new-secret']), null)
})

test('ticket expiry window is now through now+90', () => {
  assert.equal(acceptTicket(`t1|${NOW}|n1`, NOW), true)
  assert.equal(acceptTicket(`t1|${NOW + 90}|n1`, NOW), true)
  assert.equal(acceptTicket(`t1|${NOW - 1}|n1`, NOW), false)
  assert.equal(acceptTicket(`t1|${NOW + 91}|n1`, NOW), false)
  assert.equal(acceptTicket(`c1|${NOW + 60}`, NOW), false)
  assert.equal(acceptTicket('t1|nope|n1', NOW), false)
  assert.equal(acceptTicket(`t1|${NOW}|`, NOW), false)
})

test('cookie expiry window is now through now+8h+5min', () => {
  const limit = NOW + 28800 + 300
  assert.equal(acceptCookie(`c1|${NOW}`, NOW), true)
  assert.equal(acceptCookie(`c1|${limit}`, NOW), true)
  assert.equal(acceptCookie(`c1|${NOW - 1}`, NOW), false)
  assert.equal(acceptCookie(`c1|${limit + 1}`, NOW), false)
  assert.equal(acceptCookie(`t1|${NOW + 60}|n1`, NOW), false)
})
