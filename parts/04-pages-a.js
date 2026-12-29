/* SocialFlow AI v3 — sahifalar 1: boshqaruv paneli, Instagram hisoblar va kontent markazi */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc, ic, badge, empty, warn, card, stat, num, pct } = SF;

const MEDIA_KIND = { VIDEO: 'Video', REELS: 'Reels', IMAGE: 'Rasm', CAROUSEL_ALBUM: 'Karusel' };
const kindLabel = (m) => MEDIA_KIND[m] || m || 'Kontent';

/* =================== BOSHQARUV PANELI =================== */
ROUTES.dashboard = { title: 'Boshqaruv paneli', fn: async (pg) => {
  const d = await SF.api('/api/dashboard');
  const t = d.totals || {};
  let an = { series: [] }; try { an = await SF.api('/api/analytics'); } catch (e) {}
  let autos = []; try { autos = (await SF.api('/api/automations')).automations || []; } catch (e) {}
  const series = (an.series || d.series || []);
  const maxF = Math.max(1, ...series.map(s => Number(s.followers) || 0));
  const videos = d.videos || [];
  const plan = d.plan || { name: 'Bepul' };
  const limits = d.limits || { accounts: 5, automations: 15, ai: 2000 };
  const totalReplies = t.total_replies ?? t.automation_runs ?? t.messages_sent ?? 0;
  const todayReplies = t.today_replies ?? 0;
  pg.innerHTML = `
  <div class="card welcome mb">
    <div class="row between">
      <div><div class="small muted">Xush kelibsiz${SF.state.me && SF.state.me.user ? ', ' + esc(SF.state.me.user.name) : ''}</div>
        <h2 style="margin-top:2px">Bugungi natijalar</h2>
        <div class="small muted" style="margin-top:4px">${esc(SF.date(new Date().toISOString()))} holatiga ko‘ra</div></div>
      <div class="row" style="gap:8px">${badge(plan.name + ' tarifi', 'good')}<a class="btn sm" href="#/automations/new">${ic('plus', 14)} Yangi qoida</a></div>
    </div>
  </div>
  <div class="grid c4">
    ${stat('Jami avtomatik javoblar', num(totalReplies), 'Barcha qoidalar bo‘yicha', 'bolt')}
    ${stat('Bugungi javoblar', num(todayReplies), 'Oxirgi 24 soat', 'message')}
    ${stat('Yangi mijozlar', num(t.new_leads), 'CRM’dagi yangi lidlar', 'users')}
    ${stat('Direct xabarlar', num(t.direct_messages), 'Yuborilgan: ' + num(t.messages_sent), 'inbox')}
  </div>
  <div class="grid c4 mt">
    ${stat('Faol avtomatlashtirishlar', num(autos.filter(a => a.status === 'active').length || t.active_automations), 'Xatolar: ' + num(t.automation_errors), 'target')}
    ${stat('Obunachilar', num(t.followers), 'O‘sish: ' + (Number(t.follower_growth) >= 0 ? '+' : '') + num(t.follower_growth), 'camera')}
    ${stat('Qamrov', num(t.reach), 'Ko‘rsatishlar: ' + num(t.impressions), 'eye')}
    ${stat('Konversiya', pct(t.conversion_rate), 'Lidlar: ' + num(t.new_leads), 'chart')}
  </div>

  <div class="grid c2 mt">
    <div class="card"><div class="row between mb"><h3>Obunachilar o‘sishi</h3><span class="badge">${series.length} kun</span></div>
      ${series.length ? `<div class="bars">${series.map((s, i) => `<div class="b" style="height:${Math.max(4, Math.round(100 * (Number(s.followers) || 0) / maxF))}%;animation-delay:${i * 0.03}s" title="${esc(SF.dateShort(s.day))}: ${num(s.followers)}"></div>`).join('')}</div>
      <div class="small muted mt">Oxirgi nuqta: ${esc(SF.dateShort(series[series.length - 1].day))} · ${num(series[series.length - 1].followers)} obunachi</div>`
      : empty('Hozircha ma’lumot yo‘q', 'Instagram hisobni ulang va sinxronlang — grafik shundan keyin to‘ladi.')}
    </div>
    <div class="card"><div class="row between mb"><h3>AI maslahat</h3><a class="btn sm" href="#/advisor">Maslahatchini ochish</a></div>
      ${d.ai_advice ? `<div class="pre small mt">${esc(String(d.ai_advice.content).slice(0, 700))}${String(d.ai_advice.content).length > 700 ? '…' : ''}</div><div class="small muted mt">${esc(SF.date(d.ai_advice.created_at))}</div>`
      : empty('Hozircha tavsiya yo‘q', 'AI maslahatchini ishga tushiring — u haqiqiy ma’lumotlar asosida tavsiya beradi.')}
    </div>
  </div>

  <div class="card mt"><div class="row between mb"><h3>Videolar bo‘yicha natijalar</h3><a class="btn sm" href="#/automations">Barcha qoidalar</a></div>
    ${videos.length ? `<div class="vid-rows">${videos.map(v => `<div class="vid-row">
      <div class="vid-thumb">${v.thumbnail_url ? `<img src="${esc(v.thumbnail_url)}" alt="">` : ic('video', 20)}<span class="play-mini">${ic('play', 12)}</span></div>
      <div class="grow" style="min-width:0"><div style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.caption || 'Video')}</div>
        <div class="small muted">${esc(kindLabel(v.media_type))} · ${esc(SF.dateShort(v.timestamp))}${v.ai_score ? ' · AI bahosi: ' + v.ai_score : ''}</div></div>
      <div class="vid-nums"><div><strong>${num(v.replies)}</strong><div class="small muted">javob</div></div><div><strong>${num(v.leads)}</strong><div class="small muted">lid</div></div><div><strong>${num(v.comments)}</strong><div class="small muted">izoh</div></div></div>
      <a class="btn sm" href="#/video?media=${encodeURIComponent(v.id || '')}">Tahlil</a></div>`).join('')}</div>`
    : empty('Hozircha video natijalari yo‘q', 'Video tahlilchi orqali videoni tanlang va qoida yarating.')}
  </div>

  <div class="grid c3 mt">
    <div class="card"><h3>Hisoblar holati</h3>
      ${(d.accounts || []).length ? d.accounts.map(a => `<div class="list-item row between"><span class="row" style="gap:6px">${ic('camera', 15)} @${esc(a.username)} ${a.is_demo ? badge('namoyish', 'warn') : ''}</span>${a.status === 'connected' ? badge('ulangan', 'good') : badge('uzilgan', 'bad')}</div>`).join('') : empty('Hisob yo‘q', 'Instagram hisobni ulang.')}
      <a class="btn sm mt" href="#/accounts">Hisoblarni boshqarish</a></div>
    <div class="card"><h3>Tarif va limitlar</h3>
      <div class="kv"><span>Tarif</span><strong>${esc(plan.name)}</strong></div>
      <div class="kv"><span>Hisoblar</span><strong>${num(t.accounts)} / ${num(limits.accounts)}</strong></div>
      <div class="kv"><span>Avtomatlashtirish</span><strong>${num(autos.length)} / ${num(limits.automations)}</strong></div>
      <div class="kv"><span>AI so‘rovlar</span><strong>${num(t.ai_usage)} / ${num(limits.ai)}</strong></div>
      <a class="btn sm mt" href="#/billing">Tarifni ko‘rish</a></div>
    <div class="card"><h3>Oxirgi faoliyat</h3>
      ${(d.recent_activity || []).length ? d.recent_activity.slice(0, 6).map(a => `<div class="list-item"><div class="small" style="font-weight:600">${esc(a.action)}${a.detail ? ' · ' + esc(a.detail) : ''}</div><div class="small muted">${esc(a.name || 'tizim')} · ${esc(SF.ago(a.created_at))}</div></div>`).join('') : empty('Faoliyat yo‘q', 'Qoidalar ishlaganda shu yerda ko‘rinadi.')}
    </div>
  </div>`;
} };

