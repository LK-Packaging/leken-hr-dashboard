// ชุดทดสอบ API: รันด้วย `npm test` (เริ่ม wrangler dev ชั่วคราวบนฐานข้อมูลเปล่า แล้วปิดเองเมื่อเสร็จ)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import '../public/formimport.js'; // ไฟล์ฝั่งหน้าเว็บ ลงทะเบียนตัวเองไว้ที่ globalThis.LekenFormImport
const { parseFormCsv } = globalThis.LekenFormImport;

const PORT = 8790 + Math.floor(Math.random() * 100);
const BASE = `http://127.0.0.1:${PORT}`;
const persist = mkdtempSync(join(tmpdir(), 'leken-test-'));
const seed = JSON.parse(readFileSync(new URL('../src/seed-data.json', import.meta.url), 'utf8'));
let server;

async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(BASE + path, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, data: await res.json().catch(() => null), headers: res.headers };
}

before(async () => {
  server = spawn('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1', '--persist-to', persist], { stdio: 'ignore', shell: process.platform === 'win32' });
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(BASE + '/api/health')).ok) return; } catch { /* รอเซิร์ฟเวอร์ */ }
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error('wrangler dev เริ่มทำงานไม่สำเร็จ');
});
after(() => { server?.kill('SIGTERM'); try { rmSync(persist, { recursive: true, force: true }); } catch { /* ignore */ } });

test('สร้างตารางและข้อมูลตั้งต้นให้เองครั้งแรก — ตรงกับ seed-data.json ทุกฟิลด์', async () => {
  const health = await api('/api/health');
  assert.equal(health.data.total, seed.length);
  const { data } = await api('/api/candidates');
  for (const s of seed) {
    const got = data.find(c => c.id === s.id);
    assert.ok(got, `ไม่พบ ${s.id}`);
    for (const key of Object.keys(s)) assert.deepEqual(got[key], s[key], `${s.id}.${key} ไม่ตรง`);
  }
});

test('ไม่เปิดเผย seed-data.json เป็นไฟล์สาธารณะ และมี security headers', async () => {
  const res = await fetch(BASE + '/seed-data.json');
  assert.equal(res.status, 404);
  const page = await fetch(BASE + '/');
  assert.match(page.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
  assert.match(page.headers.get('x-robots-tag'), /noindex/);
});

test('เพิ่มผู้สมัคร: รหัสซ้ำไม่เขียนทับของเดิม', async () => {
  const before = (await api('/api/candidates')).data.find(c => c.id === 'C001');
  const created = await api('/api/candidates', { method: 'POST', body: { id: 'C001', name: 'ผู้ทดสอบ' } });
  assert.equal(created.status, 201);
  assert.notEqual(created.data.id, 'C001');
  const after = (await api('/api/candidates')).data.find(c => c.id === 'C001');
  assert.deepEqual(after, before);
});

test('แก้ไขชนกัน: ส่ง version เก่าต้องได้ 409 พร้อมข้อมูลล่าสุด', async () => {
  const c = (await api('/api/candidates')).data[0];
  const ok = await api(`/api/candidates/${c.id}`, { method: 'PUT', body: { ...c, hr_notes: 'คนแรก' } });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.version, c.version + 1);
  const stale = await api(`/api/candidates/${c.id}`, { method: 'PUT', body: { ...c, hr_notes: 'คนที่สอง' } });
  assert.equal(stale.status, 409);
  assert.equal(stale.data.current.hr_notes, 'คนแรก');
});

test('ประวัติกิจกรรม: บันทึกการเปลี่ยนสถานะพร้อมชื่อผู้ใช้ และไม่เก็บค่าเบอร์/อีเมลลงประวัติ', async () => {
  const c = (await api('/api/candidates')).data[1];
  const actor = encodeURIComponent('คุณทดสอบ');
  const res = await api(`/api/candidates/${c.id}`, { method: 'PUT', headers: { 'X-Actor': actor }, body: { ...c, status: 'นัดสัมภาษณ์', phone: '099-999-9999' } });
  assert.equal(res.status, 200);
  assert.ok(res.data.status_changed_at);
  const log = (await api(`/api/candidates/${c.id}/activity`)).data;
  assert.ok(log.some(a => a.action === 'status' && a.detail.includes('→ นัดสัมภาษณ์') && a.actor === 'คุณทดสอบ'));
  assert.ok(!JSON.stringify(log).includes('099-999-9999'));
});

