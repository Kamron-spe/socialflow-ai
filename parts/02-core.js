/* SocialFlow AI v3 — yadro: yordamchilar, ikonkalar, qobiq, kirish sahifalari */
(function () {
'use strict';
const SF = window.SF = {};
const app = () => document.getElementById('app');

/* ---------------- yordamchi funksiyalar ---------------- */
const esc = SF.esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = SF.num = (n) => {
  if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '—';
  const v = Number(n);
  const s = (Math.abs(v) >= 1000 ? Math.round(v) : v).toLocaleString('ru-RU');
  return String(s).replace(/\u00A0/g, ' ');
};
const money = SF.money = (v) => (Number(v) === 0 ? 'Bepul' : num(v) + ' so‘m');
const pct = SF.pct = (v, d) => (v === null || v === undefined || isNaN(Number(v)) ? '—' : Number(v).toFixed(d === undefined ? 1 : d) + '%');
const bytes = SF.bytes = (b) => {
  const n = Number(b) || 0;
  if (n < 1024) return n + ' bayt';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(2) + ' GB';
};
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
SF.date = (v) => {
  if (!v) return '—';
  const s = String(v).replace('T', ' ');
  const d = new Date(s.length <= 10 ? s + 'T00:00:00' : s);
  if (isNaN(d.getTime())) return s.slice(0, 16);
  const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
SF.dateShort = (v) => {
  if (!v) return '—';
  const d = new Date(String(v).replace(' ', 'T'));
  if (isNaN(d.getTime())) return String(v).slice(0, 10);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
SF.ago = (v) => {
  if (!v) return '—';
  const diff = Date.now() - new Date(String(v).replace(' ', 'T')).getTime();
  if (isNaN(diff) || diff < 0) return SF.dateShort(v);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'hozir';
  if (m < 60) return m + ' daqiqa oldin';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' soat oldin';
  const d = Math.floor(h / 24);
  if (d < 30) return d + ' kun oldin';
  return SF.dateShort(v);
};
SF.num = num;
SF.T = (k) => k;
SF.lang = () => 'uz';
SF.state = { me: null, config: null, route: '', selectedAccount: null, selectedVideo: null, selectedPlan: null, loading: false };

/* ---------------- ikonkalar (faqat SVG) ---------------- */
const P = {
  dashboard: '<rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="11" width="7" height="10" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
  camera: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1"/>',
  bolt: '<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12z"/>',
  key: '<circle cx="7.5" cy="15.5" r="3.5"/><path d="M10 13 20 3M17 6l2.5 2.5M14.5 8.5 17 11"/>',
  inbox: '<path d="M3 12h4l2 3h6l2-3h4"/><path d="M5 5h14l2 7v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 20a6.4 6.4 0 0 0-2-4.6"/>',
  brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1 5.7V16a3 3 0 0 0 3 3h1V4.5z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1 5.7V16a3 3 0 0 1-3 3h-1V4.5z"/><path d="M12 4.5v15"/>',
  video: '<rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 11l5-3v8l-5-3z"/>',
  palette: '<path d="M12 21a9 9 0 1 1 9-9c0 2.2-1.8 3-3.5 3H16a2 2 0 0 0-1.4 3.4c.6.7.4 2.6-2.6 2.6z"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
  team: '<circle cx="12" cy="7" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h3"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.2 2 6H4c.5-.8 2-2 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.5"/><circle cx="12" cy="17.2" r=".9"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 13H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.7 6.3l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z"/>',
  shield: '<path d="M12 3l7 3v6c0 4.2-3 7.5-7 9-4-1.5-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
  play: '<path d="M8 5.5 19 12 8 18.5z"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  link: '<path d="M10 13a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 4.3l-1.3 1.3"/><path d="M14 11a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 19.7l1.3-1.3"/>',
  check: '<path d="M4 12.5 9 17.5 20 6.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/>',
  send: '<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.5 18-4-8-8-4z"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  arrowLeft: '<path d="M15 19l-7-7 7-7"/>',
  arrowRight: '<path d="M9 5l7 7-7 7"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5-9 9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
  star: '<path d="M12 3.5l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.5l-5.4 2.9 1-6.1L3.2 10l6.1-.9z"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 6.5A2.5 2.5 0 0 0 12.5 4H6.5A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  message: '<path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.4-5A8 8 0 1 1 21 12z"/>',
  tag: '<path d="M20 12.5 12.5 20a2 2 0 0 1-2.8 0L3 13.3V3h10.3L20 9.7a2 2 0 0 1 0 2.8z"/><circle cx="8" cy="8" r="1.4"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.5A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9C19.5 15.4 12 20 12 20z"/>',
  comment: '<path d="M4 5h16v11H9l-5 4z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  wand: '<path d="M5 19 17 7"/><path d="M14.5 3.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/><path d="M19 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="3"/><path d="M10.5 5.5h3"/>',
  filter2: '<path d="M4 6h16M7 12h10M10 18h4"/>'
};
const ic = SF.ic = (name, size) => `<svg viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.dots}</svg>`;
SF.icons = P;

/* ---------------- API ---------------- */
/* Namoyish (offline) rejimi faqat aniq shartda yoqiladi va foydalanuvchiga
   ko‘rinadi. Server xatosi demo javobi bilan berkitilmaydi. */
SF.demo = { on: false, told: false };
SF.demoFallback = () => {
  if (typeof SF.mock !== 'function') return false;
  SF.demo.on = true;
  SF.state.demo = true;
  if (!SF.demo.told) {
    SF.demo.told = true;
    setTimeout(() => { try { SF.toast('Namoyish rejimi: API server yo‘q. Ma’lumotlar saqlanmaydi.', 'err'); } catch (e) {} }, 0);
  }
  return true;
};
SF.api = async (path, opts) => {
  opts = opts || {};
  const init = { method: opts.method || 'GET', headers: {}, credentials: 'same-origin' };
  if (opts.body !== undefined) {
    if (opts.raw) { init.body = opts.raw; init.headers['Content-Type'] = 'application/octet-stream'; }
    else { init.body = JSON.stringify(opts.body); init.headers['Content-Type'] = 'application/json'; }
  }
  let r;
  try { r = await fetch(path, init); }
  catch (e) {
    const err = new Error('Serverga ulanib bo‘lmadi. Internet aloqasini tekshiring.');
    err.offline = true; throw err;
  }
  let data = null;
  try { data = await r.json(); } catch (e) { data = null; }
  if (!r.ok) {
    /* Namoyish ma’lumotlari faqat API server umuman yo‘q bo‘lsa ishlatiladi:
       statik hosting 404 qaytaradi va javob JSON emas. Server xatosi (500)
       yoki JSON xato javobi hech qachon yashirilmaydi. */
    if (r.status === 404 && data === null && SF.demoFallback()) {
      const m = await SF.mock(path, opts);
      if (m !== undefined) return m;
    }
    let msg = data && (data.detail || data.message);
    if (typeof msg !== 'string') msg = msg ? JSON.stringify(msg) : 'So‘rov bajarilmadi (' + r.status + ')';
    const err = new Error(msg); err.status = r.status;
    if (r.status === 401 && SF.state.me) { SF.state.me = null; SF.go('#/login'); }
    throw err;
  }
  return data;
};

/* ---------------- UI yordamchilari ---------------- */
SF.toast = (msg, kind) => {
  const box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || 'ok');
  el.innerHTML = `<span class="ti">${ic(kind === 'err' ? 'x' : 'check', 16)}</span><span>${esc(msg)}</span>`;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(18px)'; setTimeout(() => el.remove(), 300); }, 3800);
};
SF.modal = (title, html, cls) => {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal ${cls || ''}"><div class="row between mb"><h3>${esc(title)}</h3><button class="btn sm ghost icon" data-act="closeModal" aria-label="Yopish">${ic('x', 16)}</button></div>${html}</div>`;
  root.classList.add('open');
};
SF.closeModal = () => { const r = document.getElementById('modal-root'); r.classList.remove('open'); r.innerHTML = ''; };
SF.confirm = (text, onYes, yesLabel) => {
  SF.modal('Tasdiqlash', `<p class="mb">${esc(text)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="closeModal">Bekor qilish</button><button class="btn danger" id="confirm-yes">${esc(yesLabel || 'O‘chirish')}</button></div>`);
  const b = document.getElementById('confirm-yes');
  if (b) b.onclick = async () => { SF.closeModal(); await onYes(); };
};
SF.q = (s) => new URLSearchParams(location.search).get(s);
SF.go = (hash) => { if (location.hash === hash) SF.render(); else location.hash = hash; };

const actions = SF.act = {};
const forms = SF.form = {};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const fn = forms[f.dataset.form];
  if (fn) fn(f, new FormData(f));
});
const changes = SF.change = {};
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (!el) return;
  const fn = changes[el.dataset.change];
  if (fn) fn(el.dataset, el, e);
});
actions.closeModal = () => SF.closeModal();
actions.go = (d) => { SF.closeModal(); SF.go(d.href); };

