import { createHmac, timingSafeEqual } from 'node:crypto'

// The unix field is the expiry instant. A ticket is issued for 60s and is
// rejected when that instant is more than 90s ahead. A cookie lasts 8 hours,
// plus 5 minutes of clock skew.
const TICKET_FUTURE_SKEW_SECONDS = 90
const COOKIE_TTL_SECONDS = 28800
const COOKIE_FUTURE_SKEW_SECONDS = COOKIE_TTL_SECONDS + 300

export function sign(payload, secret) {
  const body = Buffer.from(payload, 'utf8').toString('base64url')
  const mac = createHmac('sha256', secret).update(payload, 'utf8').digest('base64url')
  return `${body}.${mac}`
}

export function verify(token, secrets) {
  if (typeof token !== 'string') return null
  const dot = token.indexOf('.')
  if (dot <= 0 || token.indexOf('.', dot + 1) !== -1) return null
  const payloadB64 = token.slice(0, dot)
  const signatureB64 = token.slice(dot + 1)
  if (!signatureB64) return null
  let payload
  try {
    payload = Buffer.from(payloadB64, 'base64url').toString('utf8')
  } catch {
    return null
  }
  if (Buffer.from(payload, 'utf8').toString('base64url') !== payloadB64) return null
  for (const secret of secrets) {
    if (typeof secret !== 'string' || secret.length === 0) continue
    if (safeEqual(sign(payload, secret), token)) return payload
  }
  return null
}

export function acceptTicket(payload, now) {
  return acceptExpiry(payload, 't1', 3, now, TICKET_FUTURE_SKEW_SECONDS)
}

export function acceptCookie(payload, now) {
  return acceptExpiry(payload, 'c1', 2, now, COOKIE_FUTURE_SKEW_SECONDS)
}

export function cookiePayload(now) {
  return `c1|${now + COOKIE_TTL_SECONDS}`
}

function acceptExpiry(payload, prefix, segments, now, futureLimit) {
  const parts = payload.split('|')
  if (parts.length !== segments || parts[0] !== prefix) return false
  if (segments === 3 && parts[2].length === 0) return false
  if (!/^[0-9]+$/.test(parts[1])) return false
  const expiry = Number(parts[1])
  if (!Number.isSafeInteger(expiry)) return false
  if (expiry < now || expiry > now + futureLimit) return false
  return true
}

function safeEqual(left, right) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
