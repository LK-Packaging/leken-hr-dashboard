const STATUSES = ['รอตรวจผลงาน','คัดกรองเบื้องต้น','นัดสัมภาษณ์','รอทดสอบงาน','ผ่านการคัดเลือก','สำรอง','ไม่ผ่าน'];
const STATUS_COLORS = {'รอตรวจผลงาน':'var(--st-0)','คัดกรองเบื้องต้น':'var(--st-1)','นัดสัมภาษณ์':'var(--st-2)','รอทดสอบงาน':'var(--st-3)','ผ่านการคัดเลือก':'var(--st-4)','สำรอง':'var(--st-5)','ไม่ผ่าน':'var(--st-6)'};
const RUBRIC = [
  {key:'graphic',label:'ทักษะงานกราฟิก',hint:'Layout, Typography, สี และคุณภาพไฟล์'},
  {key:'print',label:'ความเข้าใจงานพิมพ์',hint:'ขนาดจริง ระยะตัดตก สี และไฟล์ส่งผลิต'},
  {key:'packaging',label:'ความเข้าใจบรรจุภัณฑ์',hint:'การวาง Artwork บนซอง กล่อง หรือฉลาก'},
  {key:'communication',label:'การสื่อสารและรับ Feedback',hint:'รับ Brief อธิบายงาน และประสานงาน'},
  {key:'learning',label:'การเรียนรู้และแก้ปัญหา',hint:'การปรับตัวและพัฒนางานตามคำแนะนำ'}
];
const state = { candidates: [], localMode: false, view: 'dashboard', selectedId: null, profileTab: 'overview', search: '', statusFilter: '', sort: 'priority' };
const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const initials = (name) => [...String(name || '?').trim()][0] || '?';
const safeHttpUrl = (value) => { try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const averageScore = (c) => { const vals = RUBRIC.map(r => Number(c.evaluation?.[r.key])).filter(v => Number.isFinite(v) && v >= 1 && v <= 5); return vals.length ? {avg: vals.reduce((a,b)=>a+b,0)/vals.length, count: vals.length} : null; };
const linkLabel = (type) => ({portfolio:'▧',video:'▷',resume:'▤',social:'↗'})[type] || '↗';
function showToast(message, error = false) { const t = $('toast'); t.textContent = message; t.classList.toggle('error', error); t.classList.add('show'); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => t.classList.remove('show'), 2900); }
function setConnection(online, detail = '') {
  $('connectionDot').classList.toggle('online', online);
  $('connectionTitle').textContent = online ? 'Cloudflare D1 พร้อมใช้งาน' : 'โหมดในเครื่อง';
  $('connectionSub').textContent = online ? detail || 'บันทึกข้อมูลถาวรบน Cloudflare' : 'บันทึกเฉพาะเบราว์เซอร์นี้';
}
function getActor() { try { return localStorage.getItem('leken-hr-actor') || ''; } catch { return ''; } }
async function request(path, options = {}) {
  const headers = { ...(options.body ? {'content-type':'application/json'} : {}), 'X-Actor': encodeURIComponent(getActor()), ...(options.headers || {}) };
  const response = await fetch(path, { cache: 'no-store', ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const err = new Error(data.error || `HTTP ${response.status}`); err.status = response.status; err.data = data; throw err; }
  return data;
}
// ผู้ใช้อื่นแก้ข้อมูลรายเดียวกันไปก่อน (HTTP 409): ดึงข้อมูลล่าสุดเข้าระบบ แต่ไม่ล้างสิ่งที่กำลังพิมพ์ ให้ผู้ใช้ตรวจแล้วกดบันทึกอีกครั้ง
function handleSaveError(error, id) {
  if (error?.status === 409 && error.data?.current) {
    const current = error.data.current;
    const i = state.candidates.findIndex(c => c.id === (current.id || id));
    if (i >= 0) Object.assign(state.candidates[i], current);
    renderAll();
    showToast('มีคนอื่นแก้ข้อมูลรายนี้ไปก่อน ระบบดึงข้อมูลล่าสุดแล้ว กรุณาตรวจสอบ แล้วกดบันทึกอีกครั้ง', true);
    return;
  }
  showToast(error?.message || 'บันทึกไม่สำเร็จ', true);
}
function saveLocal() { localStorage.setItem('leken-hr-candidates-v1', JSON.stringify(state.candidates)); }
async function init() {
  try {
    const health = await request('/api/health');
    const candidates = await request('/api/candidates');
    state.candidates = candidates;
    state.localMode = false;
    setConnection(true, `${health.total} รายการในฐานข้อมูล`);
  } catch (error) {
    state.localMode = true;
    const cached = localStorage.getItem('leken-hr-candidates-v1');
    if (cached) {
      try { state.candidates = JSON.parse(cached); } catch { state.candidates = []; }
    } else {
      state.candidates = [];
    }
    setConnection(false);
    $('privacyAlert').classList.remove('dismissed');
    showToast('เชื่อมต่อฐานข้อมูลไม่ได้: ข้อมูลจะเก็บในเบราว์เซอร์นี้เท่านั้น (ลองรีเฟรชหน้า)', true);
  }
  renderAll();
}
async function persistCreate(candidate) {
  if (state.localMode) { state.candidates.push(candidate); saveLocal(); return candidate; }
  return await request('/api/candidates', {method:'POST', body:JSON.stringify(candidate)});
}
async function persistUpdate(id, candidate) {
  if (state.localMode) { const i=state.candidates.findIndex(c=>c.id===id); if(i>=0) state.candidates[i]=candidate; saveLocal(); return candidate; }
  return await request(`/api/candidates/${encodeURIComponent(id)}`, {method:'PUT', body:JSON.stringify(candidate)});
}
async function persistDelete(id) {
  if (state.localMode) { state.candidates=state.candidates.filter(c=>c.id!==id); saveLocal(); return; }
  await request(`/api/candidates/${encodeURIComponent(id)}`, {method:'DELETE'});
}
function candidateById(id) { return state.candidates.find(c => c.id === id); }
function statusOptions(selected = '') { return STATUSES.map(s => `<option value="${esc(s)}" ${s===selected?'selected':''}>${esc(s)}</option>`).join(''); }
function renderAll() { renderDashboard(); renderCandidates(); renderInterviews(); renderReports(); $('navCount').textContent=state.candidates.length; $('candidateTotal').textContent=state.candidates.length; $('heroTotal').textContent=String(state.candidates.length); if(typeof renderExtras==='function') renderExtras(); }
function renderDashboard() {
  const list=state.candidates;
  const inInterview=list.filter(c=>['นัดสัมภาษณ์','รอทดสอบงาน'].includes(c.status)).length;
  const reviewed=list.filter(c=>averageScore(c)).length;
  const work=list.filter(c=>(c.links||[]).some(l=>['portfolio','video','social'].includes(l.type))).length;
  const stats=[['มีลิงก์ผลงาน',`${work} คน`],['สัมภาษณ์หรือทดสอบ',`${inInterview} คน`],['เริ่มประเมินแล้ว',`${reviewed} คน`]];
  $('statsGrid').innerHTML=stats.map(s=>`<div class="stat-card"><div class="stat-text"><small>${s[0]}</small><strong>${s[1]}</strong></div></div>`).join('');
  const sorted=[...list].sort((a,b)=>(a.priority||99)-(b.priority||99));
  $('queueList').innerHTML=sorted.slice(0,6).map((c,i)=>`<div class="queue-item"><div class="queue-rank">${i+1}</div><div><div class="queue-name">${esc(c.name)}</div><div class="queue-meta">${esc(c.headline||c.role||'')} · ${esc(c.id)}</div></div><button class="queue-action" data-open="${esc(c.id)}">เปิดดู →</button></div>`).join('') || '<div class="link-empty">ยังไม่มีข้อมูลผู้สมัคร</div>';
  renderPressStrip(list);
  renderTodo();
}
function renderTodo() {
  const el=$('todoList'); if(!el) return;
  const count=name=>state.candidates.filter(c=>c.status===name).length;
  const row=(text,button,attrs,primary,extra='')=>`<div class="todo-row${primary?' todo-main':''}"><div class="todo-text">${text}</div><button type="button" class="btn ${primary?'btn-primary':'btn-soft'} ${extra}" ${attrs}>${button}</button></div>`;
  const wait=count('รอตรวจผลงาน'), iv=count('นัดสัมภาษณ์'), test=count('รอทดสอบงาน');
  const rows=[];
  if(wait) rows.push(row(`<b>${wait} คน</b> รอตรวจผลงาน`,'เริ่มตรวจ','data-status-go="รอตรวจผลงาน"',true));
  if(iv) rows.push(row(`<b>${iv} คน</b> นัดสัมภาษณ์`,'ดูรายชื่อ','data-status-go="นัดสัมภาษณ์"',!wait));
  if(test) rows.push(row(`<b>${test} คน</b> รอทดสอบงาน`,'ดูรายชื่อ','data-status-go="รอทดสอบงาน"',false));
  if(!rows.length) rows.push(`<div class="todo-row"><div class="todo-text">ไม่มีผู้สมัครที่รอตรวจในตอนนี้</div></div>`);
  rows.push(row('มีใบสมัครใหม่จาก Google Form','นำเข้า CSV','',false,'js-import-form'));
  el.innerHTML=rows.join('');
}
function renderPressStrip(list) {
  const strip=$('pressStrip'), legend=$('pressLegend'); if(!strip||!legend) return;
  const counts=STATUSES.map(name=>({name,count:list.filter(c=>c.status===name).length}));
  strip.innerHTML=counts.map(s=>`<button type="button" class="patch ${s.count?'':'zero'}" style="--st:${STATUS_COLORS[s.name]};--n:${s.count||1}" data-status-go="${esc(s.name)}" aria-label="${esc(s.name)} ${s.count} คน — ดูรายชื่อ"></button>`).join('');
  legend.innerHTML=counts.map(s=>`<button type="button" class="legend-item ${s.count?'':'zero'}" style="--st:${STATUS_COLORS[s.name]}" data-status-go="${esc(s.name)}" aria-label="${esc(s.name)} ${s.count} คน — ดูรายชื่อ"><span class="legend-name"><i></i>${esc(s.name)}</span><span class="legend-count">${s.count}</span></button>`).join('');
}
function goStatus(name) {
  state.statusFilter=name; $('statusFilter').value=name; setView('candidates'); renderCandidates();
}
function renderLink(link) {
  const url=safeHttpUrl(link.url); if(!url) return '';
  const cls= ['video','resume','social'].includes(link.type)?link.type:'portfolio';
  return `<a class="work-link ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(link.note||link.label||'')}"><span class="work-ico">${linkLabel(link.type)}</span><b>${esc(link.label||'เปิดผลงาน')}</b><span class="external-arrow">↗</span></a>`;
}
function renderCandidates() {
  const term=state.search.trim().toLowerCase();
  let list=state.candidates.filter(c=>{
    const text=[c.id,c.name,c.nickname,c.role,c.email,c.phone,c.headline,c.summary,...(c.skills||[]),...(c.strengths||[])].join(' ').toLowerCase();
    return (!term||text.includes(term))&&(!state.statusFilter||c.status===state.statusFilter);
  });
  if(state.sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'th'));
  else if(state.sort==='score') list.sort((a,b)=>(averageScore(b)?.avg||0)-(averageScore(a)?.avg||0));
  else if(state.sort==='updated') list.sort((a,b)=>String(b.updated_at||'').localeCompare(String(a.updated_at||'')));
  else list.sort((a,b)=>(a.priority||99)-(b.priority||99));
  const money=v=>{const t=String(v||'').trim();return /^\d+$/.test(t)?`${Number(t).toLocaleString('th-TH')} บาท`:t;};
  $('candidateGrid').innerHTML=list.map(c=>{
    const score=averageScore(c); const links=(c.links||[]).filter(l=>safeHttpUrl(l.url));
    const stc=STATUS_COLORS[c.status]||'var(--st-5)';
    const first=links.find(l=>l.type==='portfolio')||links[0];
    const line2=c.headline||c.education||'';
    return `<article class="candidate-row" style="--st:${stc}">
      <div class="row-person"><div class="avatar">${esc(initials(c.name))}</div><div class="person-info"><h3>${esc(c.name)}</h3><p class="row-sub">${esc(c.role||'')} · ${esc(c.id)}</p>${line2?`<p class="row-line">${esc(line2)}</p>`:''}</div></div>
      <div class="row-fact"><small>เงินเดือนที่คาดหวัง</small><b>${esc(money(c.salary_expected)||'–')}</b></div>
      <div class="row-work">${first?renderLink(first)+(links.length>1?`<span class="more-links">+${links.length-1}</span>`:''):'<span class="link-empty">ยังไม่มีลิงก์ผลงาน</span>'}</div>
      <div class="row-controls"><select class="status-select" style="--st:${stc}" data-status="${esc(c.id)}" aria-label="เปลี่ยนสถานะ ${esc(c.name)}">${statusOptions(c.status)}</select><label class="compare-check"><input type="checkbox" data-compare="${esc(c.id)}" ${state.compare?.has(c.id)?'checked':''}> เทียบ</label></div>
      <div class="row-end">${score?`<span class="score-chip">${score.avg.toFixed(1)}/5</span>`:''}<button class="profile-btn" data-open="${esc(c.id)}">ดู / ประเมิน</button></div>
    </article>`;
  }).join('');
  $('emptyState').classList.toggle('hidden',list.length!==0);
}
function renderInterviews() {
  const list=[...state.candidates].sort((a,b)=>String(a.interview_date||'9999').localeCompare(String(b.interview_date||'9999')));
  $('interviewList').innerHTML=`<table class="data-table"><thead><tr><th>ผู้สมัคร</th><th>สถานะ</th><th>วันนัด</th><th>ผลทดสอบ / บันทึก</th><th></th></tr></thead><tbody>${list.map(c=>`<tr><td><div class="table-name">${esc(c.name)}</div><div class="table-sub">${esc(c.id)} · ${esc(c.role)}</div></td><td><span style="color:${STATUS_COLORS[c.status]||'var(--muted)'}">■</span> ${esc(c.status)}</td><td>${c.interview_date?esc(c.interview_date):'<span class="small-muted">–</span>'}</td><td>${esc((c.test_notes||c.interview_notes||'').slice(0,90))||'<span class="small-muted">–</span>'}</td><td class="row-actions"><button class="queue-action" data-open="${esc(c.id)}">เปิดบันทึก</button>${c.interview_date?`<button class="queue-action" data-ics="${esc(c.id)}" aria-label="เพิ่มนัดของ ${esc(c.name)} ลงปฏิทิน">+ ปฏิทิน</button>`:''}</td></tr>`).join('')}</tbody></table>`;
}
function renderReports() {
  $('reportTable').innerHTML=`<table class="data-table"><thead><tr><th>ผู้สมัคร</th>${RUBRIC.map(r=>`<th>${esc(r.label)}</th>`).join('')}<th>เฉลี่ย</th></tr></thead><tbody>${state.candidates.slice().sort((a,b)=>(a.priority||99)-(b.priority||99)).map(c=>{const score=averageScore(c);return `<tr><td><div class="table-name">${esc(c.name)}</div><div class="table-sub">${esc(c.id)}</div></td>${RUBRIC.map(r=>`<td>${c.evaluation?.[r.key]?`${esc(c.evaluation[r.key])}/5`:'–'}</td>`).join('')}<td><b>${score?score.avg.toFixed(1):'–'}</b></td></tr>`}).join('')}</tbody></table>`;
}
function setView(view) {
  document.body.dataset.view=view;
  state.view=view;
  document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===`view-${view}`));
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.view===view));
  $('pageTitle').textContent=({dashboard:'ภาพรวมผู้สมัคร',candidates:'ผู้สมัครทั้งหมด',board:'บอร์ดสถานะ',interviews:'สัมภาษณ์และทดสอบงาน',reports:'สรุปการประเมิน',data:'จัดการข้อมูล'})[view]||'LEKEN HR';
  document.querySelectorAll('.nav-item').forEach(el=>{ if(el.dataset.view===view) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current'); });
  $('sidebar').classList.remove('open');
  if(typeof onViewChange==='function') onViewChange(view);
}
function openProfile(id, tab='overview') {
  const c=candidateById(id); if(!c)return;
  state.selectedId=id; state.profileTab=tab;
  $('profileKicker').textContent=c.id;
  $('profileName').textContent=c.name;
  $('profileRole').textContent=c.role||'';
  renderProfileBody();
  $('profileDialog').showModal();
}
function renderProfileBody() {
  const c=candidateById(state.selectedId); if(!c)return;
  const links=(c.links||[]).filter(l=>safeHttpUrl(l.url));
  const score=averageScore(c);
  const top=`<div class="profile-toolbar"><select class="status-select" id="profileStatus">${statusOptions(c.status)}</select><div class="profile-actions"><button class="btn btn-soft" id="printProfile">พิมพ์สรุป</button>${c.interview_date?'<button class="btn btn-soft" id="icsCurrent">+ ปฏิทิน</button>':''}<button class="btn btn-soft" id="editCurrent">แก้ไขข้อมูล</button><button class="danger-btn" id="deleteCurrent">ย้ายไปถังขยะ</button></div></div>
    <div class="profile-tabs"><button class="profile-tab ${state.profileTab==='overview'?'active':''}" data-profile-tab="overview">ข้อมูลและผลงาน</button><button class="profile-tab ${state.profileTab==='evaluation'?'active':''}" data-profile-tab="evaluation">ประเมินทักษะ</button><button class="profile-tab ${state.profileTab==='interview'?'active':''}" data-profile-tab="interview">สัมภาษณ์ / ทดสอบ</button><button class="profile-tab ${state.profileTab==='history'?'active':''}" data-profile-tab="history">ประวัติ</button></div>`;
  let body='';
  if(state.profileTab==='overview') {
    body=`<div class="profile-content">
      <div class="profile-top-grid"><div class="detail-card"><h3>จุดเด่นจากข้อมูลใบสมัคร</h3><p>${esc(c.headline||'')}</p><p>${esc(c.summary||'')}</p>${c.education?`<p><b>การศึกษา:</b> ${esc(c.education)}</p>`:''}${c.salary_expected?`<p><b>เงินเดือนที่คาดหวัง:</b> ${esc(c.salary_expected)} ${esc(c.salary_note||'')}</p>`:''}<div class="tag-list" style="margin:10px 0 0">${(c.strengths||[]).map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div></div>
      <div class="detail-card"><h3>ข้อมูลติดต่อ</h3>${c.email?`<p><b>อีเมล:</b> ${esc(c.email)}</p>`:''}${c.phone?`<p><b>โทร:</b> ${esc(c.phone)}</p>`:''}${c.nickname?`<p><b>ชื่อเล่น:</b> ${esc(c.nickname)}</p>`:''}${c.source_url?`<a class="source-link" href="${esc(safeHttpUrl(c.source_url))}" target="_blank" rel="noopener noreferrer">เปิดอีเมลสมัครงานต้นฉบับ ↗</a>`:''}</div></div>
      ${(c.experience||[]).length?`<h3 class="profile-section-title">ประสบการณ์และผลงานที่ระบุ</h3><div class="detail-card history-list">${c.experience.map(e=>`<div class="history-item"><b>${esc(e.company||'')}</b>${e.period?`<small>${esc(e.period)}</small>`:''}<p>${esc(e.details||'')}</p></div>`).join('')}</div>`:''}
      ${(c.skills||[]).length?`<h3 class="profile-section-title">ทักษะและโปรแกรม</h3><div class="tag-list">${c.skills.map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div>`:''}
      <h3 class="profile-section-title">Portfolio / Resume / Video</h3><div class="profile-link-grid">${links.map(renderLink).join('')||'<span class="link-empty">ยังไม่มีลิงก์ผลงาน</span>'}</div>
      <h3 class="profile-section-title">ข้อเสนอแนะสำหรับ HR</h3><div class="detail-card"><p>${esc(c.hr_reason||'ยังไม่มีข้อเสนอแนะ')}</p>${(c.review_points||[]).length?`<ul class="detail-list">${c.review_points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>
      ${(c.interview_questions||[]).length?`<h3 class="profile-section-title">คำถามที่แนะนำในการสัมภาษณ์</h3><div class="detail-card"><ul class="detail-list">${c.interview_questions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
    </div>`;
  } else if(state.profileTab==='evaluation') {
    body=`<div class="profile-content"><div class="score-summary"><div><b>คะแนนประเมินเฉลี่ย</b><div class="small-muted">คำนวณจากเกณฑ์ที่ให้คะแนนแล้ว ${score?`${score.count} จาก ${RUBRIC.length} เกณฑ์`:''}</div></div><strong>${score?score.avg.toFixed(1):'–'}<small style="font-size:13px">/5</small></strong></div><div class="score-grid">${RUBRIC.map(r=>`<div class="score-field"><label>${esc(r.label)}</label><p>${esc(r.hint)}</p><select data-score="${r.key}"><option value="">ยังไม่ประเมิน</option>${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(c.evaluation?.[r.key])===n?'selected':''}>${n} / 5</option>`).join('')}</select></div>`).join('')}</div><p class="evaluation-note">เกณฑ์คะแนน: 1 = ต้องพัฒนาอย่างมาก · 3 = ทำได้ตามเกณฑ์ · 5 = แข็งแรงมาก ควรให้คะแนนจากผลงาน แบบทดสอบ หรือคำตอบสัมภาษณ์ที่ตรวจสอบได้เท่านั้น</p><div class="input-group"><label>หมายเหตุประกอบการให้คะแนน</label><textarea id="evaluationNotes" rows="3" placeholder="อธิบายหลักฐานที่ใช้ประเมิน...">${esc(c.hr_notes||'')}</textarea></div><div class="dialog-actions" style="position:static;padding:12px 0 0"><button class="btn btn-primary" id="saveEvaluation">บันทึกผลประเมิน</button></div></div>`;
  } else if(state.profileTab==='history') {
    body=`<div class="profile-content" id="historyBox"><div class="small-muted">กำลังโหลดประวัติ...</div></div>`;
  } else {
    body=`<div class="profile-content"><div class="input-group"><label>วันที่ / เวลานัดสัมภาษณ์</label><input id="interviewDate" type="datetime-local" value="${esc(c.interview_date||'')}"></div><div class="input-group"><label>บันทึกผลสัมภาษณ์</label><textarea id="interviewNotes" rows="5" placeholder="บันทึกคำตอบ จุดแข็ง ข้อสังเกต และประเด็นที่ต้องติดตาม...">${esc(c.interview_notes||'')}</textarea></div><div class="input-group"><label>ผลแบบทดสอบงาน</label><textarea id="testNotes" rows="5" placeholder="โจทย์ที่ให้ เวลาในการทำ คุณภาพงาน ความถูกต้อง และข้อเสนอแนะ...">${esc(c.test_notes||'')}</textarea></div><div class="input-group"><label>บันทึกภายใน HR</label><textarea id="hrNotes" rows="3" placeholder="หมายเหตุเพิ่มเติม...">${esc(c.hr_notes||'')}</textarea></div><div class="dialog-actions" style="position:static;padding:12px 0 0"><button class="btn btn-primary" id="saveInterview">บันทึกการสัมภาษณ์และทดสอบ</button></div></div>`;
  }
  $('profileBody').innerHTML=top+body;
  if(state.profileTab==='history' && typeof loadHistoryTab==='function') loadHistoryTab(c.id);
}
function openEditor(candidate = null) {
  $('candidateForm').reset();
  $('editorTitle').textContent=candidate?'แก้ไขข้อมูลผู้สมัคร':'เพิ่มผู้สมัครใหม่';
  $('fId').value=candidate?.id||'';
  $('fName').value=candidate?.name||''; $('fRole').value=candidate?.role||'Junior Graphic Designer';
  $('fEmail').value=candidate?.email||''; $('fPhone').value=candidate?.phone||''; $('fNickname').value=candidate?.nickname||'';
  $('fSalary').value=candidate?.salary_expected||''; $('fEducation').value=candidate?.education||'';
  $('fHeadline').value=candidate?.headline||''; $('fSummary').value=candidate?.summary||'';
  $('fSkills').value=(candidate?.skills||[]).join(', ');
  $('fExperience').value=(candidate?.experience||[]).map(e=>[e.company,e.period,e.details].filter(Boolean).join(' | ')).join('\n');
  $('fLinks').value=(candidate?.links||[]).map(l=>[l.type,l.label,l.url].join(' | ')).join('\n');
  $('fReason').value=candidate?.hr_reason||''; $('fReview').value=(candidate?.review_points||[]).join('\n');
  $('fQuestions').value=(candidate?.interview_questions||[]).join('\n'); $('fStatus').innerHTML=statusOptions(candidate?.status||'รอตรวจผลงาน');
  $('fPriority').value=candidate?.priority||99; $('fSource').value=candidate?.source_url||'';
  $('editorDialog').showModal();
}
function lines(value) { return String(value||'').split('\n').map(x=>x.trim()).filter(Boolean); }
function parseForm() {
  const oldId=$('fId').value;
  const skills=$('fSkills').value.split(/[\n,，]/).map(x=>x.trim()).filter(Boolean);
  const experience=lines($('fExperience').value).map(line=>{const [company='',period='',details='']=line.split('|').map(x=>x.trim());return {company,period,details};});
  const links=lines($('fLinks').value).map(line=>{const [type='',label='',url='']=line.split('|').map(x=>x.trim());const clean=safeHttpUrl(url);if(!type||!label||!clean)throw new Error(`ลิงก์ไม่ถูกต้อง: ${line}`);if(!['portfolio','video','resume','social'].includes(type))throw new Error('ประเภทลิงก์ต้องเป็น portfolio, video, resume หรือ social');return {type,label,url:clean};});
  const maxId=state.candidates.reduce((m,c)=>Math.max(m,Number(String(c.id).match(/\d+/)?.[0]||0)),0);
  const id=oldId||`C${String(maxId+1).padStart(3,'0')}`;
  const old=candidateById(id)||{};
  return {...old,id,name:$('fName').value.trim(),nickname:$('fNickname').value.trim(),role:$('fRole').value.trim()||'Junior Graphic Designer',email:$('fEmail').value.trim(),phone:$('fPhone').value.trim(),salary_expected:$('fSalary').value.trim(),education:$('fEducation').value.trim(),headline:$('fHeadline').value.trim(),summary:$('fSummary').value.trim(),skills,strengths:old.strengths||skills.slice(0,4),experience,links,hr_reason:$('fReason').value.trim(),review_points:lines($('fReview').value),interview_questions:lines($('fQuestions').value),status:$('fStatus').value,priority:Number($('fPriority').value)||99,source_url:safeHttpUrl($('fSource').value),evaluation:old.evaluation||{graphic:null,print:null,packaging:null,communication:null,learning:null},interview_date:old.interview_date||'',interview_notes:old.interview_notes||'',test_notes:old.test_notes||'',hr_notes:old.hr_notes||''};
}
async function handleFormSubmit(event) {
  event.preventDefault();
  try {
    const candidate=parseForm();
    const existing=Boolean($('fId').value);
    const duplicate=!existing&&typeof findDuplicate==='function'?findDuplicate(candidate):null;
    if(duplicate&&!confirm(`อีเมลหรือเบอร์โทรนี้ตรงกับ ${duplicate.name} (${duplicate.id}) ที่มีอยู่แล้ว ต้องการเพิ่มเป็นผู้สมัครใหม่ซ้ำหรือไม่?`))return;
    const saved=existing?await persistUpdate(candidate.id,candidate):await persistCreate(candidate);
    const index=state.candidates.findIndex(c=>c.id===saved.id);
    if(index>=0)state.candidates[index]=saved;else state.candidates.push(saved);
    $('editorDialog').close(); renderAll(); showToast(existing?'บันทึกการแก้ไขแล้ว':'เพิ่มผู้สมัครแล้ว');
    if(state.selectedId===saved.id&&$('profileDialog').open){$('profileName').textContent=saved.name;renderProfileBody();}
  } catch(error) { handleSaveError(error,$('fId').value); }
}
async function changeStatus(id,status) {
  const c=candidateById(id); if(!c)return;
  const updated={...c,status};
  try { const saved=await persistUpdate(id,updated); Object.assign(c,saved); renderAll(); if(state.selectedId===id&&$('profileDialog').open)renderProfileBody(); showToast('อัปเดตสถานะแล้ว'); }
  catch(error){handleSaveError(error,id);renderCandidates();}
}
async function saveEvaluation() {
  const c=candidateById(state.selectedId);if(!c)return;
  const evaluation={...(c.evaluation||{})};document.querySelectorAll('[data-score]').forEach(el=>evaluation[el.dataset.score]=el.value?Number(el.value):null);
  const updated={...c,evaluation,hr_notes:$('evaluationNotes').value};
  try { const saved=await persistUpdate(c.id,updated);Object.assign(c,saved);renderAll();renderProfileBody();showToast('บันทึกผลประเมินแล้ว'); }
  catch(error){handleSaveError(error,c.id);}
}
async function saveInterview() {
  const c=candidateById(state.selectedId);if(!c)return;
  const updated={...c,interview_date:$('interviewDate').value,interview_notes:$('interviewNotes').value,test_notes:$('testNotes').value,hr_notes:$('hrNotes').value};
  try {const saved=await persistUpdate(c.id,updated);Object.assign(c,saved);renderAll();renderProfileBody();showToast('บันทึกข้อมูลสัมภาษณ์แล้ว');}
  catch(error){handleSaveError(error,c.id);}
}
async function deleteCurrent() {
  const c=candidateById(state.selectedId);if(!c)return;
  const msg=state.localMode?`ยืนยันลบข้อมูลผู้สมัคร ${c.name} (${c.id})? โหมดในเครื่องไม่มีถังขยะ การลบไม่สามารถย้อนกลับได้`:`ย้าย ${c.name} (${c.id}) ไปถังขยะ? สามารถกู้คืนได้ที่เมนู “จัดการข้อมูล”`;
  if(!confirm(msg))return;
  try {await persistDelete(c.id);state.candidates=state.candidates.filter(x=>x.id!==c.id);$('profileDialog').close();renderAll();showToast(state.localMode?'ลบข้อมูลผู้สมัครแล้ว':'ย้ายไปถังขยะแล้ว');}
  catch(error){showToast(error.message,true);}
}
function downloadFile(name,content,type) { const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
function exportCsv() {
  const columns=[['id','รหัส'],['name','ชื่อ'],['role','ตำแหน่ง'],['email','อีเมล'],['phone','โทรศัพท์'],['salary_expected','เงินเดือนคาดหวัง'],['education','การศึกษา'],['status','สถานะ'],['priority','ลำดับรีวิว'],['headline','จุดเด่น'],['skills','ทักษะ'],['hr_reason','ข้อเสนอแนะ HR'],['interview_date','วันสัมภาษณ์'],['interview_notes','ผลสัมภาษณ์'],['test_notes','ผลทดสอบ'],['hr_notes','หมายเหตุ']];
  const quote=v=>{let x=String(v??'');if(/^[=+\-@\t\r]/.test(x))x="'"+x;return `"${x.replace(/"/g,'""')}"`;};
  const rows=[columns.map(x=>quote(x[1])).join(','),...state.candidates.map(c=>columns.map(([k])=>quote(Array.isArray(c[k])?c[k].join('; '):c[k])).join(','))];
  downloadFile(`LEKEN_HR_Applicants_${new Date().toISOString().slice(0,10)}.csv`,'\ufeff'+rows.join('\r\n'),'text/csv;charset=utf-8');
}
function backupJson() {
  const backup={app:'LEKEN HR Management',version:1,created_at:new Date().toISOString(),candidates:state.candidates};
  downloadFile(`LEKEN_HR_Backup_${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(backup,null,2),'application/json');
}
async function restoreJson(file) {
  try {
    const parsed=JSON.parse(await file.text());const records=Array.isArray(parsed)?parsed:parsed.candidates;
    if(!Array.isArray(records)||!records.length)throw new Error('ไม่พบรายการผู้สมัครในไฟล์สำรอง');
    if(!confirm(`นำเข้าข้อมูล ${records.length} รายการ? ระบบจะเพิ่มหรืออัปเดตรหัสที่ตรงกัน และไม่ลบรายการเดิม`))return;
    if(state.localMode) {
      const map=new Map(state.candidates.map(c=>[c.id,c]));records.forEach(c=>{if(c.id&&c.name)map.set(c.id,c)});state.candidates=[...map.values()].sort((a,b)=>(a.priority||99)-(b.priority||99));saveLocal();
    } else {
      const result=await request('/api/import',{method:'POST',body:JSON.stringify({candidates:records})});
      state.candidates=await request('/api/candidates');
      showToast(`นำเข้าข้อมูล ${result.imported} รายการแล้ว`);
    }
    renderAll();if(state.localMode)showToast('นำเข้าข้อมูลแล้ว (โหมดในเครื่อง)');
  } catch(error){showToast(error.message||'นำเข้าไฟล์ไม่สำเร็จ',true);}
  finally{$('restoreFile').value='';}
}

// Navigation and page actions
document.querySelectorAll('.nav-item').forEach(button=>button.addEventListener('click',()=>setView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>setView(button.dataset.go)));
$('mobileMenu').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('addCandidate').addEventListener('click',()=>openEditor());
$('candidateForm').addEventListener('submit',handleFormSubmit);
$('closeProfile').addEventListener('click',()=>$('profileDialog').close());
$('closeEditor').addEventListener('click',()=>$('editorDialog').close());
$('cancelEditor').addEventListener('click',()=>$('editorDialog').close());
$('profileBody').addEventListener('click',async e=>{
  const tab=e.target.closest('[data-profile-tab]');if(tab){state.profileTab=tab.dataset.profileTab;renderProfileBody();return;}
  if(e.target.closest('#editCurrent')){const c=candidateById(state.selectedId);$('profileDialog').close();openEditor(c);return;}
  if(e.target.closest('#deleteCurrent')){await deleteCurrent();return;}
  if(e.target.closest('#saveEvaluation')){await saveEvaluation();return;}
  if(e.target.closest('#saveInterview')){await saveInterview();return;}
  if(e.target.closest('#printProfile')){printProfile();return;}
  if(e.target.closest('#icsCurrent')){downloadIcs(state.selectedId);return;}
});
$('profileBody').addEventListener('change',e=>{if(e.target.id==='profileStatus')changeStatus(state.selectedId,e.target.value)});
$('candidateGrid').addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open)openProfile(open.dataset.open);});
$('queueList').addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open)openProfile(open.dataset.open);});
$('interviewList').addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open)openProfile(open.dataset.open,'interview');});
$('candidateGrid').addEventListener('change',e=>{const id=e.target.dataset.status;if(id)changeStatus(id,e.target.value)});
$('searchInput').addEventListener('input',e=>{state.search=e.target.value;renderCandidates()});
$('statusFilter').innerHTML='<option value="">ทุกสถานะ</option>'+STATUSES.map(s=>`<option>${esc(s)}</option>`).join('');
$('statusFilter').addEventListener('change',e=>{state.statusFilter=e.target.value;renderCandidates()});
$('sortFilter').addEventListener('change',e=>{state.sort=e.target.value;renderCandidates()});
$('clearFilters').addEventListener('click',()=>{state.search='';state.statusFilter='';state.sort='priority';$('searchInput').value='';$('statusFilter').value='';$('sortFilter').value='priority';renderCandidates()});
$('exportCsv')?.addEventListener('click',exportCsv);
$('backupJson')?.addEventListener('click',backupJson);
$('importJson')?.addEventListener('click',()=>$('restoreFile').click());
document.addEventListener('click',e=>{const b=e.target.closest('[data-status-go]');if(b)goStatus(b.dataset.statusGo)});
$('dismissAlert').addEventListener('click',()=>$('privacyAlert').classList.add('dismissed'));

$('restoreFile').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)restoreJson(file)});

init();