const badge = SF.badge = (txt, kind) => `<span class="badge ${kind || ''}">${esc(txt)}</span>`;
const empty = SF.empty = (title, sub, action) => `<div class="empty"><div class="ei">${ic('sparkle', 22)}</div><h4>${esc(title)}</h4><div class="small">${esc(sub || '')}</div>${action ? `<div class="mt">${action}</div>` : ''}</div>`;
const warn = SF.warn = (txt) => `<div class="warn-box mb">${esc(txt)}</div>`;
const card = SF.card = (inner, cls) => `<div class="card ${cls || ''}">${inner}</div>`;
const stat = SF.stat = (lbl, val, sub, icon) => `<div class="card stat hover"><div class="row between"><div class="lbl">${esc(lbl)}</div>${icon ? `<span class="stat-ic">${ic(icon, 16)}</span>` : ''}</div><div class="val">${val}</div><div class="sub">${esc(sub || '')}</div></div>`;
const tabs = SF.tabs = (items, active, act) => `<div class="tabs">${items.map(t => { const k = Array.isArray(t) ? t[0] : t, l = Array.isArray(t) ? t[1] : t; return `<button class="tab ${active === k ? 'active' : ''}" data-act="${act}" data-tab="${esc(k)}">${esc(l)}</button>`; }).join('')}</div>`;
const skeleton = SF.skeleton = (n) => `<div class="grid c2">${Array.from({ length: n || 4 }).map(() => `<div class="card"><div class="skeleton" style="height:14px;width:40%"></div><div class="skeleton mt" style="height:26px;width:70%"></div><div class="skeleton mt" style="height:12px;width:55%"></div></div>`).join('')}</div>`;
const errBox = SF.errBox = (msg, retryAct) => `<div class="card"><div class="err-box mb">${esc(msg)}</div>${retryAct ? `<button class="btn" data-act="${retryAct}">Qayta urinish</button>` : ''}</div>`;
const logo = SF.logo = (cls) => `<a href="#/" class="logo ${cls || ''}"><span class="logo-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#07120A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12z"/></svg></span><span class="t">SocialFlow <span class="grad-text">AI</span></span></a>`;

