import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Search, Users, UserRound, Clock3, CheckCircle2, Download, SlidersHorizontal, BriefcaseBusiness, GraduationCap, X, ChevronRight, FileText, Menu } from 'lucide-react'
import './style.css'

const initialCandidates = [
  { id: 'CAND-001', name: 'ผู้สมัคร 01', role: 'Junior Graphic Designer', education: 'Visual Arts / Design', skills: 'Illustrator, Photoshop, Procreate', experience: 'Illustration และ Digital Art', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-002', name: 'ผู้สมัคร 02', role: 'Junior Graphic Designer', education: 'Graphic Design', skills: 'Graphic Design, Print, POS', experience: 'งานออกแบบสื่อสิ่งพิมพ์และโปรโมชั่น', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-003', name: 'ผู้สมัคร 03', role: 'Junior Graphic Designer', education: 'Graphic Design', skills: 'Illustrator, Photoshop, Premiere Pro, After Effects', experience: 'Graphic Design และ Video Editing', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-004', name: 'ผู้สมัคร 04', role: 'Junior Graphic Designer', education: 'Digital Media / Animation', skills: 'Maya, 3Ds Max, ZBrush, Illustrator', experience: '3D Modeling, Animation และ VFX', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-005', name: 'ผู้สมัคร 05', role: 'Junior Graphic Designer', education: 'รอตรวจสอบจากใบสมัคร', skills: 'รอตรวจสอบ', experience: 'มี Resume / Portfolio แนบในอีเมล', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-006', name: 'ผู้สมัคร 06', role: 'Junior Graphic Designer', education: 'รอตรวจสอบจากใบสมัคร', skills: 'รอตรวจสอบ', experience: 'มี Portfolio / Social Work Link', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-007', name: 'ผู้สมัคร 07', role: 'Junior Graphic Designer', education: 'รอตรวจสอบจากใบสมัคร', skills: 'รอตรวจสอบ', experience: 'มี Resume และ Portfolio', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
  { id: 'CAND-008', name: 'ผู้สมัคร 08', role: 'Junior Graphic Designer', education: 'รอตรวจสอบจากใบสมัคร', skills: 'รอตรวจสอบ', experience: 'Graphic / 3D Design', salary: 'รอระบุ', status: 'รอตรวจสอบ', note: '' },
]
const statuses = ['รอตรวจสอบ', 'ผ่านการคัดกรอง', 'นัดสัมภาษณ์', 'ผ่านสัมภาษณ์', 'ไม่ผ่าน', 'รับเข้าทำงาน']

function App() {
  const [candidates, setCandidates] = useState(() => {
    try { return JSON.parse(localStorage.getItem('leken-candidates-v1')) || initialCandidates } catch { return initialCandidates }
  })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ทั้งหมด')
  const [selected, setSelected] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const update = (next) => { setCandidates(next); localStorage.setItem('leken-candidates-v1', JSON.stringify(next)) }
  const filtered = useMemo(() => candidates.filter(c => (filter === 'ทั้งหมด' || c.status === filter) && `${c.name} ${c.id} ${c.skills} ${c.education}`.toLowerCase().includes(query.toLowerCase())), [candidates, filter, query])
  const counts = { total: candidates.length, interview: candidates.filter(c => c.status.includes('สัมภาษณ์')).length, pending: candidates.filter(c => c.status === 'รอตรวจสอบ').length, hired: candidates.filter(c => c.status === 'รับเข้าทำงาน').length }
  const exportCsv = () => {
    const rows = [['รหัส','ชื่อผู้สมัคร','ตำแหน่ง','การศึกษา','ทักษะ','ประสบการณ์','เงินเดือนที่คาดหวัง','สถานะ','หมายเหตุ'], ...candidates.map(c => [c.id,c.name,c.role,c.education,c.skills,c.experience,c.salary,c.status,c.note])]
    const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'})); a.download = 'LEKEN_HR_Candidates.csv'; a.click(); URL.revokeObjectURL(a.href)
  }
  const saveCandidate = (updated) => { update(candidates.map(c => c.id === updated.id ? updated : c)); setSelected(updated) }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">L</div><div><b>LEKEN</b><span>PACKAGING</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="nav-item active"><Users size={18}/> ภาพรวมผู้สมัคร</button>
      <button className="nav-item" onClick={() => setFilter('รอตรวจสอบ')}><Clock3 size={18}/> รอตรวจสอบ</button>
      <button className="nav-item" onClick={() => setFilter('นัดสัมภาษณ์')}><BriefcaseBusiness size={18}/> นัดสัมภาษณ์</button>
      <div className="sidebar-bottom"><div className="avatar">HR</div><div><b>HR Workspace</b><span>LEKEN PACKAGING</span></div></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-content">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu/></button><div className="crumb">ฝ่ายบุคคล <ChevronRight size={14}/> <b>จัดการผู้สมัคร</b></div><div className="top-right"><span className="private-pill">พื้นที่จัดการ</span><div className="avatar small">HR</div></div></header>
      <section className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">RECRUITMENT / 2026</div><h1>ผู้สมัคร Junior Graphic Designer</h1><p>จัดการและติดตามสถานะผู้สมัครงานของ LEKEN PACKAGING</p></div><button className="export-btn" onClick={exportCsv}><Download size={17}/> ส่งออก CSV</button></div>
        <div className="notice"><span className="notice-dot"/><div><b>ข้อมูลตัวอย่างสำหรับเริ่มต้นระบบ</b><span>กรุณาตรวจสอบและกรอกข้อมูลจริงหลังตั้งค่าการเข้าถึงแบบส่วนตัวแล้ว</span></div></div>
        <div className="stats-grid">
          <Stat icon={<Users/>} label="ผู้สมัครทั้งหมด" value={counts.total} tone="blue"/>
          <Stat icon={<Clock3/>} label="รอตรวจสอบ" value={counts.pending} tone="amber"/>
          <Stat icon={<BriefcaseBusiness/>} label="อยู่ในขั้นสัมภาษณ์" value={counts.interview} tone="violet"/>
          <Stat icon={<CheckCircle2/>} label="รับเข้าทำงาน" value={counts.hired} tone="green"/>
        </div>
        <section className="panel"><div className="panel-head"><div><h2>รายชื่อผู้สมัคร</h2><p>รายการผู้สมัครทั้งหมด {filtered.length} คน</p></div><div className="table-actions"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ค้นหาชื่อ ทักษะ หรือรหัส..."/></div><div className="filter-box"><SlidersHorizontal size={16}/><select value={filter} onChange={e=>setFilter(e.target.value)}>{['ทั้งหมด',...statuses].map(s=><option key={s}>{s}</option>)}</select></div></div></div>
          <div className="table-wrap"><table><thead><tr><th>ผู้สมัคร</th><th>การศึกษา</th><th>ทักษะเด่น</th><th>ประสบการณ์</th><th>สถานะ</th><th></th></tr></thead><tbody>{filtered.map(c=><tr key={c.id} onClick={()=>setSelected(c)}><td><div className="person-cell"><div className="person-avatar"><UserRound size={18}/></div><div><b>{c.name}</b><span>{c.id}</span></div></div></td><td><div className="cell-main">{c.education}</div><div className="cell-sub">{c.role}</div></td><td><div className="skills-cell">{c.skills}</div></td><td><div className="skills-cell">{c.experience}</div></td><td><Status value={c.status}/></td><td><button className="more-btn" aria-label="ดูรายละเอียด"><ChevronRight size={18}/></button></td></tr>)}</tbody></table>{filtered.length===0 && <div className="empty">ไม่พบรายชื่อที่ตรงกับการค้นหา</div>}</div>
          <div className="table-footer"><span>แสดง {filtered.length} จาก {candidates.length} รายการ</span><span>คลิกที่รายชื่อเพื่อดูรายละเอียดและแก้ไข</span></div>
        </section>
        <footer>© 2026 LEKEN PACKAGING <span>HR CANDIDATE MANAGEMENT</span></footer>
      </section>
    </main>
    {selected && <div className="modal-backdrop" onClick={()=>setSelected(null)}><section className="detail-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">CANDIDATE PROFILE</div><h2>{selected.name}</h2><span className="modal-id">{selected.id} · {selected.role}</span></div><button className="icon-btn" onClick={()=>setSelected(null)}><X/></button></div><div className="detail-grid"><Info icon={<GraduationCap/>} label="การศึกษา" value={selected.education}/><Info icon={<BriefcaseBusiness/>} label="ประสบการณ์" value={selected.experience}/><Info icon={<FileText/>} label="ทักษะ" value={selected.skills}/><Info icon={<UserRound/>} label="เงินเดือนที่คาดหวัง" value={selected.salary}/></div><label className="field-label">สถานะการสมัคร</label><select className="field" value={selected.status} onChange={e=>saveCandidate({...selected,status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select><label className="field-label">หมายเหตุสำหรับ HR</label><textarea className="field note-field" value={selected.note} placeholder="บันทึกความคิดเห็นหรือผลการสัมภาษณ์..." onChange={e=>setSelected({...selected,note:e.target.value})}/><div className="modal-actions"><button className="secondary-btn" onClick={()=>setSelected(null)}>ปิด</button><button className="export-btn" onClick={()=>{saveCandidate(selected);setSelected(null)}}>บันทึกข้อมูล</button></div><p className="local-warning">หมายเหตุ: ข้อมูลที่แก้ไขจะถูกบันทึกในเบราว์เซอร์เครื่องนี้เท่านั้น ยังไม่ซิงก์กับ HR คนอื่น</p></section></div>}
  </div>
}
function Stat({icon,label,value,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div> }
function Status({value}) { const map={'รอตรวจสอบ':'pending','ผ่านการคัดกรอง':'screened','นัดสัมภาษณ์':'interview','ผ่านสัมภาษณ์':'passed','ไม่ผ่าน':'rejected','รับเข้าทำงาน':'hired'}; return <span className={`status ${map[value]||'pending'}`}><i/>{value}</span> }
function Info({icon,label,value}) { return <div className="info-card"><div className="info-label">{icon}{label}</div><div>{value}</div></div> }

createRoot(document.getElementById('root')).render(<App />)
