import { storageReady } from '../lib/store.js';
import { adminConfigured } from '../lib/auth.js';

// GET /api/status — บอกว่าระบบพร้อมใช้งานส่วนไหนแล้ว (ไม่เปิดเผยค่าลับ)
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    storage: storageReady(),
    admin: adminConfigured(),
    ai: Boolean(process.env.VERCEL || process.env.AI_GATEWAY_API_KEY),
  });
}