/* =================== INSTAGRAM HISOBLAR =================== */
const accState = SF.acc = { activeId: null, tab: 'all', media: [], loading: false, error: '' };

ROUTES.accounts = { title: 'Instagram hisoblar', fn: async (pg) => {
  const d = await SF.api('/api/accounts');
  const list = d.accounts || [];
  if (!accState.activeId && list.length) accState.activeId = list[0].id;
  const active = list.find(a => a.id === accState.activeId) || list[0] || null;
  const initials = (u) => String(u || 'S').slice(0, 2).toUpperCase();

  const accCard = (a) => `<div class="card acc-card ${active && active.id === a.id ? 'sel' : ''}" ${a.id === accState.activeId ? '' : `data-act="accPick" data-id="${a.id}"`}>
    <div class="row between">
      <div class="row" style="gap:10px;min-width:0">
        <div class="avatar lg">${a.profile_picture_url ? `<img src="${esc(a.profile_picture_url)}" alt="">` : esc(initials(a.username))}</div>
        <div style="min-width:0"><div class="row" style="gap:6px"><strong style="overflow:hidden;text-overflow:ellipsis">@${esc(a.username)}</strong>${a.is_demo ? badge('namoyish', 'warn') : ''}</div>
          <div class="small muted">${esc(a.name || a.account_type || 'Instagram Professional')}</div></div>
      </div>
      ${a.status === 'connected' ? badge('ulangan', 'good') : a.status === 'expired' ? badge('muddati o‘tgan', 'warn') : badge('uzilgan', 'bad')}
    </div>
    <div class="acc-stats">
      <div><strong>${num(a.followers_count ?? a.followers)}</strong><span>obunachi</span></div>
      <div><strong>${num(a.media_count ?? a.posts)}</strong><span>post</span></div>
      <div><strong>${num(a.reels_count)}</strong><span>Reels</span></div>
    </div>
    <div class="small muted">Oxirgi sinxron: ${esc(SF.date(a.last_sync))}${a.token_expires_at ? ' · Token: ' + esc(SF.dateShort(a.token_expires_at)) : ''}</div>
    <div class="row mt" style="gap:6px">
      <button class="btn sm" data-act="accSync" data-id="${a.id}">${ic('refresh', 14)} Sinxron</button>
      ${a.status !== 'connected' ? `<button class="btn sm" data-act="accReconnect" data-id="${a.id}">Qayta ulash</button>` : ''}
      <button class="btn sm" data-act="accOpen" data-id="${a.id}">Kontentlar</button>
      <button class="btn sm danger" data-act="accDelete" data-id="${a.id}">${ic('trash', 14)}</button>
    </div>
  </div>`;

  pg.innerHTML = `
  <div class="card mb">
    <div class="row between">
      <div><h3>Instagram hisob markazi</h3><p class="small muted" style="margin-top:4px">Professional akkauntni ulang — barcha funksiyalar shu akkaunt ma’lumotlari bilan ishlaydi.</p></div>
      <div class="row"><span class="small muted">${list.length}/${num(d.limit)} hisob</span><button class="btn primary" data-act="oauthStart">${ic('camera', 16)} Hisob ulash</button></div>
    </div>
  </div>
  <div class="grid c2">
    <div class="grid" id="acc-list">${list.length ? list.map(accCard).join('') : card(empty('Hozircha hisob yo‘q', 'Rasmiy Instagram Login orqali Professional akkauntni ulang.'))}</div>
    <div class="card"><h3>Kontent markazi</h3>
      <p class="small muted" style="margin:6px 0 10px">${active ? '@' + esc(active.username) + ' akkauntidagi Reels va postlar. API ruxsati doirasida.' : 'Avval hisob ulang.'}</p>
      ${active ? `<div class="tabs" id="media-tabs">${[['all', 'Barchasi'], ['VIDEO', 'Reels'], ['IMAGE', 'Rasmlar']].map(x => `<button class="tab ${accState.tab === x[0] ? 'active' : ''}" data-act="accMediaTab" data-tab="${x[0]}">${x[1]}</button>`).join('')}</div><div id="media-box">${SF.skeleton(1)}</div>` : empty('Kontent yo‘q', '')}
    </div>
  </div>
  ${!active ? '' : ''}`;

  if (active) loadMedia(active.id);
} };

