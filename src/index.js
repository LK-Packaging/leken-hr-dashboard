import SEED from './seed-data.json';

// สร้างตารางอัตโนมัติเมื่อเปิดใช้งานครั้งแรก (ไม่ต้องรัน migration เอง) — ทุกคำสั่งรันซ้ำได้อย่างปลอดภัย
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS candidates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    nickname TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'Junior Graphic Designer',
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    salary_expected TEXT DEFAULT '',
    salary_note TEXT DEFAULT '',
    education TEXT DEFAULT '',
    headline TEXT DEFAULT '',
    strengths_json TEXT NOT NULL DEFAULT '[]',
    skills_json TEXT NOT NULL DEFAULT '[]',
    summary TEXT DEFAULT '',
    experience_json TEXT NOT NULL DEFAULT '[]',
    links_json TEXT NOT NULL DEFAULT '[]',
    hr_reason TEXT DEFAULT '',
    review_points_json TEXT NOT NULL DEFAULT '[]',
    interview_questions_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'รอตรวจผลงาน',
    priority INTEGER NOT NULL DEFAULT 99,
    evaluation_json TEXT NOT NULL DEFAULT '{}',
    interview_date TEXT DEFAULT '',
    interview_notes TEXT DEFAULT '',
    test_notes TEXT DEFAULT '',
    hr_notes TEXT DEFAULT '',
    source_url TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  'CREATE INDEX IF NOT EXISTS idx_candidates_status ON candidates(status)',
  'CREATE INDEX IF NOT EXISTS idx_candidates_priority ON candidates(priority)',
  'CREATE INDEX IF NOT EXISTS idx_candidates_name ON candidates(name)',
  'CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'
];

const JSON_COLUMNS = {
  strengths: 'strengths_json',
  skills: 'skills_json',
  experience: 'experience_json',
  links: 'links_json',
  review_points: 'review_points_json',
  interview_questions: 'interview_questions_json',
  evaluation: 'evaluation_json'
};