/* ---------------- tariflar ---------------- */
const PLANS_PUBLIC = [
  ['FREE', 'Bepul', ['14 kunlik bepul sinov', '1 ta Instagram akkaunt', 'Basic Comment-to-DM', 'AI Video Analysis — cheklangan']],
  ['STANDARD', '79 000 so‘m', ['1 ta Instagram akkaunt', 'Kuniga 250 ta avtomatik javob', 'Smart DM', 'Comment-to-DM', 'AI Comment Analysis']],
  ['PRO', '149 000 so‘m', ['2 ta Instagram akkaunt', 'Kuniga 750 ta avtomatik javob', 'Advanced CRM', 'Lead Scoring', 'AI Marketing Advisor', 'Video Analysis']],
  ['MAX', '249 000 so‘m', ['5 ta Instagram akkaunt', 'Oddiy AI Chat — cheklanmagan', 'Kuniga 50 ta maxsus AI Action', 'Full CRM', 'AI Image Generation', 'Priority Support']]
];

/* ---------------- kirish sahifalari ---------------- */
function authView(kind, extra) {
  let body = '';
  if (kind === 'login') {
    body = `<form data-form="login" novalidate>
      <div class="field"><label class="f" for="lg-email">Elektron pochta</label><input id="lg-email" name="email" type="email" required autocomplete="email" placeholder="siz@kompaniya.uz"></div>
      <div class="field"><label class="f" for="lg-pass">Parol</label><input id="lg-pass" name="password" type="password" required autocomplete="current-password" minlength="6" placeholder="Kamida 6 belgi"></div>
      <button class="btn primary block lg">Kirish</button>
      <div class="row between mt small"><a href="#/forgot">Parolni unutdingizmi?</a><a href="#/register">Ro‘yxatdan o‘tish</a></div>
      <div class="demo-hint mt"><span class="small muted">Sinov uchun:</span> <span class="mono small">admin@socialflow.ai</span> / <span class="mono small">admin12345</span></div>
    </form>`;
  } else if (kind === 'register') {
    body = `<form data-form="register" novalidate>
      <div class="field"><label class="f" for="rg-name">Ismingiz</label><input id="rg-name" name="name" required maxlength="80" placeholder="Dilnoza Karimova"></div>
      <div class="field"><label class="f" for="rg-email">Elektron pochta</label><input id="rg-email" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label class="f" for="rg-pass">Parol</label><input id="rg-pass" name="password" type="password" required minlength="8" placeholder="Kamida 8 belgi"></div>
      <div class="field"><label class="f" for="rg-biz">Biznes nomi</label><input id="rg-biz" name="business_name" maxlength="120" placeholder="Dilnoza Store"></div>
      <button class="btn primary block lg">Bepul boshlash</button>
      <div class="small muted mt">Ro‘yxatdan o‘tish bilan siz Instagram API’dan Meta qoidalariga rioya qilgan holda foydalanishga rozilik bildirasiz. Spam va soxta faollik yo‘q.</div>
      <div class="small mt center"><a href="#/login">Hisobim bor — kirish</a></div>
    </form>`;
  } else if (kind === 'forgot') {
    body = `<form data-form="forgot" novalidate><div class="field"><label class="f" for="fg-email">Elektron pochta</label><input id="fg-email" name="email" type="email" required></div><button class="btn primary block lg">Tiklash havolasini olish</button><div class="small mt center"><a href="#/login">Kirishga qaytish</a></div></form>${extra || ''}`;
  } else {
    body = `<form data-form="reset" novalidate><input type="hidden" name="token" value="${esc(extra || '')}"><div class="field"><label class="f" for="rs-pass">Yangi parol</label><input id="rs-pass" name="password" type="password" required minlength="8"></div><button class="btn primary block lg">Parolni yangilash</button><div class="small mt center"><a href="#/login">Kirishga qaytish</a></div></form>`;
  }
  return `<div class="auth-wrap"><div class="auth-split"><div class="auth-side"><div>
    ${logo()}<h2 class="mt">Instagram’ingizni avtomatlashtiring. Biznesingizni o‘stiring.</h2>
    <p>Comment → Direct voronkalari, AI yordamchi, CRM, video tahlili va kreativ studiya — bitta premium platformada. Faqat Instagram.</p>
    <div class="row mt" style="gap:8px;flex-wrap:wrap">${badge('Meta Instagram API', 'info')} ${badge('AI tahlil', 'good')} ${badge('O‘zbek tilida', '')}</div></div>
    <div class="small muted">© ${new Date().getFullYear()} SocialFlow AI — avtomatlashtiring, o‘sing, muloqot qiling.</div></div>
    <div class="auth-form"><div style="text-align:center;margin-bottom:18px">${logo()}<p class="muted small" style="margin-top:6px">Avtomatlashtiring. O‘sing. Muloqot qiling.</p></div>${body}</div></div></div>`;
}
forms.login = async (f, fd) => {
  const email = String(fd.get('email') || '').trim();
  const pass = String(fd.get('password') || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return SF.toast('Elektron pochta manzilini to‘g‘ri kiriting.', 'err');
  if (pass.length < 6) return SF.toast('Parol kamida 6 belgidan iborat bo‘lishi kerak.', 'err');
  const btn = f.querySelector('button'); if (btn) { btn.disabled = true; btn.textContent = 'Kirilmoqda…'; }
  try {
    const res = await SF.api('/api/auth/login', { method: 'POST', body: { email, password: pass } });
    SF.state.me = res.me;
    SF.toast('Xush kelibsiz!');
    SF.go(SF.state.me && SF.state.me.workspace && SF.state.me.workspace.onboarded ? '#/dashboard' : '#/onboarding');
  } catch (e) { SF.toast(e.message, 'err'); if (btn) { btn.disabled = false; btn.textContent = 'Kirish'; } }
};
forms.register = async (f, fd) => {
  const email = String(fd.get('email') || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return SF.toast('Elektron pochta manzilini to‘g‘ri kiriting.', 'err');
  if (String(fd.get('password') || '').length < 8) return SF.toast('Parol kamida 8 belgidan iborat bo‘lishi kerak.', 'err');
  try {
    const res = await SF.api('/api/auth/register', { method: 'POST', body: { name: fd.get('name'), email, password: fd.get('password'), business_name: fd.get('business_name'), lang: 'uz' } });
    SF.state.me = res.me;
    SF.toast('Hisob yaratildi.');
    SF.go('#/onboarding');
  } catch (e) { SF.toast(e.message, 'err'); }
};
forms.forgot = async (f, fd) => {
  try {
    const res = await SF.api('/api/auth/forgot', { method: 'POST', body: { email: fd.get('email') } });
    const html = res.reset_url ? `<div class="ok-box mt"><div class="mb small">${esc(res.message)}</div><div class="mono pre small">${esc(location.origin + res.reset_url)}</div></div>` : `<div class="ok-box mt">${esc(res.message)}</div>`;
    SF.modal('Parolni tiklash', html + `<div class="mt"><button class="btn" data-act="closeModal">Yopish</button></div>`);
  } catch (e) { SF.toast(e.message, 'err'); }
};
forms.reset = async (f, fd) => {
  try { await SF.api('/api/auth/reset', { method: 'POST', body: { token: fd.get('token'), password: fd.get('password') } }); SF.toast('Parol yangilandi. Endi kirishingiz mumkin.'); SF.go('#/login'); }
  catch (e) { SF.toast(e.message, 'err'); }
};

/* ---------------- ishga tushirish so‘rovi ---------------- */
function onboardingView() {
  const w = (SF.state.me && SF.state.me.workspace) || {};
  const auto = [['comment_automation', 'Comment avtomatlashtirish'], ['smart_dm', 'Aqlli Direct'], ['lead_crm', 'CRM lidlari'], ['video_analysis', 'Video tahlili'], ['creative_studio', 'Kreativ studiya']];
  return `<div class="auth-wrap"><div class="card" style="width:100%;max-width:760px">${logo()}<h2 class="mt">Xush kelibsiz${SF.state.me.user.name ? ', ' + esc(SF.state.me.user.name) : ''}!</h2><p class="muted mb">Bu ma’lumotlar AI maslahatlarini aniqroq qiladi. Keyinchalik hammasini Sozlamalarda o‘zgartirasiz.</p>
  <form data-form="onboarding">
    <div class="grid c2">
      <div class="field"><label class="f">Ismingiz</label><input name="name" value="${esc(SF.state.me.user.name || '')}" maxlength="80"></div>
      <div class="field"><label class="f">Biznes nomi</label><input name="business_name" value="${esc(w.business_name || '')}" maxlength="120" placeholder="Masalan: Dilnoza Store"></div>
      <div class="field"><label class="f">Faoliyat turi</label><select name="business_type">${[['', 'Tanlang'], ['ecommerce', 'Elektron savdo'], ['education', 'Ta’lim'], ['services', 'Xizmatlar'], ['personal', 'Shaxsiy brend'], ['marketing', 'Marketing'], ['support', 'Mijozlar bilan ishlash'], ['other', 'Boshqa']].map(x => `<option value="${x[0]}" ${w.business_type === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
      <div class="field"><label class="f">Instagram foydalanuvchi nomi</label><input name="instagram_username" value="${esc(w.instagram_username || '')}" placeholder="brendingiz"></div>
      <div class="field"><label class="f">Asosiy maqsad</label><select name="goal">${[['', 'Tanlang'], ['leads', 'Ko‘proq lidlar'], ['sales', 'Ko‘proq savdo'], ['replies', 'Tezroq javob'], ['engagement', 'Faollikni oshirish'], ['followers', 'Obunachilarni ko‘paytirish']].map(x => `<option value="${x[0]}" ${w.goal === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
      <div class="field"><label class="f">Auditoriya</label><input name="audience" value="${esc(w.audience || '')}" placeholder="Masalan: Toshkent, 20–35 yosh"></div>
    </div>
    <div class="field"><label class="f">Qaysi avtomatlashtirishlar kerak?</label><div class="row">${auto.map(a => `<label class="check"><input type="checkbox" name="automations" value="${a[0]}" ${(w.desired_automations || []).includes(a[0]) ? 'checked' : ''}> ${a[1]}</label>`).join('')}</div></div>
    <button class="btn primary lg">Instagram ulashga o‘tish</button>
  </form></div></div>`;
}
forms.onboarding = async (f, fd) => {
  try {
    const res = await SF.api('/api/onboarding', { method: 'POST', body: { name: fd.get('name'), business_name: fd.get('business_name'), business_type: fd.get('business_type'), instagram_username: fd.get('instagram_username'), goal: fd.get('goal'), audience: fd.get('audience'), desired_automations: fd.getAll('automations') } });
    SF.state.me = res.me; SF.toast('Sozlash tugadi.'); SF.go('#/accounts');
  } catch (e) { SF.toast(e.message, 'err'); }
};

/* ---------------- ilova qobig‘i ---------------- */
const NAV_GROUPS = [
  ['Asosiy', [['dashboard', 'dashboard', 'Boshqaruv paneli'], ['accounts', 'camera', 'Instagram hisoblar']]],
  ['Avtomatlashtirish', [['automations', 'bolt', 'Avtomatlashtirish markazi'], ['video', 'video', 'Video tahlilchi'], ['cdm', 'message', 'Izoh → Direct'], ['keywords', 'key', 'Kalit so‘zlar'], ['story', 'sparkle', 'Story avtomatlashtirish']]],
  ['Muloqot', [['inbox', 'inbox', 'Aqlli xabarlar'], ['crm', 'users', 'Mijozlar (CRM)']]],
  ['Kontent va tahlil', [['creative', 'palette', 'Kreativ studiya'], ['calendar', 'calendar', 'Kontent kalendar'], ['analytics', 'chart', 'Analitika'], ['templates', 'grid', 'Shablonlar']]],
  ['Aqlli yordam', [['advisor', 'brain', 'Aqlli maslahatchi']]],
  ['Boshqaruv', [['team', 'team', 'Jamoa'], ['billing', 'card', 'Tarif va to‘lov'], ['settings', 'gear', 'Sozlamalar']]]
];
SF.PAGE_TITLES = {};
NAV_GROUPS.forEach(g => g[1].forEach(n => { SF.PAGE_TITLES[n[0]] = n[2]; }));
SF.PAGE_TITLES.notifications = 'Bildirishnomalar';
SF.PAGE_TITLES.support = 'Yordam markazi';
SF.PAGE_TITLES.admin = 'Tizim paneli';
SF.PAGE_TITLES.advisor = 'Sun’iy intellekt maslahatchi';

function shellHtml() {
  const me = SF.state.me || {};
  const base = (location.hash || '#/dashboard').split('/')[1] || 'dashboard';
  const link = (k, icon, label) => `<a class="navitem ${base === k ? 'active' : ''}" href="#/${k}"><span class="ic">${ic(icon, 17)}</span><span class="lb">${esc(label)}</span></a>`;
  const nav = NAV_GROUPS.map(g => `<div class="nav-sec">${esc(g[0])}</div>${g[1].map(n => link(n[0], n[1], n[2])).join('')}`).join('')
    + (me.user && me.user.is_admin ? `<div class="nav-sep"></div>${link('admin', 'shield', 'Tizim paneli')}` : '');
  const ws = (me.workspaces || []).length > 1
    ? `<select class="ws-select" data-change="switchWs" aria-label="Ish maydoni">${me.workspaces.map(w => `<option value="${w.id}" ${w.id === me.workspace.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>`
    : `<span class="badge">${esc((me.workspace && me.workspace.name) || 'Ish maydoni')}</span>`;
  const bottom = [['dashboard', 'dashboard', 'Panel'], ['automations', 'bolt', 'Avtomat'], ['video', 'video', 'Tahlil'], ['inbox', 'inbox', 'Inbox'], ['settings', 'gear', 'Sozlama']];
  const mobileNav = `<nav class="mobile-bottom">${bottom.map(n => `<a href="#/${n[0]}" class="${base === n[0] ? 'active' : ''}">${ic(n[1], 18)}${esc(n[2])}</a>`).join('')}</nav>`;
  const userBox = `<div class="side-user"><div class="avatar sm">${esc((me.user && me.user.name ? me.user.name[0] : 'S').toUpperCase())}</div><div class="grow" style="min-width:0"><div class="small" style="font-weight:700;overflow:hidden;text-overflow:ellipsis">${esc(me.user ? me.user.name : 'Foydalanuvchi')}</div><div class="small muted" style="overflow:hidden;text-overflow:ellipsis">${esc(me.user ? me.user.email : '')}</div></div><button class="btn sm ghost icon" data-act="logout" title="Chiqish" aria-label="Chiqish">${ic('logout', 16)}</button></div>`;
  const navAll = `<div class="navlist">${nav}</div>${userBox}`;
  return `<div class="shell"><aside class="side">${logo()}${navAll}</aside>
    <div class="main">
      <div class="topbar">
        <div class="row" style="gap:8px;min-width:0"><button class="btn sm ghost icon drawer-btn" data-act="openDrawer" aria-label="Menyu">${ic('menu', 18)}</button><h1 class="page-title" id="page-title">${esc(SF.PAGE_TITLES[base] || 'SocialFlow AI')}</h1></div>
        <div class="row" style="gap:8px">${SF.state.demo ? `<span class="badge warn" title="Server javob bermagani uchun namoyish ma’lumotlari ko‘rsatilmoqda">namoyish</span>` : ''}${ws}<a class="btn sm ghost icon" href="#/notifications" title="Bildirishnomalar" aria-label="Bildirishnomalar">${ic('bell', 16)}</a><a class="btn sm ghost icon" href="#/support" title="Yordam" aria-label="Yordam">${ic('help', 16)}</a></div>
      </div>
      <div id="page"></div>
    </div></div>
    <div class="drawer-mask" id="drawer-mask" data-act="closeDrawer"></div>
    <div class="drawer" id="drawer">${logo()}${navAll}</div>${mobileNav}`;
}
actions.logout = async () => {
  try { await SF.api('/api/auth/logout', { method: 'POST' }); } catch (e) {}
  SF.state.me = null; SF.go('#/');
};
actions.openDrawer = () => { const d = document.getElementById('drawer'), m = document.getElementById('drawer-mask'); if (d) d.classList.add('open'); if (m) m.classList.add('open'); };
actions.closeDrawer = () => { const d = document.getElementById('drawer'), m = document.getElementById('drawer-mask'); if (d) d.classList.remove('open'); if (m) m.classList.remove('open'); };
changes.switchWs = async (d, el) => {
  try { const res = await SF.api('/api/workspaces/switch', { method: 'POST', body: { id: Number(el.value) } }); SF.state.me = res.me; SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};

Object.assign(SF, { app, num, money, pct, bytes, badge, empty, warn, card, stat, tabs, skeleton, errBox, actions, forms, authView, onboardingView, shellHtml, changes, logo, PLANS_PUBLIC, NAV_GROUPS, ic });
})();