test('ถังขยะ: ลบแบบกู้คืนได้ → กู้คืน → ลบถาวรต้องผ่านถังขยะก่อน', async () => {
  const c = (await api('/api/candidates')).data[2];
  assert.equal((await api(`/api/candidates/${c.id}?permanent=1`, { method: 'DELETE' })).status, 409);
  assert.equal((await api(`/api/candidates/${c.id}`, { method: 'DELETE' })).status, 200);
  assert.ok(!(await api('/api/candidates')).data.some(x => x.id === c.id));
  assert.ok((await api('/api/trash')).data.some(x => x.id === c.id));
  assert.equal((await api(`/api/candidates/${c.id}`, { method: 'PUT', body: c })).status, 410);
  const restored = await api(`/api/candidates/${c.id}/restore`, { method: 'POST' });
  assert.equal(restored.status, 200);
  assert.equal(restored.data.name, c.name);
  await api(`/api/candidates/${c.id}`, { method: 'DELETE' });
  assert.equal((await api(`/api/candidates/${c.id}?permanent=1`, { method: 'DELETE' })).status, 200);
  assert.equal((await api(`/api/candidates/${c.id}/activity`)).data.length, 0);
});

test('นำเข้าไฟล์สำรองจำนวนมาก (batch) และตรวจรูปแบบข้อมูล', async () => {
  const items = Array.from({ length: 60 }, (_, i) => ({ id: `T${String(i).padStart(3, '0')}`, name: `คนที่ ${i}` }));
  const ok = await api('/api/import', { method: 'POST', body: { candidates: items } });
  assert.equal(ok.data.imported, 60);
  assert.equal((await api('/api/import', { method: 'POST', body: { candidates: [{ id: 'X1', name: '' }] } })).status, 400);
  assert.equal((await api('/api/import', { method: 'POST', body: { candidates: [{ id: 'X2', name: 'a', review_points: 'ไม่ใช่รายการ' }] } })).status, 400);
  assert.equal((await api('/api/candidates', { method: 'POST', body: { id: '../x', name: 'a' } })).data.id.startsWith('C'), true);
});

test('ป้องกันคำขอข้ามเว็บไซต์ (cross-origin) และ JSON เสีย', async () => {
  assert.equal((await api('/api/candidates', { method: 'POST', headers: { Origin: 'https://evil.example' }, body: { name: 'x' } })).status, 403);
  const res = await fetch(BASE + '/api/candidates', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad' });
  assert.equal(res.status, 400);
});

test('ตั้งค่าหน้าตา: ค่าเริ่มต้นว่าง, บันทึก/อ่านได้, คัดกรองค่าแปลกปลอม, ไม่กระทบข้อมูลผู้สมัคร', async () => {
  const before = (await api('/api/candidates')).data;
  const first = await api('/api/settings');
  assert.equal(first.status, 200);
  assert.equal(first.data.settings, null);

  const png = 'data:image/png;base64,iVBORw0KGgo=';
  const put = await api('/api/settings', { method: 'PUT', headers: { 'X-Actor': encodeURIComponent('ฝ่ายบุคคล') }, body: {
    preset: 'night', accent: '#AA3300', radius: 'round', density: 'roomy', fontScale: 'lg', marks: false, strip: true,
    brandName: 'LEKEN<script>', brandTag: 'ทีมสร้างสรรค์', heroTitle: 'หัวข้อทดสอบ', heroSub: 'ข้อความทดสอบ', logo: png } });
  assert.equal(put.status, 200);
  assert.equal(put.data.settings.preset, 'night');
  assert.equal(put.data.settings.accent, '#aa3300');
  assert.equal(put.data.settings.marks, false);
  assert.equal(put.data.settings.logo, png);

  const got = await api('/api/settings');
  assert.deepEqual(got.data.settings, put.data.settings);

  // ค่าไม่อยู่ในรายการ / โลโก้ที่ไม่ใช่รูป / ข้อความยาวเกิน → ถูกตัดหรือคืนค่าเริ่มต้น
  const bad = await api('/api/settings', { method: 'PUT', body: {
    preset: 'hacker', accent: 'red; background:url(x)', radius: 'x', density: 5, fontScale: null,
    brandName: 'ก'.repeat(500), logo: 'javascript:alert(1)' } });
  assert.equal(bad.status, 200);
  assert.equal(bad.data.settings.preset, 'proof');
  assert.equal(bad.data.settings.accent, '');
  assert.equal(bad.data.settings.radius, 'soft');
  assert.equal(bad.data.settings.logo, '');
  assert.equal(bad.data.settings.brandName.length, 24);
  const svgScript = await api('/api/settings', { method: 'PUT', body: { logo: 'data:text/html;base64,PHNjcmlwdD4=' } });
  assert.equal(svgScript.data.settings.logo, '');

  // ข้ามเว็บไซต์ถูกปฏิเสธ
  const cross = await fetch(BASE + '/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json', Origin: 'https://evil.example' }, body: '{}' });
  assert.ok(cross.status >= 400);

  // ข้อมูลผู้สมัครไม่เปลี่ยน
  const after = (await api('/api/candidates')).data;
  assert.deepEqual(after, before);
  // บันทึกการใช้งานไม่เก็บรูป/ค่าที่ไม่จำเป็น
  const log = (await api('/api/activity?limit=50')).data.find(a => a.action === 'settings');
  assert.ok(log); assert.ok(!/data:image/.test(log.detail));
});


