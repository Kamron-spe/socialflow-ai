/* SocialFlow AI v3 — router va ommaviy sahifa (landing) */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc, ic } = SF;

const PUBLIC = ['', 'login', 'register', 'forgot', 'reset', 'legal'];

SF.render = async () => {
  const root = SF.app();
  const raw = (location.hash || '#/').replace(/^#\/?/, '');
  const seg = raw.split('?')[0].split('/').filter(Boolean);
  const route = seg[0] || '';
  const parts = seg.slice(1);
  SF.state.route = route;

  const SECTIONS = ['imkoniyatlar', 'demolar', 'qanday', 'tariflar', 'savollar'];
  if (route === '' || route === 'home' || SECTIONS.includes(route)) {
    root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI — Instagram avtomatlashtirish';
    if (SECTIONS.includes(route)) { const t = document.getElementById(route); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
    return;
  }
  if (route === 'login' || route === 'register' || route === 'forgot' || route === 'reset') {
    root.innerHTML = SF.authView(route, route === 'reset' ? parts[0] : '');
    document.title = (route === 'login' ? 'Kirish' : route === 'register' ? 'Ro‘yxatdan o‘tish' : 'Parolni tiklash') + ' — SocialFlow AI';
    return;
  }
  if (route === 'legal') {
    const r = ROUTES.legal; root.innerHTML = '<div id="page"></div>';
    await r.fn(document.getElementById('page'), parts);
    document.title = 'Huquqiy ma’lumot — SocialFlow AI';
    return;
  }
  if (route === 'onboarding' && SF.state.me) { root.innerHTML = SF.onboardingView(); document.title = 'Sozlash — SocialFlow AI'; return; }

  if (!SF.state.me) {
    try { SF.state.me = (await SF.api('/api/auth/me')).me; }
    catch (e) { location.hash = route && route !== '' ? '#/login' : '#/'; if (!route) { root.innerHTML = landingView(); bindLanding(); } return; }
  }
  if (!SF.state.me) { root.innerHTML = SF.authView('login'); return; }

  const r = ROUTES[route] || ROUTES.dashboard;
  root.innerHTML = SF.shellHtml();
  const pg = document.getElementById('page');
  const titleEl = document.getElementById('page-title');
  const t = (SF.PAGE_TITLES[route] || (r && r.title) || 'SocialFlow AI');
  if (titleEl) titleEl.textContent = t;
  document.title = t + ' — SocialFlow AI';
  if (!r) { pg.innerHTML = SF.empty('Sahifa topilmadi', 'Tanlangan sahifa mavjud emas.'); return; }
  pg.innerHTML = SF.skeleton(4);
  try { await r.fn(pg, parts); }
  catch (e) { pg.innerHTML = SF.errBox(e.message || 'Ma’lumot yuklanmadi.', 'reload'); }
  if (window.initReveals) window.initReveals();
};
SF.act.reload = () => SF.render();

/* =================== LANDING =================== */
/* Hero oynasi: yon tugmalar bosilganda o‘sha bo‘limning o‘sishi ko‘rinadi */
const MOCK_TABS = {
  panel: {
    label: 'Haftalik javoblar', grow: '+180% javob', bars: [42, 58, 51, 74, 66, 88, 96],
    kpis: [['Bugungi javoblar', '248', '+38% kechaga nisbatan'], ['Yangi mijozlar', '37', '+9 bugun'], ['Faol qoidalar', '14', '6 video uchun']]
  },
  accounts: {
    label: 'Hisob bo‘yicha izohlar', grow: '+96% qamrov', bars: [34, 46, 55, 62, 71, 82, 91],
    kpis: [['Ulangan hisob', '1', 'Meta API tasdiqlangan'], ['Token holati', '100%', 'faol va shifrlangan'], ['Oxirgi sinxron', '4 daq', 'avtomatik']]
  },
  auto: {
    label: 'Avtomatik javoblar', grow: '+180% javob', bars: [30, 44, 58, 66, 78, 86, 94],
    kpis: [['Faol qoidalar', '14', '6 video uchun'], ['Izohga javob', '96%', 'o‘rtacha 8 daqiqa'], ['Direct yuborildi', '1 248', '30 kun ichida']]
  },
  video: {
    label: 'Video bo‘yicha konversiya', grow: '+164% lid', bars: [26, 38, 47, 60, 68, 79, 93],
    kpis: [['Tahlil qilindi', '32', 'Reels, 30 kunda'], ['AI bahosi', '8.4/10', 'mazmun va CTA'], ['Konversiya', '11.2%', '+4.6% o‘sish']]
  },
  inbox: {
    label: 'Inbox javob vaqti', grow: '−82% kutish', bars: [92, 84, 70, 62, 48, 34, 18],
    kpis: [['Yangi xabar', '19', 'javob kutilmoqda'], ['Javob vaqti', '8 daq', '−82% o‘sish'], ['Yopilgan suhbat', '86', 'shu hafta']]
  },
  leads: {
    label: 'Haftalik sotuvlar', grow: '+214% sotuv', bars: [30, 43, 52, 64, 73, 86, 97],
    kpis: [['Sotuvlar', '57 ta', '+214% 30 kunda'], ['O‘rtacha chek', '428 000', '+12% o‘sish'], ['Yangi mijozlar', '41', '+3.4× o‘sish']]
  }
};
function mockMain(key) {
  const t = MOCK_TABS[key] || MOCK_TABS.panel;
  return `<div class="mock-kpis">${t.kpis.map((k) => `<div class="mock-kpi"><div class="k">${k[0]}</div><div class="v">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}</div>
            <div class="mock-chart"><div class="head"><div class="small muted">${t.label}</div><span class="mock-grow">↑ ${t.grow}</span></div><div class="bars">${t.bars.map((h, i) => `<div class="b" style="height:${h}%;animation-delay:${i * .05}s"></div>`).join('')}</div></div>`;
}
const MOCK_NAV = [['panel', 'Boshqaruv paneli'], ['accounts', 'Instagram hisoblar'], ['auto', 'Avtomatlashtirish'], ['video', 'Video tahlilchi'], ['inbox', 'Smart Inbox'], ['leads', 'Mijozlar']];

const BA_ROWS = [
  ['Instagram’dagi sotuvlar', '18 ta / hafta', 22],
  ['Izohlarga javob', '34%', 34],
  ['Yangi mijozlar', '12 ta / hafta', 20],
  ['Javob vaqti', '6 soat', 88]
];
const BA_ROWS_AFTER = [
  ['Instagram’dagi sotuvlar', '57 ta / hafta', 82],
  ['Izohlarga javob', '96%', 96],
  ['Yangi mijozlar', '41 ta / hafta', 74],
  ['Javob vaqti', '9 daqiqa', 10]
];

function landingView() {
  const cat = (icon, title, text, visual) => `<div class="card feat hover reveal">
    <div class="feat-ic">${ic(icon, 22)}</div>
    <h3>${title}</h3>
    <p>${text}</p>
    ${visual ? `<div class="mt" style="margin-top:14px">${visual}</div>` : ''}
  </div>`;

  return `<div class="land">
  <div class="nav" id="lnav">${SF.logo()}
    <div class="nav-links">
      <a href="#imkoniyatlar">Imkoniyatlar</a>
      <a href="#qanday">Qanday ishlaydi</a>
      <a href="#tariflar">Tariflar</a>
      <a href="#savollar">Savollar</a>
    </div>
    <div class="nav-cta"><a class="btn ghost hide-sm" href="#/login">Kirish</a><a class="btn primary" href="#/register">Bepul boshlash</a>
      <button class="burger" id="burger" aria-label="Menyu">${ic('menu', 20)}</button></div>
  </div>
  <div class="mobile-menu" id="mmenu">
    <a href="#imkoniyatlar">Imkoniyatlar</a>
    <a href="#qanday">Qanday ishlaydi</a>
    <a href="#tariflar">Tariflar</a>
    <a href="#savollar">Savollar</a>
    <div class="mm-cta"><a class="btn ghost" href="#/login">Kirish</a><a class="btn primary" href="#/register">Bepul boshlash</a></div>
  </div>

  <!-- HERO -->
  <section class="hero">
    <div class="hero-glow"></div>
    <div class="eyebrow"><span class="dot"></span>Meta Instagram API bilan ishlaydi</div>
    <h1>Instagram’dagi har bir izoh —<br><span class="grad-text">yangi mijozga aylanadi</span></h1>
    <p class="lead">Videolaringizni AI bilan tahlil qiling, har bir Reels uchun alohida kalit so‘z, ommaviy izoh javobi va havolali Direct javobini sozlang. Hammasi avtomatik, o‘zbek tilida.</p>
    <div class="row"><a class="btn primary lg" href="#/register">Bepul boshlash <span class="ar">${ic('arrowRight', 16)}</span></a><a class="btn lg" href="#imkoniyatlar">Imkoniyatlarni ko‘rish</a></div>
    <div class="hero-trust">${SF.badge('Videodan tahlil', 'info')} ${SF.badge('Comment → Direct', 'good')} ${SF.badge('Aqlli Inbox', 'violet')}</div>

    <div class="hero-visual">
      <div class="glow"></div>
      <div class="mock">
        <div class="mock-bar"><div class="dots"><i></i><i></i><i></i></div><div class="url">app.socialflow.ai — boshqaruv paneli</div></div>
        <div class="mock-body">
          <div class="mock-side" id="mock-side">
            ${MOCK_NAV.map((n, i) => `<button class="mi${i === 0 ? ' on' : ''}" type="button" data-mock="${n[0]}"><i></i>${n[1]}</button>`).join('')}
          </div>
          <div class="mock-main" id="mock-main">${mockMain('panel')}</div>
        </div>
      </div>
    </div>
  </section>

  <!-- BEFORE / AFTER -->
  <section class="sect" id="natijalar">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>Natijalar</div><h2>SocialFlow’dan oldin va keyin</h2><p>O‘rtacha 30 kunlik natija: ko‘proq javob, ko‘proq mijoz, ko‘proq sotuv.</p></div>
    <div class="ba-grid">
      <div class="ba-card before reveal">
        <div class="ba-tag">SocialFlow’dan foydalanishdan oldin</div>
        <div class="ba-rows">${BA_ROWS.map((r) => `<div class="ba-row"><div class="top"><span>${r[0]}</span><span class="val">${r[1]}</span></div><div class="ba-track"><span class="ba-fill" style="--w:${r[2]}%"></span></div></div>`).join('')}</div>
      </div>
      <div class="ba-arrow" aria-hidden="true">${ic('arrowRight', 18)}</div>
      <div class="ba-card after reveal">
        <div class="ba-tag">SocialFlow’dan keyin <span class="pill">↑ 30 kunda</span></div>
        <div class="ba-rows">${BA_ROWS_AFTER.map((r) => `<div class="ba-row"><div class="top"><span>${r[0]}</span><span class="val"><span class="ba-num" data-to="${parseInt(r[1], 10)}">${parseInt(r[1], 10)}</span>${r[1].replace(/^\d+/, '')}</span></div><div class="ba-track"><span class="ba-fill" style="--w:${r[2]}%"></span></div></div>`).join('')}</div>
      </div>
    </div>
    <div class="ba-kpis">
      ${[['Sotuvlar', '+214%', '30 kun ichida'], ['Javoblar', '+180%', 'avtomatik javob'], ['Yangi mijozlar', '+3.4×', 'takroriy xarid'], ['Javob vaqti', '−82%', '6 soat → 9 daqiqa']].map((k) => `<div class="ba-kpi reveal"><div class="k">${k[0]}</div><div class="v">${k[1]}</div><div class="d">${k[2]}</div></div>`).join('')}
    </div>
  </section>

  <!-- FEATURES (3 categories) -->
  <section class="sect" id="imkoniyatlar">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>Imkoniyatlar</div><h2>Instagram biznesingiz uchun to‘liq platforma</h2><p>Har bir video uchun alohida qoida, aqlli javoblar va haqiqiy natijalar.</p></div>
    <div class="grid c3">
      ${cat('bolt', 'Instagram avtomatlashtirish', 'Har bir Reels uchun alohida kalit so‘zlar, ommaviy izoh javobi va havolali Direct javobi. Izoh → Direct oqimi to‘liq avtomatik.', `<div class="row" style="gap:6px;flex-wrap:wrap"><span class="kw">NARX</span><span class="kw">KATALOG</span><span class="kw">LINK</span></div>`)}
      ${cat('video', 'AI video tahlil', 'Akkauntdan yoki galereyadan video tanlang. AI mazmun, mavzu, CTA va tavsiyalarni beradi. Har bir video uchun alohida qoida.', `<div class="row" style="gap:8px;align-items:center"><span class="badge info">Ball 8.4 / 10</span><span class="small muted">AI tahlil</span></div>`)}
      ${cat('chart', 'CRM va analitika', 'Lidlar, konversiya, eng yaxshi videolar va avtomatlashtirish statistikasi. Mijozlar va lidlar bitta joyda.', `<div class="bars" style="height:48px">${[30,50,40,70,60,85,75].map(h=>`<div class="b" style="height:${h}%"></div>`).join('')}</div>`)}
    </div>
  </section>

  <!-- HOW IT WORKS (3 steps) -->
  <section class="sect" id="qanday">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>3 qadam</div><h2>Qanday ishlaydi</h2><p>Hisobni ulang, qoidani yozing, natijani kuzating.</p></div>
    <div class="steps-grid">
      ${[['01', 'Instagram ulash', 'Meta orqali rasmiy Instagram Login bilan Professional akkauntni ulang.'], ['02', 'Avtomatlashtirishni sozlash', 'Kalit so‘zlar, ommaviy javob va Direct havolasini kiriting.'], ['03', 'Natijani kuzatish', 'Statistika, lidlar va konversiyani panelda kuzatib boring.']].map(s => `<div class="step-card reveal"><div class="num">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('')}
    </div>
  </section>

  <!-- PRODUCT DEMO (Comment -> Direct) -->
  <section class="sect" id="demolar">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>Jonli namoyish</div><h2>Comment → Direct qanday ishlaydi</h2><p>Tugmani bosing va qadamlarni birma-bir ko‘ring.</p></div>
    <div class="demo-shell">
      <div class="demo-phone">
        <div class="ph-head"><div class="avatar">DS</div><div class="grow"><div class="small" style="font-weight:700">dilnoza_store</div><div class="small muted">Reels · “Yangi kolleksiya”</div></div>${ic('video', 18)}</div>
        <div class="ph-body" id="demo-body"><div class="bubble in">NARX kerak edi <div class="meta">@mijoz · hozir</div></div></div>
        <button class="btn primary block" id="demo-run">Namoyishni boshlash</button>
      </div>
      <div class="demo-steps" id="demo-steps">
        ${[['1', 'Kalit so‘z topildi', 'Izohda “NARX” so‘zi aniqlandi.'], ['2', 'Ommaviy javob', 'Izoh ostiga javob yuborildi.'], ['3', 'Direct xabar', 'Havola bilan shaxsiy xabar yuborildi.'], ['4', 'CRM yozuvi', 'Yangi mijoz lid sifatida saqlandi.']].map(s => `<div class="demo-step"><div class="n">${s[0]}</div><div><strong>${s[1]}</strong><div class="small muted">${s[2]}</div></div></div>`).join('')}
      </div>
    </div>
  </section>

  <!-- PRICING -->
  <section class="sect" id="tariflar">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>Tariflar</div><h2>Biznesingizga mos tarif</h2><p>Bepul tarifda boshlang, o‘sganingizda kengaytiring.</p></div>
    <div class="grid c4">
      ${SF.PLANS_PUBLIC.map((p, i) => `<div class="card plan ${i === 2 ? 'pop' : ''} reveal"><div class="row between"><strong>${p[0]}</strong>${i === 2 ? SF.badge('Ommabop', 'good') : ''}</div><div class="price">${p[1] === 'Bepul' || p[1] === '0' ? 'Bepul' : p[1]}</div><ul>${p[2].map(f => `<li>${f}</li>`).join('')}</ul><a class="btn ${i === 2 ? 'primary' : ''} mt" href="#/register">Tanlash</a></div>`).join('')}
    </div>
  </section>

  <!-- FAQ -->
  <section class="sect" id="savollar">
    <div class="sect-head center reveal"><div class="eyebrow"><span class="dot"></span>Savol-javob</div><h2>Ko‘p so‘raladigan savollar</h2></div>
    <div class="col" style="max-width:820px;margin:0 auto">
      ${[['Instagram qanday ulanadi?', 'Meta’ning rasmiy Instagram Login (OAuth) oqimi orqali. Tokenlar shifrlangan holda saqlanadi.'],
        ['Har bir video uchun alohida qoida kerakmi?', 'Ha. Har bir Reels uchun o‘z kalit so‘zlari, ommaviy javobi va Direct havolasi bo‘ladi.'],
        ['Video yaratib beradimi?', 'Yo‘q. Platforma video yaratmaydi — mavjud videoni tahlil qiladi va tavsiya beradi.'],
        ['Ma’lumotlarim xavfsizmi?', 'Ha. Reklama uchun sotilmaydi, istalgan vaqtda o‘chirishingiz mumkin.']].map(f => `<details class="faq-item reveal"><summary>${f[0]}</summary><div class="faq-a">${f[1]}</div></details>`).join('')}
    </div>
  </section>

  <section class="sect"><div class="cta-band"><h2>Bugun birinchi avtomatlashtirishni yarating</h2><p>Bepul tarifda sinab ko‘ring — karta talab qilinmaydi.</p><a class="btn primary lg" href="#/register">Bepul boshlash <span class="ar">${ic('arrowRight', 16)}</span></a></div></section>

  <footer class="footer"><div class="footer-grid">
    <div>${SF.logo()}<p class="small mt">Instagram biznesingiz uchun aqlli avtomatlashtirish platformasi.</p></div>
    <div><h4>Mahsulot</h4><a href="#imkoniyatlar">Imkoniyatlar</a><a href="#qanday">Qanday ishlaydi</a><a href="#tariflar">Tariflar</a><a href="#savollar">Savollar</a></div>
    <div><h4>Ilova</h4><a href="#/login">Kirish</a><a href="#/register">Ro‘yxatdan o‘tish</a></div>
    <div><h4>Huquqiy</h4><a href="#/legal/privacy">Maxfiylik siyosati</a><a href="#/legal/terms">Foydalanish shartlari</a><a href="#/legal/data-deletion">Ma’lumotni o‘chirish</a></div>
  </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} SocialFlow AI. Barcha huquqlar himoyalangan.</span><span>O‘zbek tilida ishlaydi · Meta Instagram API</span></div></footer>
  </div>`;
}

let demoBusy = false;
function bindLanding() {
  const nav = document.getElementById('lnav');
  const onScroll = () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.removeEventListener('scroll', onScroll); window.addEventListener('scroll', onScroll); onScroll();
  const b = document.getElementById('burger'), m = document.getElementById('mmenu');
  if (b && m) b.onclick = () => m.classList.toggle('open');
  if (m) m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => m.classList.remove('open')));
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#/') || href === '#') return;
    a.addEventListener('click', (e) => {
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); try { history.replaceState(null, '', '#' + id); } catch (err) {} if (m) m.classList.remove('open'); }
    });
  });
  const run = document.getElementById('demo-run');
  if (run) run.onclick = () => runDemo();
  const side = document.getElementById('mock-side'), mmain = document.getElementById('mock-main');
  if (side && mmain) {
    side.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mock]');
      if (!btn) return;
      side.querySelectorAll('.mi').forEach((m) => m.classList.toggle('on', m === btn));
      mmain.classList.remove('swap');
      void mmain.offsetWidth;
      mmain.innerHTML = mockMain(btn.dataset.mock);
      mmain.classList.add('swap');
    });
  }
  initGrowStats();
  initReveals();
}
function countTo(el) {
  if (!el || el.dataset.done) return;
  el.dataset.done = '1';
  const target = parseInt(el.dataset.to, 10);
  if (!target && target !== 0) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.requestAnimationFrame) { el.textContent = String(target); return; }
  const t0 = performance.now();
  const step = (now) => {
    if (!el.isConnected) return;
    const p = Math.min(1, (now - t0) / 900);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function initGrowStats() {
  const cards = document.querySelectorAll('.ba-card');
  if (!cards.length) return;
  const show = (el) => {
    el.classList.add('in');
    el.querySelectorAll('.ba-num[data-to]').forEach(countTo);
  };
  if (!('IntersectionObserver' in window)) { cards.forEach(show); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.25 });
  cards.forEach((el) => io.observe(el));
}
function runDemo() {
  const steps = document.querySelectorAll('#demo-steps .demo-step');
  const body = document.getElementById('demo-body');
  const btn = document.getElementById('demo-run');
  if (!steps.length || demoBusy) return;
  demoBusy = true;
  if (btn) { btn.disabled = true; btn.textContent = 'Namoyish ketmoqda…'; }
  if (body) body.innerHTML = '<div class="bubble in">NARX kerak edi<div class="meta">@mijoz · hozir</div></div>';
  steps.forEach(s => s.classList.remove('on'));
  const bubble = (html) => { if (body) { const d = document.createElement('div'); d.className = 'bubble out'; d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; } };
  const seq = [
    () => steps[0] && steps[0].classList.add('on'),
    () => { steps[1] && steps[1].classList.add('on'); bubble('Assalomu alaykum! Ma’lumotni Direct orqali yubordik.<div class="meta">dilnoza_store · avtomatik</div>'); },
    () => { steps[2] && steps[2].classList.add('on'); bubble('Salom! Siz so‘ragan katalog: socialflow.ai/katalog<div class="meta">Direct · havola bilan</div>'); },
    () => { steps[3] && steps[3].classList.add('on'); bubble('Rahmat! Sizga katalog yubordik.<div class="meta">mijoz</div>'); }
  ];
  seq.forEach((fn, i) => setTimeout(fn, 420 * (i + 1)));
  setTimeout(() => { demoBusy = false; if (btn) { btn.disabled = false; btn.textContent = 'Yana ko‘rish'; } }, 2400);
}
function initReveals() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => { entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
  items.forEach((el) => {
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal')) : [];
    const i = Math.max(0, sibs.indexOf(el));
    el.classList.add('d' + Math.min(4, i % 4 + 1));
    io.observe(el);
  });
}
window.initReveals = initReveals;
})();