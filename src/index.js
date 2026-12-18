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
  'CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
  `CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id TEXT NOT NULL,
    candidate_name TEXT DEFAULT '',
    action TEXT NOT NULL,
    detail TEXT DEFAULT '',
    actor TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  'CREATE INDEX IF NOT EXISTS idx_activity_candidate ON activity_log(candidate_id, id)'
];

// เวอร์ชัน 2 เพิ่มคอลัมน์ใหม่แบบ "เพิ่มอย่างเดียว" — ไม่แก้ไข ไม่ลบ ไม่ย้ายข้อมูลผู้สมัครเดิมแม้แต่แถวเดียว
const V2_COLUMNS = [
  ['version', 'INTEGER NOT NULL DEFAULT 0'],
  ['deleted_at', 'TEXT'],
  ['status_changed_at', 'TEXT']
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
const FIELD_LABELS = {
  name:'ชื่อ', nickname:'ชื่อเล่น', role:'ตำแหน่ง', email:'อีเมล', phone:'เบอร์โทร', salary_expected:'เงินเดือนที่คาดหวัง',
  salary_note:'หมายเหตุเงินเดือน', education:'การศึกษา', headline:'จุดเด่น', summary:'สรุป', hr_reason:'ข้อเสนอแนะ HR',
  source_url:'ลิงก์ต้นฉบับ', priority:'ลำดับตรวจ', strengths:'จุดแข็ง', skills:'ทักษะ', experience:'ประสบการณ์', links:'ลิงก์ผลงาน',
  review_points:'ประเด็นที่ควรตรวจ', interview_questions:'คำถามสัมภาษณ์'
};
const MAX_BODY = 1_000_000;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,48}$/;

// ตั้งค่าหน้าตาของระบบ (ธีม สี แบรนด์) เก็บในฐานข้อมูลเพื่อให้ทุกคนในทีมเห็นเหมือนกัน
const THEME_PRESETS = ['proof', 'night', 'film', 'kraft', 'lavender'];
const THEME_CHOICES = { radius: ['sharp', 'soft', 'round'], density: ['compact', 'normal', 'roomy'], fontScale: ['sm', 'md', 'lg'] };
const LOGO_PATTERN = /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/;
function sanitizeSettings(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
  const logo = typeof r.logo === 'string' && r.logo.length <= 150000 && LOGO_PATTERN.test(r.logo) ? r.logo : '';
  return {
    preset: pick(r.preset, THEME_PRESETS, 'proof'),
    accent: /^#[0-9a-fA-F]{6}$/.test(r.accent || '') ? r.accent.toLowerCase() : '',
    radius: pick(r.radius, THEME_CHOICES.radius, 'soft'),
    density: pick(r.density, THEME_CHOICES.density, 'normal'),
    fontScale: pick(r.fontScale, THEME_CHOICES.fontScale, 'md'),
    marks: r.marks !== false,
    strip: r.strip !== false,
    brandName: text(r.brandName, 24),
    brandTag: text(r.brandTag, 32),
    heroTitle: text(r.heroTitle, 60),
    heroSub: text(r.heroSub, 140),
    logo
  };
}

class HttpError extends Error {
  constructor(status, message, extra = {}) { super(message); this.status = status; this.extra = extra; }
}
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
  out.status_changed_at = row.status_changed_at || '';
  out.deleted_at = row.deleted_at || '';
  out.version = Number(row.version || 0);
  return out;
}
function normalizeCandidate(raw, forcedId = '') {
  const candidate = { id: forcedId || emptyToString(raw?.id).trim() };
  if (!ID_PATTERN.test(candidate.id)) throw new HttpError(400, 'ต้องมีรหัสผู้สมัครที่ถูกต้อง (ตัวอักษร ตัวเลข - _ ไม่เกิน 48 ตัว)');
  for (const f of STRING_FIELDS) candidate[f] = emptyToString(raw?.[f]);
  candidate.name = candidate.name.trim();
  candidate.role = candidate.role.trim() || 'Junior Graphic Designer';
  candidate.status = STATUSES.includes(candidate.status) ? candidate.status : 'รอตรวจผลงาน';
  candidate.priority = Math.max(1, Math.min(999, Number.parseInt(raw?.priority, 10) || 99));
  for (const f of JSON_FIELDS) {
    const value = raw?.[f];
    candidate[f] = value === undefined || value === null ? (f === 'evaluation' ? {} : []) : value;
  }
  if (!candidate.name) throw new HttpError(400, 'กรุณาระบุชื่อผู้สมัคร');
  const arrays = ['strengths', 'skills', 'experience', 'links', 'review_points', 'interview_questions'];
  if (arrays.some(f => !Array.isArray(candidate[f]))) throw new HttpError(400, 'รูปแบบข้อมูลทักษะ ประสบการณ์ ลิงก์ หรือรายการตรวจไม่ถูกต้อง');
  if (typeof candidate.evaluation !== 'object' || Array.isArray(candidate.evaluation)) throw new HttpError(400, 'รูปแบบผลประเมินไม่ถูกต้อง');
  return candidate;
}
const COLUMNS = [
  'id','name','nickname','role','email','phone','salary_expected','salary_note','education','headline',
  'strengths_json','skills_json','summary','experience_json','links_json','hr_reason','review_points_json',
  'interview_questions_json','status','priority','evaluation_json','interview_date','interview_notes',
  'test_notes','hr_notes','source_url'
];
function candidateValues(c) {
  return [
    c.id,c.name,c.nickname,c.role,c.email,c.phone,c.salary_expected,c.salary_note,c.education,c.headline,
    JSON.stringify(c.strengths),JSON.stringify(c.skills),c.summary,JSON.stringify(c.experience),JSON.stringify(c.links),
    c.hr_reason,JSON.stringify(c.review_points),JSON.stringify(c.interview_questions),c.status,c.priority,
    JSON.stringify(c.evaluation),c.interview_date,c.interview_notes,c.test_notes,c.hr_notes,c.source_url
  ];
}
// ใช้กับข้อมูลตั้งต้น (INSERT OR IGNORE) และการนำเข้าไฟล์สำรอง (upsert)
function buildUpsert(db, raw, forcedId = '', { ignoreExisting = false } = {}) {
  const c = normalizeCandidate(raw, forcedId);
  const values = candidateValues(c);
  const placeholders = COLUMNS.map(() => '?').join(', ');
  if (ignoreExisting) {
    return { id: c.id, stmt: db.prepare(`INSERT OR IGNORE INTO candidates (${COLUMNS.join(', ')}) VALUES (${placeholders})`).bind(...values) };
  }
  const updates = COLUMNS.slice(1).map(col => `${col}=excluded.${col}`).join(', ');
  const sql = `INSERT INTO candidates (${COLUMNS.join(', ')}) VALUES (${placeholders})
    ON CONFLICT(id) DO UPDATE SET ${updates}, version=candidates.version+1, deleted_at=NULL, updated_at=CURRENT_TIMESTAMP`;
  return { id: c.id, stmt: db.prepare(sql).bind(...values) };
}
async function nextCandidateId(db) {
  // นับรวมรายการในถังขยะด้วย เพื่อไม่ให้ออกรหัสซ้ำกับรายการที่ถูกลบ
  const { results = [] } = await db.prepare('SELECT id FROM candidates').all();
  const max = results.reduce((m, r) => Math.max(m, Number(String(r.id).match(/\d+/)?.[0] || 0)), 0);
  return `C${String(max + 1).padStart(3, '0')}`;
}
function cleanActor(request) {
  let value = request.headers.get('X-Actor') || '';
  try { value = decodeURIComponent(value); } catch { value = ''; }
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 40);
}
function logStatement(db, entry) {
  return db.prepare('INSERT INTO activity_log (candidate_id, candidate_name, action, detail, actor) VALUES (?, ?, ?, ?, ?)')
    .bind(entry.id, entry.name || '', entry.action, String(entry.detail || '').slice(0, 500), entry.actor || '');
}
async function writeLog(db, entries) {
  try { await db.batch(entries.map(e => logStatement(db, e))); } catch { /* ประวัติเป็นส่วนเสริม ไม่ทำให้การบันทึกหลักล้มเหลว */ }
}
function sameValue(a, b) { return JSON.stringify(a ?? null) === JSON.stringify(b ?? null); }
function describeChanges(oldC, newC) {
  const entries = [];
  if (oldC.status !== newC.status) entries.push({ action: 'status', detail: `${oldC.status} → ${newC.status}` });
  if (!sameValue(oldC.evaluation, newC.evaluation)) entries.push({ action: 'evaluation', detail: 'บันทึกผลประเมินทักษะ' });
  if (oldC.interview_date !== newC.interview_date || oldC.interview_notes !== newC.interview_notes || oldC.test_notes !== newC.test_notes) {
    const parts = [];
    if (oldC.interview_date !== newC.interview_date) parts.push('วันนัด');
    if (oldC.interview_notes !== newC.interview_notes) parts.push('ผลสัมภาษณ์');
    if (oldC.test_notes !== newC.test_notes) parts.push('ผลทดสอบ');
    entries.push({ action: 'interview', detail: `อัปเดต: ${parts.join(', ')}` });
  }
  if (oldC.hr_notes !== newC.hr_notes) entries.push({ action: 'note', detail: 'แก้ไขบันทึกภายใน HR' });
  const changed = Object.keys(FIELD_LABELS).filter(k => !sameValue(oldC[k], newC[k]));
  if (changed.length) entries.push({ action: 'edit', detail: `แก้ไขข้อมูล: ${changed.map(k => FIELD_LABELS[k]).join(', ')}` });
  return entries;
}

async function createCandidate(db, raw, actor) {
  let id = String(raw?.id ?? '').trim();
  // กันรหัสซ้ำเมื่อ HR สองคนเพิ่มผู้สมัครพร้อมกัน: ถ้ารหัสถูกใช้แล้วให้ออกรหัสใหม่ ไม่เขียนทับของเดิม
  if (!ID_PATTERN.test(id) || await db.prepare('SELECT 1 AS x FROM candidates WHERE id=?').bind(id).first()) id = await nextCandidateId(db);
  for (let attempt = 0; attempt < 3; attempt++) {
    const c = normalizeCandidate(raw, id);
    try {
      await db.prepare(`INSERT INTO candidates (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`).bind(...candidateValues(c)).run();
      await writeLog(db, [{ id: c.id, name: c.name, action: 'create', detail: 'เพิ่มผู้สมัครใหม่', actor }]);
      return fromRow(await db.prepare('SELECT * FROM candidates WHERE id=?').bind(c.id).first());
    } catch (error) {
      if (!/UNIQUE|constraint/i.test(String(error?.message))) throw error;
      id = await nextCandidateId(db);
    }
  }
  throw new HttpError(409, 'ไม่สามารถออกรหัสผู้สมัครใหม่ได้ กรุณาลองอีกครั้ง');
}

async function updateCandidate(db, raw, id, actor) {
  const oldRow = await db.prepare('SELECT * FROM candidates WHERE id=?').bind(id).first();
  if (!oldRow) return { created: true, candidate: await createCandidate(db, { ...raw, id }, actor) };
  if (oldRow.deleted_at) throw new HttpError(410, 'ผู้สมัครรายนี้อยู่ในถังขยะ กรุณากู้คืนก่อนแก้ไข');
  const oldVersion = Number(oldRow.version || 0);
  const expected = Number.isInteger(raw?.version) ? raw.version : null;
  if (expected !== null && expected !== oldVersion) {
    throw new HttpError(409, 'มีผู้ใช้งานคนอื่นแก้ไขข้อมูลนี้ไปก่อนแล้ว', { current: fromRow(oldRow) });
  }
  const c = normalizeCandidate(raw, id);
  const statusChanged = c.status !== oldRow.status;
  const values = candidateValues(c).slice(1);
  const sets = COLUMNS.slice(1).map(col => `${col}=?`).join(', ');
  const sql = `UPDATE candidates SET ${sets}, version=version+1, updated_at=CURRENT_TIMESTAMP${statusChanged ? ', status_changed_at=CURRENT_TIMESTAMP' : ''}
    WHERE id=? AND version=? AND deleted_at IS NULL`;
  const result = await db.prepare(sql).bind(...values, id, oldVersion).run();
  if (!result?.meta?.changes) {
    const latest = await db.prepare('SELECT * FROM candidates WHERE id=?').bind(id).first();
    throw new HttpError(409, 'มีผู้ใช้งานคนอื่นแก้ไขข้อมูลนี้ไปก่อนแล้ว', { current: fromRow(latest) });
  }
  const fresh = fromRow(await db.prepare('SELECT * FROM candidates WHERE id=?').bind(id).first());
  const changes = describeChanges(fromRow(oldRow), fresh);
  if (changes.length) await writeLog(db, changes.map(e => ({ ...e, id, name: fresh.name, actor })));
  return { created: false, candidate: fresh };
}

// เตรียมฐานข้อมูลครั้งแรก: สร้างตาราง + อัปเกรดโครงสร้าง + ใส่ผู้สมัครตั้งต้น 8 ราย (ทำครั้งเดียว ไม่ทับข้อมูลเดิม)
let readyPromise = null;
function ensureReady(env) {
  if (!readyPromise) {
    readyPromise = initDatabase(env.DB).catch(error => { readyPromise = null; throw error; });
  }
  return readyPromise;
}
async function initDatabase(db) {
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  const info = await db.prepare('PRAGMA table_info(candidates)').all();
  const existing = new Set((info.results || []).map(r => r.name));
  for (const [name, definition] of V2_COLUMNS) {
    if (existing.has(name)) continue;
    try { await db.prepare(`ALTER TABLE candidates ADD COLUMN ${name} ${definition}`).run(); }
    catch (error) { if (!/duplicate column/i.test(String(error?.message))) throw error; }
  }
  await db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('schema_version', '2')").run();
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
async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, 'ข้อมูลมีขนาดใหญ่เกินไป');
  try { return JSON.parse(text || '{}'); } catch { throw new HttpError(400, 'รูปแบบข้อมูล JSON ไม่ถูกต้อง'); }
}

// นำเข้าผู้สมัครจากไฟล์ CSV ของ Google Form: "เพิ่มใหม่อย่างเดียว" ไม่เขียนทับรายการเดิม และข้ามคนที่อีเมลซ้ำ
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK_TYPES = ['portfolio', 'video', 'resume', 'social'];
function cleanFormLinks(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const l of value.slice(0, 10)) {
    let url = '';
    try { const u = new URL(String(l?.url ?? '').trim()); if (u.protocol === 'http:' || u.protocol === 'https:') url = u.href; } catch { /* ข้ามลิงก์ที่ไม่ถูกต้อง */ }
    if (!url) continue;
    out.push({ type: LINK_TYPES.includes(l?.type) ? l.type : 'portfolio', label: emptyToString(l?.label).slice(0, 60) || 'ลิงก์', url, note: '' });
  }
  return out;
}
async function importFormApplicants(db, items, dryRun, actor) {
  const { results = [] } = await db.prepare('SELECT id, email, deleted_at FROM candidates').all();
  const known = new Map();
  let maxId = 0;
  for (const r of results) {
    maxId = Math.max(maxId, Number(String(r.id).match(/\d+/)?.[0] || 0));
    const e = String(r.email || '').trim().toLowerCase();
    if (e && known.get(e) !== 'active') known.set(e, r.deleted_at ? 'trash' : 'active');
  }
  const skipped = [];
  const accepted = [];
  items.forEach((raw, index) => {
    const name = emptyToString(raw?.name).trim();
    const email = emptyToString(raw?.email).trim().toLowerCase();
    const skip = reason => skipped.push({ index, name: name.slice(0, 60), reason });
    if (!name) return skip('ไม่มีชื่อ');
    if (!EMAIL_PATTERN.test(email) || email.length > 120) return skip('อีเมลไม่ถูกต้อง');
    const seen = known.get(email);
    if (seen === 'active') return skip('อีเมลซ้ำกับผู้สมัครที่มีอยู่แล้ว');
    if (seen === 'trash') return skip('อีเมลซ้ำกับรายการในถังขยะ (กู้คืนได้ที่จัดการข้อมูล)');
    if (seen === 'batch') return skip('อีเมลซ้ำกันในไฟล์เดียวกัน');
    try {
      const skills = Array.isArray(raw?.skills) ? raw.skills.slice(0, 30).map(x => emptyToString(x).trim().slice(0, 80)).filter(Boolean) : [];
      const candidate = normalizeCandidate({
        name, nickname: emptyToString(raw?.nickname).trim().slice(0, 60), email,
        education: emptyToString(raw?.education).trim().slice(0, 300),
        salary_expected: emptyToString(raw?.salary_expected).trim().slice(0, 40),
        hr_notes: emptyToString(raw?.hr_notes),
        skills, links: cleanFormLinks(raw?.links)
      }, `C${String(maxId + accepted.length + 1).padStart(3, '0')}`);
      known.set(email, 'batch');
      accepted.push(candidate);
    } catch (error) { skip(error instanceof HttpError ? error.message : 'ข้อมูลไม่ถูกต้อง'); }
  });
  if (!dryRun && accepted.length) {
    const placeholders = COLUMNS.map(() => '?').join(', ');
    const statements = accepted.map(c => db.prepare(`INSERT INTO candidates (${COLUMNS.join(', ')}) VALUES (${placeholders})`).bind(...candidateValues(c)));
    try { for (let i = 0; i < statements.length; i += 25) await db.batch(statements.slice(i, i + 25)); }
    catch (error) {
      if (/UNIQUE|constraint/i.test(String(error?.message))) throw new HttpError(409, 'มีคนนำเข้าข้อมูลพร้อมกัน กรุณาลองอีกครั้ง');
      throw error;
    }
    // ประวัติเก็บเฉพาะรหัส ชื่อ และจำนวน ไม่เก็บอีเมลหรือเบอร์โทร
    const entries = accepted.map(c => ({ id: c.id, name: c.name, action: 'import', detail: 'นำเข้าจาก Google Form', actor }));
    entries.push({ id: '*', action: 'import', detail: `นำเข้าจาก Google Form เพิ่ม ${accepted.length} รายการ ข้าม ${skipped.length} รายการ`, actor });
    for (let i = 0; i < entries.length; i += 25) await writeLog(db, entries.slice(i, i + 25));
  }
  return { dryRun, created: accepted.length, skipped, ids: dryRun ? [] : accepted.map(c => c.id) };
}

async function handleApi(request, env) {
  if (!env.DB) return json({ error: 'ยังไม่ได้เชื่อมต่อ Cloudflare D1 กรุณาตรวจสอบ binding DB ใน wrangler.toml' }, 503);
  await ensureReady(env);
  const db = env.DB;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  const method = request.method.toUpperCase();
  const actor = cleanActor(request);

  if (method === 'GET' && path === '/api/health') {
    const active = await db.prepare('SELECT COUNT(*) AS total FROM candidates WHERE deleted_at IS NULL').first();
    const trash = await db.prepare('SELECT COUNT(*) AS total FROM candidates WHERE deleted_at IS NOT NULL').first();
    return json({ ok: true, storage: 'cloudflare-d1', schema: 2, total: Number(active?.total || 0), trash: Number(trash?.total || 0) });
  }
  if (!sameOrigin(request) && method !== 'GET') throw new HttpError(403, 'คำขอจากแหล่งที่มาไม่ถูกต้อง');

  if (method === 'GET' && path === '/api/candidates') {
    const { results = [] } = await db.prepare('SELECT * FROM candidates WHERE deleted_at IS NULL ORDER BY priority ASC, name COLLATE NOCASE ASC').all();
    return json(results.map(fromRow));
  }
  if (method === 'POST' && path === '/api/candidates') {
    return json(await createCandidate(db, await readJson(request), actor), 201);
  }
  if (method === 'POST' && path === '/api/import') {
    const body = await readJson(request);
    const items = Array.isArray(body?.candidates) ? body.candidates : [];
    if (!items.length || items.length > 200) throw new HttpError(400, 'ไฟล์สำรองต้องมีข้อมูลผู้สมัคร 1–200 รายการ');
    // ตรวจทุกรายการก่อน แล้วบันทึกเป็นชุด (batch) เพื่อไม่ให้เกินจำนวนคำสั่งต่อคำขอของ Cloudflare
    const statements = items.map(item => buildUpsert(db, item).stmt);
    for (let i = 0; i < statements.length; i += 25) await db.batch(statements.slice(i, i + 25));
    await writeLog(db, [{ id: '*', action: 'import', detail: `นำเข้า/อัปเดตจากไฟล์สำรอง ${statements.length} รายการ`, actor }]);
    return json({ imported: statements.length });
  }
  if (method === 'POST' && path === '/api/import-form') {
    const body = await readJson(request);
    const items = Array.isArray(body?.candidates) ? body.candidates : [];
    if (!items.length || items.length > 200) throw new HttpError(400, 'ไฟล์ต้องมีผู้สมัคร 1–200 รายการต่อครั้ง');
    return json(await importFormApplicants(db, items, body?.dryRun === true, actor));
  }
  if (method === 'GET' && path === '/api/trash') {
    const { results = [] } = await db.prepare('SELECT * FROM candidates WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC').all();
    return json(results.map(fromRow));
  }
  if (method === 'GET' && path === '/api/activity') {
    const limit = Math.max(1, Math.min(200, Number.parseInt(url.searchParams.get('limit'), 10) || 30));
    const { results = [] } = await db.prepare('SELECT id, candidate_id, candidate_name, action, detail, actor, created_at FROM activity_log ORDER BY id DESC LIMIT ?').bind(limit).all();
    return json(results);
  }

  if (path === '/api/settings' && method === 'GET') {
    const row = await db.prepare("SELECT value FROM app_meta WHERE key='settings'").first();
    return json({ settings: row ? sanitizeSettings(safeParse(row.value, {})) : null });
  }
  if (path === '/api/settings' && method === 'PUT') {
    const body = await readJson(request);
    const settings = sanitizeSettings(body?.settings ?? body);
    await db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('settings', ?)").bind(JSON.stringify(settings)).run();
    await writeLog(db, [{ id: '*', action: 'settings', detail: 'ปรับแต่งหน้าตาระบบ', actor }]);
    return json({ settings });
  }

  let match = path.match(/^\/api\/candidates\/([^/]+)\/activity$/);
  if (match && method === 'GET') {
    const id = decodeURIComponent(match[1]);
    const { results = [] } = await db.prepare('SELECT id, candidate_id, candidate_name, action, detail, actor, created_at FROM activity_log WHERE candidate_id=? ORDER BY id DESC LIMIT 200').bind(id).all();
    return json(results);
  }
  match = path.match(/^\/api\/candidates\/([^/]+)\/restore$/);
  if (match && method === 'POST') {
    const id = decodeURIComponent(match[1]);
    const result = await db.prepare('UPDATE candidates SET deleted_at=NULL, version=version+1, updated_at=CURRENT_TIMESTAMP WHERE id=? AND deleted_at IS NOT NULL').bind(id).run();
    if (!result?.meta?.changes) throw new HttpError(404, 'ไม่พบผู้สมัครในถังขยะ');
    const row = fromRow(await db.prepare('SELECT * FROM candidates WHERE id=?').bind(id).first());
    await writeLog(db, [{ id, name: row.name, action: 'restore', detail: 'กู้คืนจากถังขยะ', actor }]);
    return json(row);
  }
  match = path.match(/^\/api\/candidates\/([^/]+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    if (method === 'PUT') {
      const { candidate } = await updateCandidate(db, await readJson(request), id, actor);
      return json(candidate);
    }
    if (method === 'DELETE') {
      const row = await db.prepare('SELECT id, name, deleted_at FROM candidates WHERE id=?').bind(id).first();
      if (!row) throw new HttpError(404, 'ไม่พบผู้สมัคร');
      if (url.searchParams.get('permanent') === '1') {
        if (!row.deleted_at) throw new HttpError(409, 'ต้องย้ายไปถังขยะก่อน จึงจะลบถาวรได้');
        await db.batch([
          db.prepare('DELETE FROM candidates WHERE id=? AND deleted_at IS NOT NULL').bind(id),
          db.prepare('DELETE FROM activity_log WHERE candidate_id=?').bind(id)
        ]);
        await writeLog(db, [{ id: '*', name: '', action: 'purge', detail: `ลบถาวรรหัส ${id} (ข้อมูลและประวัติรายบุคคลถูกลบแล้ว)`, actor }]);
        return json({ ok: true, id, permanent: true });
      }
      if (!row.deleted_at) {
        await db.prepare('UPDATE candidates SET deleted_at=CURRENT_TIMESTAMP, version=version+1 WHERE id=? AND deleted_at IS NULL').bind(id).run();
        await writeLog(db, [{ id, name: row.name, action: 'delete', detail: 'ย้ายไปถังขยะ (กู้คืนได้)', actor }]);
      }
      return json({ ok: true, id });
    }
  }
  throw new HttpError(404, 'ไม่พบ API ที่ร้องขอ');
}

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
function withHeaders(response) {
  const res = new Response(response.body, response);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'no-referrer');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Content-Security-Policy', CSP);
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return res;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!allowedIp(request, env)) return withHeaders(json({ error: 'IP นี้ไม่ได้รับอนุญาตให้เข้าถึงระบบ (ตั้งค่าไว้ที่ ALLOWED_IPS)' }, 403));
    if (url.pathname.startsWith('/api/')) {
      try { return withHeaders(await handleApi(request, env)); }
      catch (error) {
        const status = error instanceof HttpError ? error.status : 500;
        if (!(error instanceof HttpError)) console.error(error);
        const message = error instanceof HttpError ? error.message : 'เกิดข้อผิดพลาดในระบบ กรุณาลองอีกครั้ง';
        return withHeaders(json({ error: message, ...(error instanceof HttpError ? error.extra : {}) }, status));
      }
    }
    return withHeaders(await env.ASSETS.fetch(request));
  }
};