// ---------- นำเข้าจาก Google Form (CSV) ----------
const FORM_HEADER = ['Timestamp', 'ชื่อ-นามสกุล', 'ชื่อเล่น', 'MBTI', 'อีเมล', 'วุฒิการศึกษาและคณะที่ศึกษา', 'เงินเดือนที่คาดหวัง (บาท/เดือน)', 'เริ่มงานได้เมื่อไหร่',
  'ลิงก์ Resume/CV และ Portfolio', 'ช่องทางติดตามผลงานอื่น ๆ (ถ้ามี)', 'โปรแกรมที่ใช้ได้', 'บอกขั้นตอนการเตรียมและส่งไฟล์ให้โรงพิมพ์',
  'ภาษาที่ใช้ทำงานได้ [ไทย]', 'ภาษาที่ใช้ทำงานได้ [อังกฤษ]', 'ภาษาที่ใช้ทำงานได้ [จีน]', 'ภาษาที่ใช้ทำงานได้ [ญี่ปุ่น]', 'ความยินยอม'];
const q = v => `"${String(v).replace(/"/g, '""')}"`;
const formRow = (o = {}) => [
  o.ts ?? '12/18/2026 14:00:00', o.name ?? 'ทดสอบ ใบสมัคร', o.nick ?? 'ทด', o.mbti ?? 'INTJ', o.email ?? 'form1@example.test', o.edu ?? 'ปวส. ออกแบบ',
  o.salary ?? '18,000', o.start ?? 'ทันที', o.link ?? 'https://example.test/cv', o.social ?? 'https://behance.net/abc IG: @abc',
  o.programs ?? 'Adobe Illustrator, Figma', o.print ?? '1. ตรวจสี\n2. แปลงเป็น CMYK, ใส่ bleed', o.th ?? 'คล่องมาก', o.en ?? 'พื้นฐาน', o.zh ?? 'ไม่ได้', o.ja ?? 'ไม่ได้',
  o.consent ?? 'ข้าพเจ้ายินยอมให้เก็บและใช้ข้อมูลตามที่ระบุ'
].map(q).join(',');
const csvOf = (...rows) => '\ufeff' + [FORM_HEADER.map(q).join(','), ...rows].join('\r\n');

test('แปลงไฟล์ CSV ของ Google Form: จับคู่คอลัมน์ ช่องหลายบรรทัด และข้ามคนที่ไม่ได้ยินยอม', () => {
  const out = parseFormCsv(csvOf(formRow(), formRow({ name: 'ไม่ยินยอม', email: 'no@example.test', consent: '' }), formRow({ name: '', email: 'x@example.test' })));
  assert.equal(out.candidates.length, 1);
  assert.deepEqual(out.skipped.map(s => s.reason).sort(), ['ไม่ได้ติ๊กยินยอมให้เก็บข้อมูล', 'ไม่มีชื่อ'].sort());
  const c = out.candidates[0];
  assert.equal(c.name, 'ทดสอบ ใบสมัคร'); assert.equal(c.nickname, 'ทด'); assert.equal(c.email, 'form1@example.test');
  assert.equal(c.salary_expected, '18000'); assert.equal(c.role, 'Junior Graphic Designer');
  assert.deepEqual(c.skills, ['Adobe Illustrator', 'Figma']);
  assert.deepEqual(c.links.map(l => [l.type, l.url]), [['portfolio', 'https://example.test/cv'], ['social', 'https://behance.net/abc']]);
  assert.match(c.hr_notes, /MBTI \(ผู้สมัครกรอกเอง ไม่ใช้คัดเลือก\): INTJ/);
  assert.match(c.hr_notes, /ภาษา: ไทย=คล่องมาก, อังกฤษ=พื้นฐาน$/m);
  assert.doesNotMatch(c.hr_notes, /จีน=|ญี่ปุ่น=/);
  assert.match(c.hr_notes, /1\. ตรวจสี\n2\. แปลงเป็น CMYK, ใส่ bleed/);
  assert.match(c.hr_notes, /IG: @abc/);
});

test('ไฟล์ที่ไม่ใช่ของฟอร์มนี้ หรือว่างเปล่า ถูกปฏิเสธด้วยข้อความที่อ่านเข้าใจ', () => {
  assert.match(parseFormCsv('a,b\r\n1,2').error, /ชื่อ-นามสกุล/);
  assert.match(parseFormCsv('').error, /ไม่พบข้อมูล/);
});

