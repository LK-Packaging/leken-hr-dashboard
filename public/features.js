/* LEKEN HR — ฟีเจอร์เสริม (บอร์ดสถานะ, เปรียบเทียบ, ประวัติ, ปฏิทิน, ถังขยะ, พิมพ์สรุป)
   ทำงานร่วมกับ app.js (ใช้ state / request / changeStatus ฯลฯ ร่วมกัน) และไม่แก้ข้อมูลผู้สมัครเอง */

state.compare = new Set();
state.trash = [];

const STAGE_WARN_DAYS = 7;      // ค้างในขั้นตอนเดียวกันเกินกี่วันถึงเตือน
const RETENTION_DAYS = 180;     // ทบทวนข้อมูลผู้สมัครที่ "ไม่ผ่าน/สำรอง" และไม่ขยับเกินกี่วัน
const WATCHED_STAGES = ['รอตรวจผลงาน', 'คัดกรองเบื้องต้น', 'รอทดสอบงาน'];
const ACTION_ICONS = { create: '＋', status: '⇄', evaluation: '✧', interview: '◷', note: '✎', edit: '✎', delete: '⌫', restore: '↺', purge: '✕', import: '↑', settings: '⚙' };
const MAX_COMPARE = 3;

/* ---------- เวลา ---------- */
function parseDbTime(value) {
  if (!value) return null;
  const text = String(value);
  const date = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(text) ? text : text.replace(' ', 'T') + 'Z');
  return Number.isNaN(date.getTime()) ? null : date;
}
function daysSince(value) {
  const date = parseDbTime(value);
  return date ? Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000)) : 0;
}
function relTime(value) {
  const date = parseDbTime(value);
  if (!date) return '';
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return 'เมื่อสักครู่';
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ชั่วโมงที่แล้ว`;
  if (minutes < 43200) return `${Math.floor(minutes / 1440)} วันที่แล้ว`;
  return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}
function bangkokNowIso() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16); }
function addDaysIso(day, n) { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function formatInterview(value) {
  if (!value) return '';
  const [day, time = ''] = String(value).split('T');
  const date = new Date(day + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return value;
  return `${date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}${time ? ' ' + time.slice(0, 5) + ' น.' : ''}`;
}
const byPriority = (a, b) => (a.priority || 99) - (b.priority || 99);
const daysInStage = (c) => daysSince(c.status_changed_at || c.created_at || c.updated_at);

/* ---------- บอร์ดสถานะ ---------- */
function boardCard(c) {
  const d = daysInStage(c);
  const stale = d >= STAGE_WARN_DAYS && WATCHED_STAGES.includes(c.status);
  const score = averageScore(c);
  return `<article class="board-card" role="listitem" draggable="true" data-card="${esc(c.id)}">
    <div class="bc-top"><b>${esc(c.name)}</b><span class="bc-id">${esc(c.id)}</span></div>
    <div class="bc-role">${esc(c.role || '')}</div>
    <div class="bc-meta"><span class="age ${stale ? 'stale' : ''}">${d === 0 ? 'เข้าขั้นนี้วันนี้' : `${d} วันในขั้นนี้`}</span>${score ? `<span class="score-chip">${score.avg.toFixed(1)}/5</span>` : ''}</div>
    <div class="bc-actions"><button class="queue-action" data-open="${esc(c.id)}">เปิดดู</button><select class="status-select bc-move" style="--st:${STATUS_COLORS[c.status]}" data-move="${esc(c.id)}" aria-label="ย้าย ${esc(c.name)} ไปสถานะ">${statusOptions(c.status)}</select></div>
  </article>`;
}
function renderBoard() {
  const el = $('boardColumns');
  if (!el) return;
  el.innerHTML = STATUSES.map((status) => {
    const items = state.candidates.filter(c => c.status === status).sort(byPriority);
    return `<section class="board-col" style="--st:${STATUS_COLORS[status]}" data-col="${esc(status)}" aria-label="${esc(status)} ${items.length} คน">
      <header><b>${esc(status)}</b><span class="count">${items.length}</span></header>
      <div class="board-list" role="list">${items.map(boardCard).join('') || '<div class="board-empty">ยังไม่มีผู้สมัคร</div>'}</div>
    </section>`;
  }).join('');
}

/* ---------- ศูนย์ติดตาม (Action center) ---------- */
function buildActions() {
  const now = bangkokNowIso();
  const today = now.slice(0, 10);
  const tomorrow = addDaysIso(today, 1);
  const items = [];
  for (const c of state.candidates) {
    const iv = c.interview_date || '';
    if (iv) {
      const day = iv.slice(0, 10);
      if (day === today) items.push({ c, order: 1, tone: 'now', text: `นัดสัมภาษณ์วันนี้ ${iv.slice(11, 16)} น.` });
      else if (day === tomorrow) items.push({ c, order: 2, tone: 'soon', text: `นัดสัมภาษณ์พรุ่งนี้ ${iv.slice(11, 16)} น.` });
      else if (iv < now && c.status === 'นัดสัมภาษณ์' && !c.interview_notes) items.push({ c, order: 0, tone: 'late', text: `เลยวันนัด (${formatInterview(iv)}) แต่ยังไม่บันทึกผลสัมภาษณ์` });
    } else if (c.status === 'นัดสัมภาษณ์') {
      items.push({ c, order: 3, tone: 'warn', text: 'สถานะ “นัดสัมภาษณ์” แต่ยังไม่ระบุวันนัด' });
    }
    const d = daysInStage(c);
    if (d >= STAGE_WARN_DAYS && WATCHED_STAGES.includes(c.status)) items.push({ c, order: 4, tone: 'warn', text: `ค้างในสถานะ “${c.status}” มา ${d} วัน` });
  }
  return items.sort((a, b) => a.order - b.order);
}
function renderActions() {
  const el = $('actionList');
  if (!el) return;
  const items = buildActions();
  el.innerHTML = items.slice(0, 8).map(({ c, tone, text }) => `<button class="action-item ${tone}" data-open="${esc(c.id)}"><span class="action-dot"></span><span><b>${esc(c.name)}</b><small>${esc(text)}</small></span><span class="action-go">เปิดดู →</span></button>`).join('')
    + (items.length > 8 ? `<div class="small-muted action-more">และอีก ${items.length - 8} รายการ</div>` : '')
    || '<div class="link-empty">ไม่มีรายการเร่งด่วนในตอนนี้</div>';
}

/* ---------- ประวัติกิจกรรม ---------- */
function activityLine(a, withName) {
  const who = a.actor ? esc(a.actor) : '<span class="small-muted">ไม่ระบุชื่อ</span>';
  const name = withName && a.candidate_id !== '*' ? `<b>${esc(a.candidate_name || a.candidate_id)}</b> · ` : '';
  return `<div class="activity-item"><span class="activity-ico">${ACTION_ICONS[a.action] || '•'}</span><div><div class="activity-text">${name}${esc(a.detail)}</div><div class="activity-meta">${who} · ${esc(relTime(a.created_at))}</div></div></div>`;
}
let activityTimer = null;
function scheduleActivityRefresh() {
  clearTimeout(activityTimer);
  activityTimer = setTimeout(async () => {
    const el = $('activityFeed');
    if (!el) return;
    if (state.localMode) { el.innerHTML = '<div class="link-empty">ประวัติกิจกรรมใช้ได้เมื่อเชื่อมต่อฐานข้อมูล</div>'; return; }
    try {
      const list = await request('/api/activity?limit=8');
      el.innerHTML = list.map(a => activityLine(a, true)).join('') || '<div class="link-empty">ยังไม่มีกิจกรรม</div>';
    } catch { el.innerHTML = '<div class="link-empty">โหลดกิจกรรมไม่สำเร็จ</div>'; }
  }, 300);
}
async function loadHistoryTab(id) {
  const box = $('historyBox');
  if (!box) return;
  if (state.localMode) { box.innerHTML = '<div class="link-empty">ประวัติการแก้ไขใช้ได้เมื่อเชื่อมต่อฐานข้อมูล</div>'; return; }
  try {
    const list = await request(`/api/candidates/${encodeURIComponent(id)}/activity`);
    if (state.selectedId !== id || state.profileTab !== 'history') return;
    box.innerHTML = list.length ? `<div class="activity-list timeline">${list.map(a => activityLine(a, false)).join('')}</div>` : '<div class="link-empty">ยังไม่มีประวัติการแก้ไขของผู้สมัครรายนี้ (ระบบเริ่มบันทึกตั้งแต่เวอร์ชันนี้)</div>';
  } catch (error) { box.innerHTML = `<div class="link-empty">โหลดประวัติไม่สำเร็จ: ${esc(error.message)}</div>`; }
}

/* ---------- เปรียบเทียบผู้สมัคร ---------- */
function updateCompareBar() {
  for (const id of [...state.compare]) if (!candidateById(id)) state.compare.delete(id);
  $('compareCount').textContent = state.compare.size;
  $('compareBar').classList.toggle('hidden', state.compare.size === 0);
  $('openCompare').disabled = state.compare.size < 2;
}
function openCompare() {
  const list = [...state.compare].map(candidateById).filter(Boolean);
  if (list.length < 2) { showToast('เลือกอย่างน้อย 2 คนเพื่อเปรียบเทียบ', true); return; }
  const cell = (html) => `<td>${html}</td>`;
  const row = (label, render) => `<tr><th scope="row">${esc(label)}</th>${list.map(c => cell(render(c))).join('')}</tr>`;
  const tags = (arr) => (arr || []).length ? `<div class="tag-list">${arr.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : '<span class="small-muted">–</span>';
  const rubricRows = RUBRIC.map((r) => {
    const values = list.map(c => Number(c.evaluation?.[r.key])).map(v => (Number.isFinite(v) && v >= 1 && v <= 5 ? v : null));
    const max = Math.max(...values.filter(v => v !== null), 0);
    const comparable = values.filter(v => v !== null).length >= 2;
    return `<tr><th scope="row">${esc(r.label)}</th>${values.map(v => `<td class="${comparable && v === max ? 'best' : ''}">${v === null ? '<span class="small-muted">ยังไม่ประเมิน</span>' : `${v}/5`}</td>`).join('')}</tr>`;
  }).join('');
  $('compareBody').innerHTML = `<div class="compare-scroll"><table class="compare-table"><thead><tr><th></th>${list.map(c => `<th><div class="table-name">${esc(c.name)}</div><div class="table-sub">${esc(c.id)}</div></th>`).join('')}</tr></thead><tbody>
    ${row('ตำแหน่งที่สมัคร', c => esc(c.role || '–'))}
    ${row('สถานะ', c => `<span style="color:${STATUS_COLORS[c.status] || 'var(--muted)'}">■</span> ${esc(c.status)}`)}
    ${row('การศึกษา', c => esc(c.education || '–'))}
    ${row('เงินเดือนที่คาดหวัง', c => esc(c.salary_expected || '–'))}
    ${row('จุดเด่นจากใบสมัคร', c => esc(c.headline || '–'))}
    ${row('ประสบการณ์ที่ระบุ', c => (c.experience || []).length ? `<ul class="detail-list">${c.experience.map(e => `<li><b>${esc(e.company || '')}</b>${e.period ? ' · ' + esc(e.period) : ''}</li>`).join('')}</ul>` : '<span class="small-muted">–</span>')}
    ${row('ทักษะ / โปรแกรม', c => tags(c.skills))}
    ${row('ลิงก์ผลงาน', c => { const links = (c.links || []).filter(l => safeHttpUrl(l.url)); return links.length ? `<div class="mini-links">${links.map(renderLink).join('')}</div>` : '<span class="small-muted">ไม่มีลิงก์</span>'; })}
    ${row('นัดสัมภาษณ์', c => c.interview_date ? esc(formatInterview(c.interview_date)) : '<span class="small-muted">ยังไม่กำหนด</span>')}
    ${rubricRows}
    ${row('คะแนนเฉลี่ย (ที่ประเมินแล้ว)', c => { const s = averageScore(c); return s ? `<b>${s.avg.toFixed(1)}/5</b> <span class="small-muted">(${s.count}/${RUBRIC.length} เกณฑ์)</span>` : '<span class="small-muted">–</span>'; })}
  </tbody></table></div>`;
  $('compareDialog').showModal();
}

/* ---------- ปฏิทิน (.ics) ---------- */
function icsEscape(text) { return String(text || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,'); }
function icsStamp(date) { return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
function downloadIcs(id) {
  const c = candidateById(id);
  const match = c?.interview_date?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) { showToast('ยังไม่ได้ระบุวันและเวลานัด', true); return; }
  const [, y, mo, d, h, mi] = match.map(Number);
  const start = new Date(Date.UTC(y, mo - 1, d, h - 7, mi)); // เวลาไทย (UTC+7) ไม่มี DST
  const end = new Date(start.getTime() + 3600000);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LEKEN HR//TH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${c.id}-${icsStamp(start)}@leken-hr`, `DTSTAMP:${icsStamp(new Date())}`, `DTSTART:${icsStamp(start)}`, `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsEscape(`สัมภาษณ์งาน: ${c.name} (${c.role || ''})`)}`, `DESCRIPTION:${icsEscape(`รหัสผู้สมัคร ${c.id} · LEKEN HR`)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Interview reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  downloadFile(`Interview_${c.id}.ics`, lines.join('\r\n'), 'text/calendar;charset=utf-8');
}

/* ---------- พิมพ์สรุป ---------- */
function printProfile() {
  document.body.classList.add('print-profile');
  const cleanup = () => { document.body.classList.remove('print-profile'); window.removeEventListener('afterprint', cleanup); };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

/* ---------- ตรวจผู้สมัครซ้ำ ---------- */
function findDuplicate(candidate) {
  const digits = (v) => String(v || '').replace(/\D/g, '');
  const email = String(candidate.email || '').trim().toLowerCase();
  const phone = digits(candidate.phone);
  return state.candidates.find(c => c.id !== candidate.id && ((email && String(c.email || '').trim().toLowerCase() === email) || (phone.length >= 8 && digits(c.phone) === phone))) || null;
}

/* ---------- จัดการข้อมูล: ถังขยะ + ทบทวนข้อมูลเก่า ---------- */
async function loadTrash() {
  const list = $('trashList');
  if (!list) return;
  if (state.localMode) { state.trash = []; list.innerHTML = '<div class="link-empty">ถังขยะใช้ได้เมื่อเชื่อมต่อฐานข้อมูล</div>'; $('trashTotal').textContent = '0'; return; }
  try {
    state.trash = await request('/api/trash');
    renderTrash();
  } catch (error) { list.innerHTML = `<div class="link-empty">โหลดถังขยะไม่สำเร็จ: ${esc(error.message)}</div>`; }
}
function renderTrash() {
  $('trashTotal').textContent = state.trash.length;
  const badge = $('trashCount');
  badge.textContent = state.trash.length;
  badge.classList.toggle('hidden', !state.trash.length);
  $('trashList').innerHTML = state.trash.map(c => `<div class="trash-item"><div><b>${esc(c.name)}</b><small>${esc(c.id)} · ${esc(c.role || '')} · ลบเมื่อ ${esc(relTime(c.deleted_at))}</small></div><div class="row-actions"><button class="btn btn-soft" data-restore="${esc(c.id)}">กู้คืน</button><button class="danger-btn" data-purge="${esc(c.id)}">ลบถาวร</button></div></div>`).join('') || '<div class="link-empty">ถังขยะว่าง</div>';
}
function renderRetention() {
  const el = $('retentionList');
  if (!el) return;
  $('retentionDays').textContent = RETENTION_DAYS;
  const stale = state.candidates.filter(c => ['ไม่ผ่าน', 'สำรอง'].includes(c.status) && daysSince(c.updated_at || c.created_at) >= RETENTION_DAYS);
  el.innerHTML = stale.map(c => `<div class="trash-item"><div><b>${esc(c.name)}</b><small>${esc(c.id)} · ${esc(c.status)} · ไม่มีการอัปเดต ${daysSince(c.updated_at || c.created_at)} วัน</small></div><div class="row-actions"><button class="btn btn-soft" data-open="${esc(c.id)}">เปิดดู</button><button class="danger-btn" data-retire="${esc(c.id)}">ย้ายไปถังขยะ</button></div></div>`).join('') || '<div class="link-empty">ไม่มีรายการที่เข้าเกณฑ์ทบทวน</div>';
}
async function reloadCandidates() { state.candidates = await request('/api/candidates'); renderAll(); }
async function restoreCandidate(id) {
  try { await request(`/api/candidates/${encodeURIComponent(id)}/restore`, { method: 'POST' }); await reloadCandidates(); await loadTrash(); showToast('กู้คืนผู้สมัครแล้ว'); }
  catch (error) { showToast(error.message, true); }
}
async function purgeCandidate(id) {
  const c = state.trash.find(x => x.id === id);
  if (!confirm(`ลบถาวร ${c ? c.name : id} (${id})?\nข้อมูลและประวัติของรายนี้จะถูกลบทั้งหมด ย้อนกลับไม่ได้`)) return;
  try { await request(`/api/candidates/${encodeURIComponent(id)}?permanent=1`, { method: 'DELETE' }); await loadTrash(); showToast('ลบถาวรแล้ว'); }
  catch (error) { showToast(error.message, true); }
}
async function retireCandidate(id) {
  const c = candidateById(id);
  if (!c || !confirm(`ย้าย ${c.name} (${id}) ไปถังขยะ? กู้คืนได้จากหน้านี้`)) return;
  try { await persistDelete(id); state.candidates = state.candidates.filter(x => x.id !== id); renderAll(); await loadTrash(); showToast('ย้ายไปถังขยะแล้ว'); }
  catch (error) { showToast(error.message, true); }
}

function onViewChange(view) { if (view === 'data') loadTrash(); }

/* ---------- ศูนย์รวมการวาดหน้าเสริม ---------- */
function renderExtras() {
  renderBoard();
  renderActions();
  renderRetention();
  updateCompareBar();
  scheduleActivityRefresh();
  if (document.getElementById('view-data')?.classList.contains('active') && !state.localMode) loadTrash();
}

/* ---------- เหตุการณ์ ---------- */
$('boardColumns').addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) openProfile(open.dataset.open);
});
$('boardColumns').addEventListener('change', (e) => { const id = e.target.dataset.move; if (id) changeStatus(id, e.target.value); });
$('boardColumns').addEventListener('dragstart', (e) => {
  const card = e.target.closest('[data-card]');
  if (!card) return;
  e.dataTransfer.setData('text/plain', card.dataset.card);
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
});
$('boardColumns').addEventListener('dragend', () => {
  document.querySelectorAll('.dragging,.drop-target').forEach(el => el.classList.remove('dragging', 'drop-target'));
});
$('boardColumns').addEventListener('dragover', (e) => {
  const col = e.target.closest('.board-col');
  if (!col) return;
  e.preventDefault();
  document.querySelectorAll('.drop-target').forEach(el => { if (el !== col) el.classList.remove('drop-target'); });
  col.classList.add('drop-target');
});
$('boardColumns').addEventListener('drop', (e) => {
  const col = e.target.closest('.board-col');
  if (!col) return;
  e.preventDefault();
  col.classList.remove('drop-target');
  const id = e.dataTransfer.getData('text/plain');
  const c = candidateById(id);
  if (c && c.status !== col.dataset.col) changeStatus(id, col.dataset.col);
});

$('actionList').addEventListener('click', (e) => { const open = e.target.closest('[data-open]'); if (open) openProfile(open.dataset.open); });
$('candidateGrid').addEventListener('change', (e) => {
  const id = e.target.dataset.compare;
  if (!id) return;
  if (e.target.checked) {
    if (state.compare.size >= MAX_COMPARE) { e.target.checked = false; showToast(`เปรียบเทียบได้สูงสุด ${MAX_COMPARE} คน`, true); return; }
    state.compare.add(id);
  } else state.compare.delete(id);
  updateCompareBar();
});
$('openCompare').addEventListener('click', openCompare);
$('clearCompare').addEventListener('click', () => { state.compare.clear(); updateCompareBar(); renderCandidates(); });
$('closeCompare').addEventListener('click', () => $('compareDialog').close());
$('interviewList').addEventListener('click', (e) => { const ics = e.target.closest('[data-ics]'); if (ics) downloadIcs(ics.dataset.ics); });

$('exportCsv2').addEventListener('click', exportCsv);
$('backupJson2').addEventListener('click', backupJson);
$('importJson2').addEventListener('click', () => $('restoreFile').click());
$('trashList').addEventListener('click', (e) => {
  const restore = e.target.closest('[data-restore]');
  const purge = e.target.closest('[data-purge]');
  if (restore) restoreCandidate(restore.dataset.restore);
  if (purge) purgeCandidate(purge.dataset.purge);
});
$('retentionList').addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  const retire = e.target.closest('[data-retire]');
  if (open) openProfile(open.dataset.open);
  if (retire) retireCandidate(retire.dataset.retire);
});
$('actorName').value = getActor();
$('actorName').addEventListener('change', (e) => {
  try { localStorage.setItem('leken-hr-actor', e.target.value.trim().slice(0, 40)); showToast('บันทึกชื่อผู้ใช้งานแล้ว'); } catch { showToast('เบราว์เซอร์นี้ไม่อนุญาตให้เก็บชื่อ', true); }
});

