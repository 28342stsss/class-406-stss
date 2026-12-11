import { adminConfigured, checkPassword, rateLimited } from '../lib/auth.js';

// POST /api/login  { password }
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!adminConfigured()) return res.status(500).json({ error: 'ยังไม่ได้ตั้งค่า ADMIN_PASSWORD' });
  if (rateLimited(req, 'login', 10, 10 * 60 * 1000)) return res.status(429).json({ error: 'ลองหลายครั้งเกินไป รอสักครู่' });
  const { password } = req.body || {};
  if (checkPassword(password)) return res.status(200).json({ ok: true });
  return res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง' });
}
