import { listJson, readJson, writeJson, remove, newId, safeId, storageReady } from '../lib/store.js';
import { isAdmin, rateLimited } from '../lib/auth.js';

const P = 'reports/';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!storageReady()) return res.status(503).json({ error: 'ยังไม่ได้เชื่อมที่เก็บข้อมูล (Blob)' });
  try {
    // ส่งเรื่อง — ทุกคนส่งได้
    if (req.method === 'POST') {
      if (rateLimited(req, 'report', 5, 10 * 60 * 1000)) return res.status(429).json({ error: 'ส่งบ่อยเกินไป รอสักครู่แล้วลองใหม่' });
      const { name, category, message } = req.body || {};
      if (!message || !String(message).trim()) return res.status(400).json({ error: 'ต้องมีรายละเอียด' });
      const item = {
        id: newId(),
        name: String(name || '').slice(0, 80),
        category: String(category || 'อื่นๆ').slice(0, 40),
        message: String(message).slice(0, 2000),
        status: 'open',
        ts: Date.now(),
      };
      await writeJson(P + item.id + '.json', item);
      return res.status(200).json({ ok: true });
    }

    // ส่วนที่เหลือ — แอดมินเท่านั้น
    if (!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });

    if (req.method === 'GET') {
      const items = await listJson(P);
      items.sort((a, b) => b.ts - a.ts);
      return res.status(200).json(items);
    }
    if (req.method === 'PATCH') {
      const sid = safeId((req.body || {}).id);
      const item = sid && await readJson(P + sid + '.json');
      if (!item) return res.status(404).json({ error: 'ไม่พบเรื่องนี้' });
      item.status = req.body.status === 'done' ? 'done' : 'open';
      await writeJson(P + sid + '.json', item);
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      const sid = safeId(req.query.id);
      if (!sid) return res.status(400).json({ error: 'id ไม่ถูกต้อง' });
      await remove(P + sid + '.json');
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error('reports error', e);
    return res.status(500).json({ error: 'บันทึก/อ่านข้อมูลไม่สำเร็จ' });
  }
}
