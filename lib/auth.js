import { timingSafeEqual, createHash } from 'node:crypto';

function same(a, b) {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkPassword(pw) {
  const ADMIN = process.env.ADMIN_PASSWORD;
  return Boolean(ADMIN && pw && same(pw, ADMIN));
}

export function isAdmin(req) {
  return checkPassword(req.headers['x-admin-key']);
}

// จำกัดจำนวนครั้งต่อ IP แบบง่าย (ต่อ instance) กันสแปม
const hits = new Map();
export function rateLimited(req, key, max, windowMs) {
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
  const k = key + ':' + ip;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter(t => now - t < windowMs);
  arr.push(now);
  hits.set(k, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}