/* คีย์ลัด: กด / เพื่อค้นหาผู้สมัคร */
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
  if (document.querySelector('dialog[open]')) return;
  e.preventDefault();
  setView('candidates');
  $('searchInput').focus();
});

/* รีเฟรชข้อมูลอัตโนมัติเมื่อมีคนอื่นแก้ไข (ตรวจทุก 45 วินาที เฉพาะตอนไม่ได้เปิดหน้าต่างแก้ไขอยู่) */
async function refreshData() {
  if (state.localMode || document.hidden) return;
  if (document.querySelector('dialog[open]')) return;
  try {
    const list = await request('/api/candidates');
    const sig = (arr) => arr.map(c => `${c.id}:${c.version}`).sort().join('|');
    if (sig(list) !== sig(state.candidates)) { state.candidates = list; renderAll(); }
  } catch { /* เงียบไว้ ลองใหม่รอบถัดไป */ }
}
setInterval(refreshData, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshData(); });

/* เริ่มต้น: วาดหน้าเสริมทันที (กันกรณีโหลดข้อมูลเสร็จก่อนไฟล์นี้) และโหลดจำนวนถังขยะเพื่อแสดงตัวเลขที่เมนู */
renderExtras();
setTimeout(() => { if (!state.localMode) loadTrash(); }, 900);