const STRING_FIELDS = [
  'name','nickname','role','email','phone','salary_expected','salary_note',
  'education','headline','summary','hr_reason','status','interview_date',
  'interview_notes','test_notes','hr_notes','source_url'
];
const JSON_FIELDS = Object.keys(JSON_COLUMNS);
const STATUSES = ['รอตรวจผลงาน','คัดกรองเบื้องต้น','นัดสัมภาษณ์','รอทดสอบงาน','ผ่านการคัดเลือก','สำรอง','ไม่ผ่าน'];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}
function emptyToString(value) { return value === undefined || value === null ? '' : String(value).slice(0, 20000); }
function safeParse(value, fallback) {
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}
function fromRow(row) {
  if (!row) return null;
  const out = { id: row.id, priority: Number(row.priority || 99) };
  for (const f of STRING_FIELDS) out[f] = row[f] ?? '';
  for (const [key, column] of Object.entries(JSON_COLUMNS)) {
    const fallback = key === 'evaluation' ? {} : [];
    out[key] = safeParse(row[column], fallback);
  }
  out.created_at = row.created_at || '';
  out.updated_at = row.updated_at || '';
  return out;
}
function normalizeCandidate(raw, forcedId = '') {
  const candidate = { id: forcedId || emptyToString(raw?.id).trim() };
  if (!candidate.id || candidate.id.length > 48) throw new Error('ต้องมีรหัสผู้สมัครที่ถูกต้อง');
  for (const f of STRING_FIELDS) candidate[f] = emptyToString(raw?.[f]);
  candidate.name = candidate.name.trim();
  candidate.role = candidate.role.trim() || 'Junior Graphic Designer';
  candidate.status = STATUSES.includes(candidate.status) ? candidate.status : 'รอตรวจผลงาน';
  candidate.priority = Math.max(1, Math.min(999, Number.parseInt(raw?.priority, 10) || 99));
  for (const f of JSON_FIELDS) {
    const value = raw?.[f];
    candidate[f] = value === undefined || value === null ? (f === 'evaluation' ? {} : []) : value;
  }
  if (!candidate.name) throw new Error('กรุณาระบุชื่อผู้สมัคร');
  if (!Array.isArray(candidate.strengths) || !Array.isArray(candidate.skills) || !Array.isArray(candidate.experience) || !Array.isArray(candidate.links)) {
    throw new Error('รูปแบบข้อมูลทักษะ ประสบการณ์ หรือลิงก์ไม่ถูกต้อง');
  }
  return candidate;
}
const COLUMNS = [
  'id','name','nickname','role','email','phone','salary_expected','salary_note','education','headline',
  'strengths_json','skills_json','summary','experience_json','links_json','hr_reason','review_points_json',
  'interview_questions_json','status','priority','evaluation_json','interview_date','interview_notes',
  'test_notes','hr_notes','source_url'
];
function buildUpsert(db, raw, forcedId = '', { ignoreExisting = false } = {}) {
  const c = normalizeCandidate(raw, forcedId);
  const values = [
    c.id,c.name,c.nickname,c.role,c.email,c.phone,c.salary_expected,c.salary_note,c.education,c.headline,
    JSON.stringify(c.strengths),JSON.stringify(c.skills),c.summary,JSON.stringify(c.experience),JSON.stringify(c.links),
    c.hr_reason,JSON.stringify(c.review_points),JSON.stringify(c.interview_questions),c.status,c.priority,
    JSON.stringify(c.evaluation),c.interview_date,c.interview_notes,c.test_notes,c.hr_notes,c.source_url
  ];
  const placeholders = COLUMNS.map(() => '?').join(', ');
  if (ignoreExisting) {
    return { id: c.id, stmt: db.prepare(`INSERT OR IGNORE INTO candidates (${COLUMNS.join(', ')}) VALUES (${placeholders})`).bind(...values) };
  }
  const updates = COLUMNS.slice(1).map(col => `${col}=excluded.${col}`).join(', ');
  const sql = `INSERT INTO candidates (${COLUMNS.join(', ')}) VALUES (${placeholders})
    ON CONFLICT(id) DO UPDATE SET ${updates}, updated_at=CURRENT_TIMESTAMP`;
  return { id: c.id, stmt: db.prepare(sql).bind(...values) };
}
async function saveCandidate(db, raw, forcedId = '') {
  const { id, stmt } = buildUpsert(db, raw, forcedId);
  await stmt.run();
  const row = await db.prepare('SELECT * FROM candidates WHERE id=?').bind(id).first();
  return fromRow(row);
}
async function nextCandidateId(db) {
  const { results = [] } = await db.prepare('SELECT id FROM candidates').all();
  const max = results.reduce((m, r) => Math.max(m, Number(String(r.id).match(/\d+/)?.[0] || 0)), 0);
  return `C${String(max + 1).padStart(3, '0')}`;
}

// เตรียมฐานข้อมูลครั้งแรก: สร้างตาราง + ใส่ผู้สมัครตั้งต้น 8 ราย (ทำครั้งเดียว ไม่ทับข้อมูลเดิม)
let readyPromise = null;
function ensureReady(env) {
  if (!readyPromise) {
    readyPromise = initDatabase(env.DB).catch(error => { readyPromise = null; throw error; });
  }
  return readyPromise;
}
async function initDatabase(db) {
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  const seeded = await db.prepare("SELECT value FROM app_meta WHERE key='seeded'").first();
  if (seeded) return;
  const row = await db.prepare('SELECT COUNT(*) AS total FROM candidates').first();
  if (Number(row?.total || 0) === 0 && Array.isArray(SEED) && SEED.length) {
    await db.batch(SEED.map(item => buildUpsert(db, item, '', { ignoreExisting: true }).stmt));
  }
  await db.prepare("INSERT OR IGNORE INTO app_meta (key, value) VALUES ('seeded', '1')").run();
}

