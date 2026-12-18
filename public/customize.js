/* หน้าต่างปรับแต่งหน้าตา — เห็นผลทันทีขณะเลือก และบันทึกให้ทุกคนในทีมผ่าน /api/settings */
(function () {
  'use strict';
  var T = window.LekenTheme; if (!T) return;
  var $ = function (id) { return document.getElementById(id); };
  var PRESETS = [
    { id: 'proof', name: 'ใบพิสูจน์ (ค่าเริ่มต้น)', c: ['#f1f2f4', '#00a0dc', '#e0107f', '#ffd400'] },
    { id: 'night', name: 'ห้องมืด', c: ['#171a20', '#27b6ee', '#f23a9b', '#ffd92e'] },
    { id: 'film', name: 'ฟิล์มน้ำเงิน', c: ['#e6edf3', '#1ba3d8', '#d6307f', '#f2c200'] },
    { id: 'kraft', name: 'กระดาษคราฟต์', c: ['#cdb691', '#0a8fc4', '#c40f6e', '#e8b800'] },
    { id: 'lavender', name: 'ลาเวนเดอร์ (แบบเดิม)', c: ['#faf9fd', '#a899d9', '#d99c6c', '#ce8fb1'] }
  ];
  var saved = T.read();      // ค่าที่บันทึกไว้
  var draft = Object.assign({}, saved);
  var dlg = $('themeDialog');
  var opener = null;

  function cacheBustedActor() { try { return localStorage.getItem('leken-hr-actor') || ''; } catch (e) { return ''; } }
  function toast(msg, err) { if (typeof showToast === 'function') showToast(msg, !!err); }

  function renderPresets() {
    var g = $('presetGrid'); g.textContent = '';
    PRESETS.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'preset-card'; b.dataset.preset = p.id;
      b.setAttribute('aria-pressed', String(draft.preset === p.id));
      var sw = document.createElement('span'); sw.className = 'sw';
      p.c.forEach(function (col) { var i = document.createElement('i'); i.style.background = col; sw.appendChild(i); });
      var n = document.createElement('b'); n.textContent = p.name;
      b.appendChild(sw); b.appendChild(n); g.appendChild(b);
    });
  }
  function syncControls() {
    renderPresets();
    document.querySelectorAll('[data-seg]').forEach(function (seg) {
      var key = seg.dataset.seg;
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(draft[key] === b.dataset.val)); });
    });
    $('optStrip').checked = !!draft.strip; $('optMarks').checked = !!draft.marks;
    $('fldBrandName').value = draft.brandName; $('fldBrandTag').value = draft.brandTag;
    $('fldHeroTitle').value = draft.heroTitle; $('fldHeroSub').value = draft.heroSub;
    var has = /^#[0-9a-f]{6}$/i.test(draft.accent || '');
    var shown = has ? draft.accent : (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
    if (/^#[0-9a-f]{6}$/i.test(shown)) $('accentInput').value = shown;
    $('accentLabel').textContent = has ? draft.accent.toUpperCase() : 'ใช้สีตามธีม';
    var lp = $('logoPreview'); lp.textContent = '';
    if (draft.logo) { var img = document.createElement('img'); img.src = draft.logo; img.alt = ''; lp.appendChild(img); }
    else lp.textContent = (Array.from(draft.brandName || 'L')[0] || 'L').toUpperCase();
  }
  function live() { T.apply(draft); }

  function openDialog() { draft = Object.assign({}, T.read()); opener = document.activeElement; syncControls(); dlg.showModal(); }
  function closeDialog(revert) { if (revert) T.apply(T.read()); dlg.close(); if (opener && opener.focus) opener.focus(); }

  // ย่อโลโก้ให้เล็กลง (ราสเตอร์) หรือตรวจ SVG
  function readLogo(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return reject(new Error('รองรับเฉพาะ PNG, JPG, WebP, SVG'));
      if (file.size > 2 * 1024 * 1024) return reject(new Error('ไฟล์ใหญ่เกิน 2 MB'));
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error('อ่านไฟล์ไม่ได้')); };
      fr.onload = function () {
        var url = String(fr.result);
        if (file.type === 'image/svg+xml') { return url.length <= 150000 ? resolve(url) : reject(new Error('SVG ใหญ่เกินไป (ไม่เกิน ~100 KB)')); }
        var img = new Image();
        img.onerror = function () { reject(new Error('เปิดรูปไม่ได้')); };
        img.onload = function () {
          var max = 256, r = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/webp', 0.9);
          if (!/^data:image\/webp/.test(out)) out = c.toDataURL('image/png');
          out.length <= 150000 ? resolve(out) : reject(new Error('รูปซับซ้อนเกินไป ลองใช้ไฟล์ที่เล็กกว่านี้'));
        };
        img.src = url;
      };
      fr.readAsDataURL(file);
    });
  }

  async function save() {
    var btn = $('themeSave'); btn.disabled = true;
    try {
      var res = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Actor': encodeURIComponent(cacheBustedActor()) }, body: JSON.stringify(draft) });
      if (!res.ok) { var d = await res.json().catch(function () { return {}; }); throw new Error(d.error || ('บันทึกไม่สำเร็จ (' + res.status + ')')); }
      var out = await res.json();
      var final = Object.assign({}, T.DEFAULTS, out.settings || draft);
      T.cache(final); T.apply(final); closeDialog(false); toast('บันทึกหน้าตาให้ทุกคนแล้ว');
    } catch (e) {
      if (/Failed to fetch|NetworkError/i.test(String(e.message))) { T.cache(draft); toast('บันทึกบนเครื่องนี้แล้ว (เชื่อมต่อเซิร์ฟเวอร์ไม่ได้)', true); closeDialog(false); }
      else toast(e.message || 'บันทึกไม่สำเร็จ', true);
    } finally { btn.disabled = false; }
  }

  $('openTheme').addEventListener('click', openDialog);
  $('closeTheme').addEventListener('click', function () { closeDialog(true); });
  $('themeCancel').addEventListener('click', function () { closeDialog(true); });
  dlg.addEventListener('cancel', function () { T.apply(T.read()); });
  $('themeSave').addEventListener('click', save);
  $('themeDefaults').addEventListener('click', function () { draft = Object.assign({}, T.DEFAULTS); syncControls(); live(); });
  $('presetGrid').addEventListener('click', function (e) { var b = e.target.closest('[data-preset]'); if (!b) return; draft.preset = b.dataset.preset; syncControls(); live(); });
  document.querySelectorAll('[data-seg]').forEach(function (seg) {
    seg.addEventListener('click', function (e) { var b = e.target.closest('button[data-val]'); if (!b) return; draft[seg.dataset.seg] = b.dataset.val; syncControls(); live(); });
  });
  $('optStrip').addEventListener('change', function (e) { draft.strip = e.target.checked; live(); });
  $('optMarks').addEventListener('change', function (e) { draft.marks = e.target.checked; live(); });
  $('accentInput').addEventListener('input', function (e) { draft.accent = e.target.value; $('accentLabel').textContent = e.target.value.toUpperCase(); live(); });
  $('accentReset').addEventListener('click', function () { draft.accent = ''; syncControls(); live(); });
  [['fldBrandName', 'brandName'], ['fldBrandTag', 'brandTag'], ['fldHeroTitle', 'heroTitle'], ['fldHeroSub', 'heroSub']].forEach(function (p) {
    $(p[0]).addEventListener('input', function (e) { draft[p[1]] = e.target.value; live(); });
  });
  $('logoPick').addEventListener('click', function () { $('logoFile').click(); });
  $('logoFile').addEventListener('change', async function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    try { draft.logo = await readLogo(f); syncControls(); live(); } catch (err) { toast(err.message, true); }
    e.target.value = '';
  });
  $('logoClear').addEventListener('click', function () { draft.logo = ''; syncControls(); live(); });

  // โหลดค่าที่ทีมบันทึกไว้จากเซิร์ฟเวอร์ แล้วนำมาใช้ (ไม่ทำให้พังถ้าออฟไลน์)
  fetch('/api/settings', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.settings) return;
    var merged = Object.assign({}, T.DEFAULTS, d.settings);
    T.cache(merged); if (!dlg.open) T.apply(merged);
  }).catch(function () { /* ใช้ค่าในเบราว์เซอร์ต่อไป */ });
})();
