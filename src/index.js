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
async function saveCandidate(db, raw, forcedId = '') {
  const c = normalizeCandidate(raw, forcedId);
  const columns = [
    'id','name','nickname','role','email','phone','salary_expected','salary_note','education','headline',
    'strengths_json','skills_json','summary','experience_json','links_json','hr_reason','review_points_json',
    'interview_questions_json','status','priority','evaluation_json','interview_date','interview_notes',
    'test_notes','hr_notes','source_url'
  ];
  const values = [
    c.id,c.name,c.nickname,c.role,c.email,c.phone,c.salary_expected,c.salary_note,c.education,c.headline,
    JSON.stringify(c.strengths),JSON.stringify(c.skills),c.summary,JSON.stringify(c.experience),JSON.stringify(c.links),
    c.hr_reason,JSON.stringify(c.review_points),JSON.stringify(c.interview_questions),c.status,c.priority,
    JSON.stringify(c.evaluation),c.interview_date,c.interview_notes,c.test_notes,c.hr_notes,c.source_url
  ];
  const updates = columns.slice(1).map(col => `${col}=excluded.${col}`).join(', ');
  const sql = `INSERT INTO candidates (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})
    ON CONFLICT(id) DO UPDATE SET ${updates}, updated_at=CURRENT_TIMESTAMP`;
  await db.prepare(sql).bind(...values).run();
  const row = await db.prepare('SELECT * FROM candidates WHERE id=?').bind(c.id).first();
  return fromRow(row);
}
function allowedIp(request, env) {
  const host = new URL(request.url).hostname;
  if (['localhost', '127.0.0.1', '::1'].includes(host)) return true;
  const raw = env.ALLOWED_IPS;
  // Production is closed by default: configure ALLOWED_IPS before deployment.
  if (!raw || !String(raw).trim()) return false;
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
    return json(await saveCandidate(env.DB, body), 201);
  }
  if (method === 'POST' && path === '/api/import') {
    const body = await request.json();
    const items = Array.isArray(body?.candidates) ? body.candidates : [];
    if (!items.length || items.length > 200) return json({ error: 'ไฟล์สำรองต้องมีข้อมูลผู้สมัคร 1–200 รายการ' }, 400);
    const saved = [];
    for (const item of items) saved.push(await saveCandidate(env.DB, item));
    return json({ imported: saved.length, candidates: saved });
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!allowedIp(request, env)) return json({ error: 'ระบบปิดการเข้าถึงไว้ก่อน กรุณาตั้งค่า ALLOWED_IPS เป็น Public IP ของเครือข่าย HR ที่ได้รับอนุญาตก่อนใช้งาน' }, 403);
    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'POST' || request.method === 'PUT') {
        const length = Number(request.headers.get('content-length') || 0);
        if (length > 1_000_000) return json({ error: 'ข้อมูลมีขนาดใหญ่เกินไป' }, 413);
      }
      try { return await handleApi(request, env); }
      catch (error) { return json({ error: error?.message || 'เกิดข้อผิดพลาดในระบบ' }, 400); }
    }
    return env.ASSETS.fetch(request);
  }
};
