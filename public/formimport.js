// นำเข้าผู้สมัครจากไฟล์ CSV ของ Google Form (Sheet ที่ผูกกับฟอร์มรับสมัคร)
// ส่วนแปลงไฟล์ (parseFormCsv) เป็นฟังก์ชันล้วน ทดสอบได้โดยไม่ต้องมีหน้าเว็บ
(function (root) {
  const ROLE_DEFAULT = 'Junior Graphic Designer';

  // อ่าน CSV ตามมาตรฐาน: รองรับเครื่องหมายคำพูด ขึ้นบรรทัดใหม่ในช่อง และ BOM
  function parseCsv(text) {
    const src = String(text || '').replace(/^\ufeff/, '');
    const rows = []; let row = []; let cell = ''; let quoted = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(x => x.trim() !== '')) rows.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell);
    if (row.some(x => x.trim() !== '')) rows.push(row);
    return rows;
  }

  const clean = v => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
  const norm = v => clean(v).toLowerCase().replace(/\s+/g, ' ');

  // หัวคอลัมน์ใน Sheet = ชื่อคำถามในฟอร์ม จับคู่จากต้นข้อความ เพื่อให้ยังใช้ได้ถ้าแก้คำต่อท้ายเล็กน้อย
  const HEADERS = {
    timestamp: ['timestamp', 'ประทับเวลา'],
    name: ['ชื่อ-นามสกุล'],
    nickname: ['ชื่อเล่น'],
    mbti: ['mbti'],
    email: ['อีเมล'],
    education: ['วุฒิการศึกษา'],
    salary: ['เงินเดือน'],
    start: ['เริ่มงานได้'],
    portfolio: ['ลิงก์ resume', 'ลิงก์ resume/cv'],
    social: ['ช่องทางติดตามผลงาน'],
    programs: ['โปรแกรมที่ใช้ได้'],
    print: ['บอกขั้นตอน'],
    consent: ['ความยินยอม']
  };
  const LANGUAGE_PREFIX = 'ภาษาที่ใช้ทำงานได้';

  function findColumns(header) {
    const cols = { languages: [] };
    header.forEach((h, i) => {
      const n = norm(h);
      if (n.startsWith(LANGUAGE_PREFIX)) {
        const m = clean(h).match(/\[(.+)\]\s*$/);
        cols.languages.push({ index: i, language: m ? m[1].trim() : clean(h) });
        return;
      }
      for (const [key, prefixes] of Object.entries(HEADERS)) {
        if (cols[key] === undefined && prefixes.some(p => n.startsWith(p))) { cols[key] = i; break; }
      }
    });
    return cols;
  }

  function httpUrls(text) {
    const out = [];
    for (const token of String(text || '').split(/[\s,;]+/)) {
      if (!/^https?:\/\//i.test(token)) continue;
      try { const u = new URL(token); if (u.protocol === 'http:' || u.protocol === 'https:') out.push(u.href); } catch { /* ข้าม */ }
    }
    return [...new Set(out)];
  }
  const hostLabel = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'ลิงก์'; } };

  // แปลงทั้งไฟล์เป็นรายชื่อผู้สมัครที่พร้อมส่งเข้าระบบ + รายการที่ข้ามพร้อมเหตุผล
  function parseFormCsv(text) {
    const rows = parseCsv(text);
    if (rows.length < 2) return { error: 'ไม่พบข้อมูลในไฟล์ (ต้องมีแถวหัวคอลัมน์และอย่างน้อย 1 แถวคำตอบ)', candidates: [], skipped: [] };
    const cols = findColumns(rows[0]);
    if (cols.name === undefined || cols.email === undefined) {
      return { error: 'ไม่พบคอลัมน์ "ชื่อ-นามสกุล" หรือ "อีเมล" ไฟล์นี้อาจไม่ได้มาจาก Google Form ใบสมัครนี้ ให้ดาวน์โหลดจาก Sheet ที่ผูกกับฟอร์มด้วย ไฟล์ > ดาวน์โหลด > CSV', candidates: [], skipped: [] };
    }
    const candidates = []; const skipped = [];
    const cell = (r, key) => (cols[key] === undefined ? '' : clean(r[cols[key]]));
    rows.slice(1).forEach((r, k) => {
      const line = k + 2;
      const name = cell(r, 'name');
      if (!name) { skipped.push({ line, name: '', reason: 'ไม่มีชื่อ' }); return; }
      // ไม่นำเข้าคำตอบที่ไม่ได้ติ๊กยินยอม เพราะไม่มีฐานในการเก็บข้อมูล
      if (cols.consent !== undefined && !cell(r, 'consent')) { skipped.push({ line, name, reason: 'ไม่ได้ติ๊กยินยอมให้เก็บข้อมูล' }); return; }
      const links = [];
      for (const url of httpUrls(cell(r, 'portfolio'))) links.push({ type: 'portfolio', label: 'Resume/CV และ Portfolio', url });
      for (const url of httpUrls(cell(r, 'social'))) links.push({ type: 'social', label: hostLabel(url), url });
      const langs = cols.languages
        .map(({ index, language }) => [language, clean(r[index])])
        .filter(([, level]) => level && level !== 'ไม่ได้')
        .map(([language, level]) => `${language}=${level}`);
      const notes = [
        `นำเข้าจาก Google Form${cell(r, 'timestamp') ? ` (ส่งเมื่อ ${cell(r, 'timestamp')})` : ''}`,
        cell(r, 'start') && `เริ่มงานได้: ${cell(r, 'start')}`,
        cell(r, 'mbti') && `MBTI (ผู้สมัครกรอกเอง ไม่ใช้คัดเลือก): ${cell(r, 'mbti')}`,
        langs.length && `ภาษา: ${langs.join(', ')}`,
        cell(r, 'social') && `ช่องทางอื่น: ${cell(r, 'social')}`,
        cell(r, 'print') && `ขั้นตอนเตรียมและส่งไฟล์ให้โรงพิมพ์ (ผู้สมัครเขียน):\n${cell(r, 'print')}`
      ].filter(Boolean).join('\n');
      candidates.push({
        name,
        nickname: cell(r, 'nickname'),
        email: cell(r, 'email'),
        role: ROLE_DEFAULT,
        education: cell(r, 'education'),
        salary_expected: cell(r, 'salary').replace(/[,\s]/g, ''),
        skills: cell(r, 'programs').split(/\s*,\s*/).filter(Boolean),
        links,
        hr_notes: notes,
        _line: line
      });
    });
    return { candidates, skipped };
  }

  const api = { parseCsv, parseFormCsv };
  root.LekenFormImport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---- ส่วนหน้าจอ (ทำงานเฉพาะในเบราว์เซอร์) ----
  if (typeof document === 'undefined') return;
  const $$ = id => document.getElementById(id);
  const say = (message, isError) => (typeof showToast === 'function' ? showToast(message, isError) : alert(message));

  function summarize(counts) {
    const parts = Object.entries(counts).map(([reason, n]) => `${n} รายการ: ${reason}`);
    return parts.length ? `\nจะข้าม\n- ${parts.join('\n- ')}` : '';
  }
  function countReasons(list) {
    const out = {};
    list.forEach(s => { out[s.reason] = (out[s.reason] || 0) + 1; });
    return out;
  }

  async function importFormCsv(file) {
    try {
      const parsed = parseFormCsv(await file.text());
      if (parsed.error) throw new Error(parsed.error);
      const payload = parsed.candidates.slice(0, 200).map(({ _line, ...rest }) => rest);
      if (parsed.candidates.length > 200) throw new Error('ไฟล์มีผู้สมัครเกิน 200 รายการ กรุณาแบ่งนำเข้าเป็นหลายครั้ง');
      if (!payload.length) throw new Error(`ไม่มีผู้สมัครที่นำเข้าได้ในไฟล์${summarize(countReasons(parsed.skipped))}`);

      let created; let skipped = [...parsed.skipped];
      if (state.localMode) {
        const have = new Set(state.candidates.map(c => String(c.email || '').trim().toLowerCase()).filter(Boolean));
        let max = state.candidates.reduce((m, c) => Math.max(m, Number(String(c.id).match(/\d+/)?.[0] || 0)), 0);
        const fresh = [];
        payload.forEach(p => {
          const email = String(p.email).trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { skipped.push({ name: p.name, reason: 'อีเมลไม่ถูกต้อง' }); return; }
          if (have.has(email)) { skipped.push({ name: p.name, reason: 'อีเมลซ้ำกับผู้สมัครที่มีอยู่แล้ว' }); return; }
          have.add(email); max += 1;
          fresh.push({ ...p, email, id: `C${String(max).padStart(3, '0')}`, phone: '', status: 'รอตรวจผลงาน', priority: 99, strengths: [], experience: [], review_points: [], interview_questions: [], evaluation: {} });
        });
        if (!fresh.length) throw new Error(`ไม่มีผู้สมัครใหม่ให้นำเข้า${summarize(countReasons(skipped))}`);
        if (!confirm(`นำเข้าผู้สมัครใหม่ ${fresh.length} รายการ (โหมดในเครื่อง)?${summarize(countReasons(skipped))}`)) return;
        state.candidates.push(...fresh); saveLocal(); created = fresh.length;
      } else {
        const body = c => JSON.stringify({ candidates: payload, dryRun: c });
        const dry = await request('/api/import-form', { method: 'POST', body: body(true) });
        skipped = skipped.concat(dry.skipped);
        if (!dry.created) throw new Error(`ไม่มีผู้สมัครใหม่ให้นำเข้า${summarize(countReasons(skipped))}`);
        if (!confirm(`นำเข้าผู้สมัครใหม่ ${dry.created} รายการ? ระบบจะเพิ่มอย่างเดียว ไม่แก้หรือเขียนทับผู้สมัครเดิม${summarize(countReasons(skipped))}`)) return;
        const done = await request('/api/import-form', { method: 'POST', body: body(false) });
        created = done.created;
        state.candidates = await request('/api/candidates');
      }
      renderAll();
      say(`นำเข้าผู้สมัครใหม่ ${created} รายการแล้ว${skipped.length ? ` (ข้าม ${skipped.length})` : ''}`);
    } catch (error) {
      say(error.message || 'นำเข้าไฟล์ไม่สำเร็จ', true);
    } finally {
      $$('formCsvFile').value = '';
    }
  }

  $$('importFormCsv')?.addEventListener('click', () => $$('formCsvFile').click());
  // ปุ่มนำเข้าบางปุ่มถูกสร้างใหม่ทุกครั้งที่หน้าวาดซ้ำ จึงดักคลิกที่ document
  document.addEventListener('click', e => { if (e.target.closest('.js-import-form')) $$('formCsvFile').click(); });
  $$('formCsvFile')?.addEventListener('change', e => { const file = e.target.files?.[0]; if (file) importFormCsv(file); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