function allowedIp(request, env) {
  const raw = env.ALLOWED_IPS;
  // ใช้งานได้ทันทีโดยไม่ต้องตั้งค่า: ถ้าไม่ได้ตั้ง ALLOWED_IPS จะเปิดให้ทุกคนที่มี URL เข้าได้
  // ถ้าต้องการจำกัด IP ให้ตั้ง secret ALLOWED_IPS (คั่นหลาย IP ด้วยจุลภาค) แล้วระบบจะบังคับใช้ทั้งหน้าเว็บและ API
  if (!raw || !String(raw).trim()) return true;
  const host = new URL(request.url).hostname;
  if (['localhost', '127.0.0.1', '::1'].includes(host)) return true;
  const allowed = String(raw).split(',').map(s => s.trim()).filter(Boolean);
  const ip = request.headers.get('CF-Connecting-IP') || '';
  return Boolean(ip && allowed.includes(ip));
}
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
async function handleApi(request, env) {
  if (!env.DB) return json({ error: 'ยังไม่ได้เชื่อมต่อ Cloudflare D1 กรุณาตั้งค่า database_id และ binding DB ตาม README' }, 503);
  await ensureReady(env);
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  const method = request.method.toUpperCase();

  if (method === 'GET' && path === '/api/health') {
    try {
      const row = await env.DB.prepare('SELECT COUNT(*) AS total FROM candidates').first();
      return json({ ok: true, storage: 'cloudflare-d1', total: Number(row?.total || 0) });
    } catch (error) { return json({ error: 'ฐานข้อมูลยังไม่พร้อมใช้งาน', detail: error.message }, 503); }
  }
  if (!sameOrigin(request) && method !== 'GET') return json({ error: 'คำขอจากแหล่งที่มาไม่ถูกต้อง' }, 403);

  if (method === 'GET' && path === '/api/candidates') {
    const { results = [] } = await env.DB.prepare('SELECT * FROM candidates ORDER BY priority ASC, name COLLATE NOCASE ASC').all();
    return json(results.map(fromRow));
  }
  if (method === 'POST' && path === '/api/candidates') {
    const body = await request.json();
    // กันรหัสซ้ำเมื่อ HR สองคนเพิ่มผู้สมัครพร้อมกัน: ถ้ารหัสถูกใช้แล้วให้ออกรหัสใหม่ ไม่เขียนทับของเดิม
    let id = String(body?.id ?? '').trim();
    if (id && await env.DB.prepare('SELECT 1 AS x FROM candidates WHERE id=?').bind(id).first()) id = '';
    if (!id) id = await nextCandidateId(env.DB);
    return json(await saveCandidate(env.DB, body, id), 201);
  }
  if (method === 'POST' && path === '/api/import') {
    const body = await request.json();
    const items = Array.isArray(body?.candidates) ? body.candidates : [];
    if (!items.length || items.length > 200) return json({ error: 'ไฟล์สำรองต้องมีข้อมูลผู้สมัคร 1–200 รายการ' }, 400);
    // ตรวจทุกรายการก่อน แล้วบันทึกเป็นชุด (batch) เพื่อไม่ให้เกินจำนวนคำสั่งต่อคำขอของ Cloudflare
    const statements = items.map(item => buildUpsert(env.DB, item).stmt);
    for (let i = 0; i < statements.length; i += 25) await env.DB.batch(statements.slice(i, i + 25));
    return json({ imported: statements.length });
  }
  const match = path.match(/^\/api\/candidates\/([^/]+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    if (method === 'PUT') {
      const body = await request.json();
      return json(await saveCandidate(env.DB, body, id));
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM candidates WHERE id=?').bind(id).run();
      return json({ ok: true, id });
    }
  }
  return json({ error: 'ไม่พบ API ที่ร้องขอ' }, 404);
}

function withHeaders(response) {
  const res = new Response(response.body, response);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!allowedIp(request, env)) return withHeaders(json({ error: 'IP นี้ไม่ได้รับอนุญาตให้เข้าถึงระบบ (ตั้งค่าไว้ที่ ALLOWED_IPS)' }, 403));
    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'POST' || request.method === 'PUT') {
        const length = Number(request.headers.get('content-length') || 0);
        if (length > 1_000_000) return withHeaders(json({ error: 'ข้อมูลมีขนาดใหญ่เกินไป' }, 413));
      }
      try { return withHeaders(await handleApi(request, env)); }
      catch (error) { return withHeaders(json({ error: error?.message || 'เกิดข้อผิดพลาดในระบบ' }, 400)); }
    }
    return withHeaders(await env.ASSETS.fetch(request));
  }
};
