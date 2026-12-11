// เก็บข้อมูลใน Vercel Blob (private) — 1 รายการ = 1 ไฟล์ JSON
// เช่น announcements/<id>.json, reports/<id>.json
// แยกไฟล์ต่อรายการ เพื่อไม่ให้ข้อมูลหายเวลามีคนบันทึกพร้อมกัน
import { put, list, get, del } from '@vercel/blob';

const ACCESS = 'private';

export function storageReady() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function readJson(pathname) {
  const r = await get(pathname, { access: ACCESS, useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

export async function writeJson(pathname, data) {
  await put(pathname, JSON.stringify(data), {
    access: ACCESS,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
  });
}

export async function listJson(prefix) {
  const blobs = [];
  let cursor;
  do {
    const res = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...res.blobs);
    cursor = res.hasMore ? res.cursor : undefined;
  } while (cursor);
  const items = await Promise.all(blobs.map(b => readJson(b.pathname).catch(() => null)));
  return items.filter(Boolean);
}

export async function remove(pathname) {
  await del(pathname);
}

// อนุญาตเฉพาะ id ที่ระบบสร้าง (กันการส่ง path แปลกๆ)
export function safeId(id) {
  return typeof id === 'string' && /^[a-z0-9]{6,32}$/.test(id) ? id : null;
}
