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

  if (route === '' || route === 'home') { root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI — Instagram avtomatlashtirish'; return; }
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
function landingView() {
  const feature = (name, title, text) => `<div class="card feat hover reveal"><div class="feat-ic">${ic(name, 20)}</div><h3>${title}</h3><p>${text}</p></div>`;
  return `<div class="land">
  <div class="nav" id="lnav">${SF.logo()}
    <div class="nav-links">
      <a href="#imkoniyatlar">Imkoniyatlar</a><a href="#demolar">Namoyish</a><a href="#qanday">Qanday ishlaydi</a><a href="#tariflar">Tariflar</a><a href="#savollar">Savollar</a>
    </div>
    <div class="nav-cta"><a class="btn ghost hide-sm" href="#/login">Kirish</a><a class="btn primary" href="#/register">Bepul boshlash</a>
      <button class="burger" id="burger" aria-label="Menyu">${ic('menu', 20)}</button></div>
  </div>
  <div class="mobile-menu" id="mmenu"><a href="#imkoniyatlar">Imkoniyatlar</a><a href="#demolar">Namoyish</a><a href="#qanday">Qanday ishlaydi</a><a href="#tariflar">Tariflar</a><a href="#savollar">Savollar</a><div class="mm-cta"><a class="btn ghost" href="#/login">Kirish</a><a class="btn primary" href="#/register">Bepul boshlash</a></div></div>

  <section class="hero">
    <div class="hero-glow"></div>
    <div class="eyebrow"><span class="dot"></span>Meta Instagram API bilan ishlaydi</div>
    <h1>Instagram’dagi har bir izoh —<br><span class="grad-text">yangi mijozga aylanadi</span></h1>
    <p class="lead">Videolaringizni AI bilan tahlil qiling, har bir Reels uchun alohida kalit so‘z, ommaviy izoh javobi va havolali Direct javobini sozlang. Hammasi avtomatik, o‘zbek tilida.</p>
    <div class="row"><a class="btn primary lg" href="#/register">Bepul boshlash <span class="ar">${ic('arrowRight', 16)}</span></a><a class="btn lg" href="#demolar">Namoyishni ko‘rish</a></div>
    <div class="hero-trust">${SF.badge('Videodan tahlil', 'info')} ${SF.badge('Comment → Direct', 'good')} ${SF.badge('Aqlli Inbox', 'violet')} ${SF.badge('CRM va analitika', '')}</div>

    <div class="hero-visual">
      <div class="glow"></div>
      <div class="mock">
        <div class="mock-bar"><div class="dots"><i></i><i></i><i></i></div><div class="url">socialflow.ai — boshqaruv paneli</div></div>
        <div class="mock-body">
          <div class="mock-side">
            <div class="mi on"><i></i>Boshqaruv paneli</div><div class="mi"><i></i>Instagram hisoblar</div><div class="mi"><i></i>Avtomatlashtirish</div><div class="mi"><i></i>Video tahlilchi</div><div class="mi"><i></i>Smart Inbox</div><div class="mi"><i></i>Mijozlar</div>
          </div>
          <div class="mock-main">
            <div class="mock-kpis">
              <div class="mock-kpi"><div class="k">Bugungi javoblar</div><div class="v">128</div><div class="d">+18% kechaga nisbatan</div></div>
              <div class="mock-kpi"><div class="k">Yangi mijozlar</div><div class="v">37</div><div class="d">+9 bugun</div></div>
              <div class="mock-kpi"><div class="k">Faol qoidalar</div><div class="v">14</div><div class="d">6 video uchun</div></div>
            </div>
            <div class="mock-chart"><div class="small muted">Haftalik javoblar</div><div class="bars">${[42, 58, 51, 74, 66, 88, 96].map((h, i) => `<div class="b" style="height:${h}%;animation-delay:${i * .05}s"></div>`).join('')}</div></div>
            <div class="row" style="gap:8px"><span class="kw">NARX</span><span class="kw">KATALOG</span><span class="kw">LINK</span><span class="kw">KERAK</span><span class="kw">INFO</span></div>
          </div>
        </div>
      </div>
      <div class="float-card f1"><div class="ic">${ic('message', 15)}</div><div><strong>Yangi izoh</strong><div class="small muted">“NARX kerak” — Direct yuborildi</div></div></div>
      <div class="float-card f2"><div class="ic">${ic('video', 15)}</div><div><strong>Video tahlili</strong><div class="small muted">Kalit so‘zlar topildi: 5 ta</div></div></div>
    </div>
  </section>

  <section class="section" id="imkoniyatlar">
    <div class="container">
      <div class="section-head reveal"><div class="eyebrow">Imkoniyatlar</div><h2>Instagram biznesingiz uchun to‘liq avtomatlashtirish</h2><p>Har bir qadam — AI tomonidan boshqariladi, inson aralashuvisiz.</p></div>
      <div class="grid g3">
        ${feature('video', 'Video tahlilchi', 'Har bir Reels ni AI bilan tahlil qiling, kontekst va kalit so‘zlarni avtomatik chiqaring.')}
        ${feature('message', 'Izohga avto-javob', 'Kalit so‘zga mos shablon bilan izohlarga sekundlar ichida javob yuboring.')}
        ${feature('inbox', 'Smart Inbox', 'Barcha Direct va izohlarni bir joyda, mijoz holati bilan boshqaring.')}
        ${feature('users', 'Mijozlar (CRM)', 'Har bir mijozni bosqichlar bo‘yicha kuzating va sotuvga olib boring.')}
        ${feature('chart', 'Analitika', 'Javoblar, konversiya va video samaradorligini kuzating.')}
        ${feature('shield', 'Xavfsiz va ishonchli', 'Meta Instagram API, OAuth, ma’lumotlar shifrlangan.')}
      </div>
    </div>
  </section>

  <section class="section alt" id="demolar">
    <div class="container">
      <div class="section-head reveal"><div class="eyebrow">Namoyish</div><h2>Qanday ishlaydi — jonli namoyish</h2><p>Quyidagi demo orqali SocialFlow AI qanday ishlashini ko‘ring. “Namoyishni boshlash” tugmasini bosing.</p></div>
      <div class="demo-wrap reveal">
        <div class="demo-card">
          <div class="demo-bar"><div class="dots"><i></i><i></i><i></i></div><div class="url">socialflow.ai — demo</div><div class="badge good" style="margin-left:auto">jonli</div></div>
          <div class="demo-body" id="demo-body"></div>
          <div class="demo-foot">
            <div class="demo-steps" id="demo-steps">
              <div class="demo-step"><span class="n">1</span>Izoh keladi</div>
              <div class="demo-step"><span class="n">2</span>AI tahlil qiladi</div>
              <div class="demo-step"><span class="n">3</span>Direct yuboriladi</div>
              <div class="demo-step"><span class="n">4</span>Mijoz javob beradi</div>
            </div>
            <button class="btn primary" id="demo-run">Namoyishni boshlash</button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="qanday">
    <div class="container">
      <div class="section-head reveal"><div class="eyebrow">Qanday ishlaydi</div><h2>3 qadamda to‘liq avtomatlashtirish</h2></div>
      <div class="grid g3">
        <div class="card step reveal"><div class="n">1</div><h3>Instagram ulang</h3><p>OAuth orqali hisobingizni xavfsiz ulang.</p></div>
        <div class="card step reveal"><div class="n">2</div><h3>Qoida yarating</h3><p>Video, kalit so‘z va javob shablonini tanlang.</p></div>
        <div class="card step reveal"><div class="n">3</div><h3>Avtomatik ishga tushadi</h3><p>Har bir izohga AI javob beradi, Direct yuboradi.</p></div>
      </div>
    </div>
  </section>

  <section class="section alt" id="tariflar">
    <div class="container">
      <div class="section-head reveal"><div class="eyebrow">Tariflar</div><h2>Har bir biznes uchun tarif</h2><p>Bepul boshlang, kerak bo‘lsa keyinroq yangilang.</p></div>
      <div class="grid g4" style="max-width:1100px;margin:0 auto">
       ${SF.PLANS_PUBLIC.map((p, i) => `<div class="card plan ${i === 2 ? 'pop' : ''} reveal"><div class="row between"><strong>${p[0]}</strong>${i === 2 ? SF.badge('OMMABOP', 'good') : ''}</div><div class="price">${p[1] === 'Bepul' || p[1] === '0' ? 'Bepul' : p[1]}</div><ul>${p[2].map(f => `<li>${f}</li>`).join('')}</ul><a class="btn ${i === 2 ? 'primary' : ''} mt" href="#/register">Tanlash</a></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="savollar">
    <div class="container">
      <div class="section-head reveal"><div class="eyebrow">Savollar</div><h2>Tez-tez so‘raladigan savollar</h2></div>
      <div class="faq">
        <details class="reveal"><summary>Instagram API qanday ishlaydi?</summary><p>Meta Instagram Graph API orqali rasmiy va xavfsiz ulanish.</p></details>
        <details class="reveal"><summary>Bepul tarifda qanday cheklovlar bor?</summary><p>Bepul tarifda 1 hisob, 3 qoida, 50 javob/oy. To‘liq imkoniyatlar uchun yangilang.</p></details>
        <details class="reveal"><summary>Ma’lumotlarim xavfsizmi?</summary><p>Ha, barcha ma’lumotlar shifrlangan va Meta standartlariga mos.</p></details>
        <details class="reveal"><summary>To‘lovni qanday amalga oshiraman?</summary><p>Stripe orqali xavfsiz to‘lov. Istalgan vaqtda bekor qilish mumkin.</p></details>
      </div>
    </div>
  </section>

  <footer class="foot">
    <div class="container">
      <div class="row between wrap"><div>${SF.logo()}<p class="small muted" style="margin-top:8px">Instagram avtomatlashtirish platformasi</p></div>
      <div class="foot-links"><a href="#/legal/privacy">Maxfiylik</a><a href="#/legal/terms">Shartlar</a><a href="#/legal/dpa">DPA</a></div></div>
      <div class="small muted" style="margin-top:16px;text-align:center">© 2026 SocialFlow AI. Barcha huquqlar himoyalangan.</div>
    </div>
  </footer>
</div>`;
}

let demoBusy = false;
let demoTimers = [];
function clearDemoTimers() { demoTimers.forEach((t) => clearTimeout(t)); demoTimers = []; }
function bindLanding() {
  const nav = document.getElementById('lnav');
  const onScroll = () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.removeEventListener('scroll', onScroll); window.addEventListener('scroll', onScroll); onScroll();
  const b = document.getElementById('burger'), m = document.getElementById('mmenu');
  if (b && m) b.onclick = () => m.classList.toggle('open');
  if (m) m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => m.classList.remove('open')));
  const run = document.getElementById('demo-run');
  if (run) run.onclick = () => runDemo();
  initReveals();
}
function runDemo() {
  const steps = document.querySelectorAll('#demo-steps .demo-step');
  const body = document.getElementById('demo-body');
  const btn = document.getElementById('demo-run');
  if (!steps.length || demoBusy) return;
  demoBusy = true;
  clearDemoTimers();
  if (btn) { btn.disabled = true; btn.textContent = 'Yuklanmoqda…'; btn.classList.add('is-loading'); }
  if (body) body.innerHTML = '';
  steps.forEach(s => s.classList.remove('on'));

  const bubble = (html, cls) => {
    if (!body) return;
    const d = document.createElement('div');
    d.className = 'bubble ' + (cls || 'out') + ' demo-bubble';
    d.innerHTML = html;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
  };

  // 0-2s: initial state and first message smooth entry
  bubble('NARX kerak edi<div class="meta">@mijoz · hozir</div>', 'in');
  if (steps[0]) steps[0].classList.add('on');

  // 2-4s: second message
  demoTimers.push(setTimeout(() => {
    if (steps[1]) steps[1].classList.add('on');
    bubble('Assalomu alaykum! Ma’lumotni Direct orqali yubordik.<div class="meta">dilnoza_store · avtomatik</div>', 'out');
  }, 2000));

  // 4-6s: third message
  demoTimers.push(setTimeout(() => {
    if (steps[2]) steps[2].classList.add('on');
    bubble('Salom! Siz so‘ragan katalog: socialflow.ai/katalog<div class="meta">Direct · havola bilan</div>', 'out');
  }, 4000));

  demoTimers.push(setTimeout(() => {
    if (steps[3]) steps[3].classList.add('on');
    bubble('Rahmat! Sizga katalog yubordik.<div class="meta">mijoz</div>', 'in');
  }, 6000));

  demoTimers.push(setTimeout(() => {
    demoBusy = false;
    clearDemoTimers();
    if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); btn.textContent = 'Yana ko‘rish'; }
  }, 8200));
}
function initReveals() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => { entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
  items.forEach((el, i) => { el.classList.add('d' + Math.min(4, i % 4 + 1)); io.observe(el); });
}
window.initReveals = initReveals;
})();