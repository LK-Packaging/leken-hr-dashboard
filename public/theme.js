/* ตัวใช้ธีม: โหลดก่อนวาดหน้าเว็บ (ไม่ใช้ defer) เพื่อไม่ให้หน้าตากะพริบ
   ค่าที่ตั้งไว้เก็บในฐานข้อมูล (ทุกคนเห็นเหมือนกัน) และเก็บสำเนาในเบราว์เซอร์เพื่อเปิดหน้าได้ทันที */
(function () {
  var KEY = 'leken-hr-theme-v1';
  var DEFAULTS = { preset: 'proof', accent: '', radius: 'soft', density: 'normal', fontScale: 'md', marks: true, strip: true, brandName: '', brandTag: '', heroTitle: '', heroSub: '', logo: '' };
  var TEXT = { brandName: 'LEKEN', brandTag: 'People & Talent', heroTitle: 'คัดเลือกจากผลงานจริง ด้วยเกณฑ์เดียวกัน', heroSub: 'จัดการใบสมัคร ติดตามสัมภาษณ์ และเก็บผลประเมินของทีม HR ไว้ในที่เดียว' };
  var THEME_COLOR = { proof: '#f1f2f4', night: '#0e1014', film: '#e6edf3', kraft: '#cdb691', lavender: '#faf9fd' };

  function luminance(hex) {
    var n = parseInt(hex.slice(1), 16);
    var ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function read() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function cache(settings) { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* เบราว์เซอร์ไม่อนุญาต */ } }
  function applyBrand(s) {
    var q = function (id) { return document.getElementById(id); };
    if (!q('brandName')) return;
    var name = s.brandName || TEXT.brandName;
    q('brandName').textContent = name;
    q('brandTag').textContent = s.brandTag || TEXT.brandTag;
    q('crumbBrand').textContent = name + ' Packaging'.slice(0, s.brandName ? 0 : 20);
    q('heroTitle').textContent = s.heroTitle || TEXT.heroTitle;
    q('heroSub').textContent = s.heroSub || TEXT.heroSub;
    var mark = q('brandMark');
    mark.textContent = '';
    if (s.logo) { var img = document.createElement('img'); img.src = s.logo; img.alt = ''; mark.appendChild(img); }
    else mark.textContent = (Array.from(name)[0] || 'L').toUpperCase();
    document.title = name + ' HR | Applicant Management';
  }
  function apply(s) {
    var el = document.documentElement;
    el.dataset.theme = s.preset; el.dataset.radius = s.radius; el.dataset.density = s.density; el.dataset.fs = s.fontScale;
    el.dataset.marks = s.marks ? 'on' : 'off'; el.dataset.strip = s.strip ? 'on' : 'off';
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) {
      var l = luminance(s.accent);
      el.style.setProperty('--accent', s.accent);
      el.style.setProperty('--on-accent', l > 0.4 ? '#15171c' : '#ffffff');
      if (l > 0.06 && l < 0.55) el.style.setProperty('--focus', s.accent); else el.style.removeProperty('--focus');
    } else { ['--accent', '--on-accent', '--focus'].forEach(function (k) { el.style.removeProperty(k); }); }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLOR[s.preset] || '#f1f2f4');
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { applyBrand(s); }, { once: true });
    else applyBrand(s);
  }
  window.LekenTheme = { DEFAULTS: DEFAULTS, read: read, cache: cache, apply: apply };
  apply(read());
})();
