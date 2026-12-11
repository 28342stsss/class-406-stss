import { listJson, readJson, writeJson, remove, newId, safeId, storageReady } from '../lib/store.js';
import { isAdmin } from '../lib/auth.js';

const P = 'announcements/';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!storageReady()) return res.status(503).json({ error: 'ยังไม่ได้เชื่อมที่เก็บข้อมูล (Blob)' });
  try {
    if (req.method === 'GET') {
      const items = await listJson(P);
      items.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts);
      return res.status(200).json(items);
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });

    const { id, title, body, pinned } = req.body || {};
    if (req.method === 'POST' || req.method === 'PUT') {
      if (!title || !body) return res.status(400).json({ error: 'ต้องมีหัวข้อและรายละเอียด' });
      let item;
      if (req.method === 'PUT') {
        const sid = safeId(id);
        item = sid && await readJson(P + sid + '.json');
        if (!item) return res.status(404).json({ error: 'ไม่พบประกาศ' });
        Object.assign(item, { updated: Date.now() });
      } else {
        item = { id: newId(), ts: Date.now() };
      }
      Object.assign(item, { title: String(title).slice(0, 200), body: String(body).slice(0, 5000), pinned: !!pinned });
      await writeJson(P + item.id + '.json', item);
      return res.status(200).json(item);
    }
    if (req.method === 'DELETE') {
      const sid = safeId(req.query.id);
      if (!sid) return res.status(400).json({ error: 'id ไม่ถูกต้อง' });
      await remove(P + sid + '.json');
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error('announcements error', e);
    return res.status(500).json({ error: 'บันทึก/อ่านข้อมูลไม่สำเร็จ' });
  }
}