async function loadMedia(id) {
  const box = document.getElementById('media-box');
  if (!box) return;
  box.innerHTML = `<div class="small muted">${ic('refresh', 14)} Yuklanmoqda…</div>`;
  try {
    const r = await SF.api('/api/accounts/' + id + '/media');
    accState.media = r.media || [];
    accState.error = '';
  } catch (e) { accState.media = []; accState.error = e.message; }
  renderMedia();
}
function renderMedia() {
  const box = document.getElementById('media-box');
  if (!box) return;
  if (accState.error) { box.innerHTML = `<div class="err-box">${esc(accState.error)}</div>`; return; }
  let items = accState.media;
  if (accState.tab !== 'all') items = items.filter(m => (m.media_type || '').toUpperCase().indexOf(accState.tab) === 0 || (accState.tab === 'VIDEO' && /VIDEO|REELS/.test(m.media_type || '')));
  if (!items.length) { box.innerHTML = empty('Kontent topilmadi', 'Bu akkauntda tanlangan turdagi kontent yo‘q yoki API ruxsati yetarli emas.'); return; }
  box.innerHTML = `<div class="media-grid">${items.map(m => `
    <div class="media-card" data-act="mediaOpen" data-id="${esc(m.id)}">
      <div class="media-thumb">${m.thumbnail_url || m.media_url ? `<img src="${esc(m.thumbnail_url || m.media_url)}" alt="" loading="lazy">` : ic('image', 26)}${/VIDEO|REELS/.test(m.media_type || '') ? `<span class="play-badge">${ic('play', 14)}</span>` : ''}${m.media_type === 'REELS' ? `<span class="media-kind">Reels</span>` : ''}</div>
      <div class="media-meta"><div class="small" style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((m.caption || 'Izohsiz video').slice(0, 42))}</div>
        <div class="small muted row" style="gap:8px"><span>${ic('heart', 12)} ${num(m.like_count)}</span><span>${ic('comment', 12)} ${num(m.comments_count)}</span>${m.view_count ? `<span>${ic('eye', 12)} ${num(m.view_count)}</span>` : ''}</div>
        <div class="small muted">${esc(SF.dateShort(m.timestamp))}</div></div>
    </div>`).join('')}</div>`;
}
SF.act.accMediaTab = (d) => { accState.tab = d.tab; renderMedia(); };
SF.act.accPick = (d) => { accState.activeId = Number(d.id); SF.render(); };
SF.act.accOpen = (d) => { accState.activeId = Number(d.id); SF.render(); };
SF.act.mediaOpen = (d) => {
  const m = accState.media.find(x => String(x.id) === String(d.id));
  if (!m) return;
  const isVid = /VIDEO|REELS/.test(m.media_type || '');
  SF.modal('Kontent ma’lumotlari', `
    <div class="media-prev">${isVid && m.media_url ? `<video src="${esc(m.media_url)}" controls playsinline poster="${esc(m.thumbnail_url || '')}"></video>` : `<img src="${esc(m.thumbnail_url || m.media_url || '')}" alt="">`}</div>
    <div class="small muted mt">${esc(kindLabel(m.media_type))} · ${esc(SF.date(m.timestamp))}</div>
    <p class="mt small pre">${esc(m.caption || 'Izoh yo‘q')}</p>
    <div class="grid c3 mt" style="gap:8px">
      <div class="mini-stat"><strong>${num(m.like_count)}</strong><span>layk</span></div>
      <div class="mini-stat"><strong>${num(m.comments_count)}</strong><span>izoh</span></div>
      <div class="mini-stat"><strong>${m.view_count ? num(m.view_count) : '—'}</strong><span>ko‘rish</span></div>
    </div>
    <div class="small muted mt">Jalb qilish darajasi: <strong>${m.engagement_rate ? pct(m.engagement_rate) : '—'}</strong>${m.reach ? ' · Qamrov: ' + num(m.reach) : ''}</div>
    <div class="row mt">
      <a class="btn primary" href="#/video?media=${encodeURIComponent(m.id)}" data-act="closeModal">Video tahlil</a>
      <a class="btn" href="#/automations/new?media=${encodeURIComponent(m.id)}" data-act="closeModal">Avtomatlashtirish yaratish</a>
      ${m.permalink ? `<a class="btn ghost" href="${esc(m.permalink)}" target="_blank" rel="noopener">Instagram’da ochish</a>` : ''}
    </div>`);
};
SF.act.oauthStart = async () => {
  try { const r = await SF.api('/api/accounts/oauth/start'); if (r.url) location.href = r.url; else SF.toast('Meta sozlamalari to‘liq emas.'); }
  catch (e) {
    SF.modal('Meta sozlamalari kerak', `<div class="warn-box mb">${esc(e.message)}</div><p class="small muted">Meta ilovasi sozlamalarida <span class="mono">META_APP_ID</span>, <span class="mono">META_APP_SECRET</span> va <span class="mono">META_REDIRECT_URI</span> qiymatlarini kiriting, serverni qayta ishga tushiring. Ilova: developers.facebook.com → “Instagram API with Instagram Login”.</p><div class="row mt"><button class="btn" data-act="demoConnectAsk">Namoyish hisobini qo‘shish</button><button class="btn ghost" data-act="closeModal">Yopish</button></div>`);
  }
};
SF.act.demoConnectAsk = () => {
  SF.modal('Namoyish hisobi', `<form data-form="demoConnect"><p class="small muted mb">Namoyish hisobi haqiqiy Instagram ma’lumoti emas — interfeysni sinash uchun.</p><div class="field"><label class="f">Foydalanuvchi nomi</label><input name="username" placeholder="namoyish_brend" maxlength="60"></div><button class="btn primary">Qo‘shish</button></form>`);
};
SF.form.demoConnect = async (f, fd) => {
  try { const r = await SF.api('/api/accounts/demo-connect', { method: 'POST', body: { username: fd.get('username') } }); SF.closeModal(); SF.toast(r.message); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.accSync = async (d) => {
  const el = document.querySelector('[data-act="accSync"][data-id="' + d.id + '"]');
  if (el) { el.disabled = true; el.textContent = 'Sinxronlanmoqda…'; }
  try { const r = await SF.api('/api/accounts/' + d.id + '/sync', { method: 'POST' }); SF.toast(r.message || 'Sinxronlandi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); if (el) { el.disabled = false; el.textContent = 'Sinxron'; } }
};
SF.act.accReconnect = async (d) => {
  try { const r = await SF.api('/api/accounts/' + d.id + '/reconnect', { method: 'POST' }); if (r.url) location.href = r.url; else { SF.toast(r.message); SF.render(); } }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.accDelete = (d) => SF.confirm('Bu hisobni va uning tokenlarini o‘chirasizmi? Amalni qaytarib bo‘lmaydi.', async () => {
  try { await SF.api('/api/accounts/' + d.id, { method: 'DELETE' }); if (accState.activeId === Number(d.id)) accState.activeId = null; SF.toast('Hisob o‘chirildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
});
SF.kindLabel = kindLabel;
})();
