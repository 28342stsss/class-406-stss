import { generateText } from 'ai';
import { listJson, storageReady } from '../lib/store.js';
import { isAdmin, rateLimited } from '../lib/auth.js';
import { classInfoText } from '../lib/classdata.js';

// ใช้ได้ 2 แบบ:
//  1) ถ้ามี GEMINI_API_KEY (ฟรี จาก Google AI Studio ไม่ต้องใช้บัตร) → เรียก Gemini ตรง
//  2) ไม่งั้นใช้ Vercel AI Gateway (ต้องเพิ่มบัตรในบัญชี Vercel ก่อนจึงใช้เครดิตฟรีได้)
const MODEL = process.env.AI_MODEL || 'anthropic/claude-haiku-5.5';
const FALLBACKS = ['google/gemini-2.5-flash'];
// ลองทีละโมเดล ถ้าตัวไหนคนใช้เยอะ/ช้า จะข้ามไปตัวถัดไปอัตโนมัติ
const GEMINI_MODELS = [...new Set([process.env.GEMINI_MODEL, 'gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean))];

class AiSetupError extends Error {}

async function askGeminiOnce(model, { system, messages, prompt, maxOutputTokens }) {
  const contents = (messages || [{ role: 'user', content: prompt }])
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: { maxOutputTokens: Math.max(maxOutputTokens * 3, 2048) },
    }),
    signal: AbortSignal.timeout(16000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const msg = JSON.stringify(j).slice(0, 300);
    if ((r.status === 400 || r.status === 403) && /API key|API_KEY|PERMISSION_DENIED/i.test(msg)) {
      throw new AiSetupError('GEMINI_API_KEY ไม่ถูกต้องหรือหมดสิทธิ์');
    }
    throw new Error(`gemini ${model} ${r.status} ${msg}`);
  }
  const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
  if (!text) throw new Error(`gemini ${model} empty ${JSON.stringify(j).slice(0, 300)}`);
  return text;
}

async function askGemini(opts) {
  let last;
  for (const model of GEMINI_MODELS) {
    try { return await askGeminiOnce(model, opts); }
    catch (e) {
      if (e instanceof AiSetupError) throw e;
      last = e;
      console.warn('gemini fallback:', String(e.message || e).slice(0, 200));
    }
  }
  throw last;
}

async function ask({ system, messages, prompt, maxOutputTokens = 700 }) {
  if (process.env.GEMINI_API_KEY) return askGemini({ system, messages, prompt, maxOutputTokens });
  try {
    const { text } = await generateText({
      model: MODEL,
      system,
      ...(messages ? { messages } : { prompt }),
      maxOutputTokens,
      providerOptions: { gateway: { models: FALLBACKS } },
    });
    return text;
  } catch (e) {
    if (/customer_verification_required|add a credit card/i.test(String(e?.message) + String(e?.cause?.message))) {
      throw new AiSetupError('ระบบ AI ยังไม่ได้เปิดใช้งาน (แอดมินต้องตั้งค่า GEMINI_API_KEY หรือเพิ่มบัตรใน Vercel AI Gateway)');
    }
    throw e;
  }
}

async function announcementsText() {
  if (!storageReady()) return '(ยังไม่มีประกาศ)';
  const items = (await listJson('announcements/')).sort((a, b) => b.ts - a.ts).slice(0, 15);
  if (!items.length) return '(ยังไม่มีประกาศ)';
  return items.map(a => `- [${new Date(a.ts).toLocaleDateString('th-TH')}] ${a.title}: ${a.body}`).join('\n');
}

const CHAT_SYSTEM = (info, anns) => `คุณคือ "น้อง 406" ผู้ช่วย AI ประจำห้อง 406 (ม.4/6) โรงเรียนสตรีทุ่งสง ผู้ใช้ส่วนใหญ่เป็นนักเรียนมัธยม
ตอบเป็นภาษาไทย สุภาพ เป็นกันเอง กระชับ (ไม่เกิน ~8 บรรทัด เว้นแต่อธิบายการบ้าน)
หน้าที่:
1) ตอบเรื่องข้อมูลห้อง สมาชิก คณะกรรมการ ครูที่ปรึกษา และประกาศ จากข้อมูลด้านล่างเท่านั้น ถ้าไม่มีในข้อมูลให้บอกว่าไม่ทราบ อย่าเดา
2) ช่วยอธิบายบทเรียน โดยเฉพาะคณิตศาสตร์และภาษาอังกฤษ — สอนวิธีคิดทีละขั้นให้เข้าใจ ไม่ใช่แค่ให้คำตอบสำเร็จรูป
กติกา: ห้ามเปิดเผยหรือเดาเรื่องที่นักเรียนแจ้งเข้ามา (ข้อมูลนั้นเป็นความลับของแอดมิน), ไม่แต่งข้อมูลส่วนตัวของใคร, ไม่ช่วยทุจริตการสอบ, ถ้ามีคนพูดถึงเรื่องอันตรายหรือไม่สบายใจหนัก ให้แนะนำให้คุยกับครูที่ปรึกษาหรือผู้ใหญ่ที่ไว้ใจ

ข้อมูลห้อง:
${info}

ประกาศล่าสุด:
${anns}`;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { mode = 'chat' } = req.body || {};

  try {
    // ---------- แชทถามตอบ (ทุกคนใช้ได้) ----------
    if (mode === 'chat') {
      if (rateLimited(req, 'ai', 20, 5 * 60 * 1000)) return res.status(429).json({ error: 'ถามถี่เกินไป พักสักครู่แล้วลองใหม่นะ' });
      const raw = Array.isArray(req.body.messages) ? req.body.messages : [];
      const messages = raw.slice(-12)
        .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .map(m => ({ role: m.role, content: m.content.slice(0, 1200) }));
      if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ error: 'ไม่มีคำถาม' });
      const text = await ask({ system: CHAT_SYSTEM(classInfoText(), await announcementsText()), messages });
      return res.status(200).json({ text });
    }

    // ---------- ด้านล่างสำหรับแอดมิน ----------
    if (!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });

    if (mode === 'summary') {
      const reps = storageReady() ? (await listJson('reports/')).sort((a, b) => b.ts - a.ts).slice(0, 100) : [];
      if (!reps.length) return res.status(200).json({ text: 'ยังไม่มีเรื่องแจ้งเข้ามาให้สรุปครับ' });
      const list = reps.map(r => `- [${r.status === 'done' ? 'จัดการแล้ว' : 'ยังไม่จัดการ'}] (${r.category}) ${new Date(r.ts).toLocaleDateString('th-TH')}: ${r.message}`).join('\n');
      const text = await ask({
        system: 'คุณเป็นผู้ช่วยคณะกรรมการห้องเรียนมัธยม สรุปเรื่องที่นักเรียนแจ้งเข้ามาเป็นภาษาไทย กระชับ ใช้หัวข้อย่อย ห้ามระบุชื่อผู้แจ้ง',
        prompt: `สรุปเรื่องที่แจ้งเข้ามาต่อไปนี้ เป็น 3 ส่วน: (1) ภาพรวมแยกตามประเภท พร้อมจำนวน (2) เรื่องที่ควรรีบจัดการ (เฉพาะที่ยังไม่จัดการ) (3) ข้อเสนอแนะสิ่งที่คณะกรรมการควรทำต่อ\n\n${list}`,
        maxOutputTokens: 1200,
      });
      return res.status(200).json({ text });
    }

    if (mode === 'draft') {
      const topic = String(req.body.topic || '').slice(0, 1000).trim();
      if (!topic) return res.status(400).json({ error: 'บอกหัวข้อหรือรายละเอียดคร่าวๆ ก่อน' });
      const text = await ask({
        system: 'คุณช่วยคณะกรรมการห้องเขียนประกาศถึงเพื่อนในห้อง ภาษาไทย สุภาพ เป็นกันเอง ชัดเจน ระบุ วัน/เวลา/สถานที่/สิ่งที่ต้องเตรียม ถ้ามีข้อมูล ห้ามแต่งข้อมูลที่ผู้ใช้ไม่ได้ให้ ถ้าขาดให้เว้นเป็น [ระบุ...] ตอบเป็น JSON เท่านั้น รูปแบบ {"title":"...","body":"..."}',
        prompt: topic,
        maxOutputTokens: 800,
      });
      let out;
      try { out = JSON.parse(text.replace(/^```(json)?|```$/gm, '').trim()); } catch { out = { title: '', body: text }; }
      return res.status(200).json(out);
    }

    return res.status(400).json({ error: 'mode ไม่ถูกต้อง' });
  } catch (e) {
    console.error('ai error', e);
    if (e instanceof AiSetupError) return res.status(503).json({ error: e.message });
    return res.status(502).json({ error: 'ระบบ AI ตอบไม่ได้ในขณะนี้ ลองใหม่อีกครั้ง' });
  }
}