test('นำเข้าจากฟอร์ม: ตรวจก่อนไม่บันทึก เพิ่มใหม่อย่างเดียว ข้ามอีเมลซ้ำ และไม่เขียนทับผู้สมัครเดิม', async () => {
  const before = (await api('/api/candidates')).data;
  const seedEmail = seed.find(s => s.email)?.email;
  assert.ok(seedEmail, 'ต้องมีอีเมลในข้อมูลตั้งต้นอย่างน้อย 1 รายการเพื่อทดสอบการตรวจซ้ำ');
  const mk = (name, email) => ({ name, email, nickname: 'ท', education: 'ปวส.', salary_expected: '15000', skills: ['Figma'], links: [{ type: 'portfolio', label: 'ผลงาน', url: 'https://example.test/p' }, { type: 'portfolio', label: 'อันตราย', url: 'javascript:alert(1)' }], hr_notes: 'นำเข้าจาก Google Form' });
  const items = [mk('ใหม่หนึ่ง', 'new1@example.test'), mk('ใหม่หนึ่ง ซ้ำในไฟล์', 'NEW1@example.test'), mk('ซ้ำกับของเดิม', seedEmail.toUpperCase()), mk('อีเมลเสีย', 'not-an-email'), mk('ใหม่สอง', 'new2@example.test')];

  const dry = await api('/api/import-form', { method: 'POST', body: { candidates: items, dryRun: true } });
  assert.equal(dry.status, 200); assert.equal(dry.data.created, 2); assert.equal(dry.data.skipped.length, 3);
  assert.equal((await api('/api/candidates')).data.length, before.length, 'dryRun ต้องไม่บันทึกข้อมูล');
  assert.ok(!JSON.stringify(dry.data).includes('@'), 'คำตอบของระบบไม่ควรส่งอีเมลกลับมา');

  const real = await api('/api/import-form', { method: 'POST', body: { candidates: items } });
  assert.equal(real.data.created, 2);
  const after = (await api('/api/candidates')).data;
  assert.equal(after.length, before.length + 2);
  for (const old of before) assert.deepEqual(after.find(c => c.id === old.id), old, `${old.id} ถูกแก้ไข`);
  const added = after.filter(c => real.data.ids.includes(c.id));
  assert.equal(added.length, 2);
  assert.ok(added.every(c => /^C\d{3}$/.test(c.id) && c.status === 'รอตรวจผลงาน' && c.role === 'Junior Graphic Designer' && c.phone === ''));
  assert.deepEqual(added[0].links.map(l => l.url), ['https://example.test/p'], 'ลิงก์ที่ไม่ใช่ http/https ต้องถูกตัด');

  // นำเข้าไฟล์เดิมซ้ำ → ไม่เพิ่มอะไรอีก
  const again = await api('/api/import-form', { method: 'POST', body: { candidates: items } });
  assert.equal(again.data.created, 0);

  // ผู้สมัครที่อยู่ในถังขยะ ไม่ถูกนำเข้าซ้ำ
  const trashed = added[0];
  assert.equal((await api(`/api/candidates/${trashed.id}`, { method: 'DELETE' })).status, 200);
  const retry = await api('/api/import-form', { method: 'POST', body: { candidates: [mk('ซ้ำถังขยะ', trashed.email)] } });
  assert.equal(retry.data.created, 0); assert.match(retry.data.skipped[0].reason, /ถังขยะ/);

  // ประวัติการใช้งานไม่เก็บอีเมลหรือเบอร์โทร
  const log = (await api('/api/activity?limit=100')).data.filter(a => a.action === 'import');
  assert.ok(log.length >= 3);
  assert.ok(log.every(a => !/@|example\.test/.test(`${a.detail} ${a.candidate_name}`)));
});

test('นำเข้าจากฟอร์ม: จำนวนรายการผิดปกติและข้ามเว็บไซต์ถูกปฏิเสธ', async () => {
  assert.equal((await api('/api/import-form', { method: 'POST', body: { candidates: [] } })).status, 400);
  const many = Array.from({ length: 201 }, (_, i) => ({ name: `x${i}`, email: `x${i}@example.test` }));
  assert.equal((await api('/api/import-form', { method: 'POST', body: { candidates: many } })).status, 400);
  const cross = await fetch(BASE + '/api/import-form', { method: 'POST', headers: { 'content-type': 'application/json', Origin: 'https://evil.example' }, body: JSON.stringify({ candidates: [{ name: 'a', email: 'a@example.test' }] }) });
  assert.ok(cross.status >= 400);
});
