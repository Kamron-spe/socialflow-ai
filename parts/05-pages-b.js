/* SocialFlow AI v3 — sahifalar 2: video tahlilchi, avtomatlashtirish markazi, video qoida ustasi */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc, ic, badge, empty, warn, card, stat, num, pct } = SF;

const wiz = SF.state.wiz = SF.state.wiz || null;
const vstate = SF.vid = { tab: 'account', accountId: null, media: [], mediaLoading: false, picked: null, file: null, fileUrl: '', busy: false, result: null, error: '', analyses: [], step: 'source' };

/* =================== VIDEO TAHLILCHI =================== */
ROUTES.video = { title: 'Video tahlilchi', fn: async (pg, parts) => {
  const q = new URLSearchParams((location.hash.split('?')[1]) || '');
  const preMedia = q.get('media');
  let accounts = [];
  try { accounts = (await SF.api('/api/accounts')).accounts || []; } catch (e) {}
  if (!vstate.accountId && accounts.length) vstate.accountId = accounts[0].id;
  if (preMedia && preMedia !== vstate.picked && !vstate.picked) {
    vstate.picked = preMedia;
    vstate.step = 'analyze';
    if (accounts.length) { try { vstate.media = (await SF.api('/api/accounts/' + vstate.accountId + '/media')).media || []; } catch (e) {} }
  }
  let analyses = [];
  try { analyses = (await SF.api('/api/video/analyses')).analyses || []; } catch (e) {}
  vstate.analyses = analyses;

  const accOpts = accounts.map(a => `<option value="${a.id}" ${vstate.accountId === a.id ? 'selected' : ''}>@${esc(a.username)}${a.is_demo ? ' (namoyish)' : ''}</option>`).join('');
  const pickedMedia = vstate.media.find(m => String(m.id) === String(vstate.picked));

  pg.innerHTML = `
  <div class="card mb">
    <div class="row between">
      <div><h3>AI video tahlili</h3><p class="small muted" style="margin-top:4px">Videoni Instagram akkauntidan tanlang yoki telefondan yuklang. AI mazmun, mavzu, CTA va yaxshilash tavsiyalarini beradi.</p></div>
      ${badge('Video yaratilmaydi — faqat tahlil', 'info')}
    </div>
  </div>

  <div class="tabs">
    <button class="tab ${vstate.tab === 'account' ? 'active' : ''}" data-act="vidTab" data-tab="account">${ic('camera', 14)} Instagram akkauntdan</button>
    <button class="tab ${vstate.tab === 'upload' ? 'active' : ''}" data-act="vidTab" data-tab="upload">${ic('upload', 14)} Telefon galereyasidan</button>
  </div>

  ${vstate.tab === 'account' ? `
  <div class="card mb">
    ${accounts.length ? `<div class="row between mb"><div class="row grow"><label class="f" style="margin:0">Akkaunt</label><select class="grow" data-change="vidAccount">${accOpts}</select></div><button class="btn sm" data-act="vidReload">${ic('refresh', 14)} Yangilash</button></div>
      <div id="vid-media">${vstate.mediaLoading ? '<div class="small muted">Yuklanmoqda…</div>' : ''}</div>
      ${!vstate.mediaLoading && !vstate.media.length ? empty('Videolar topilmadi', 'Bu akkauntda Reels yo‘q yoki API ruxsati yetarli emas. Galereyadan yuklashingiz mumkin.') : ''}`
    : empty('Hisob ulanmagan', 'Video tanlash uchun Instagram hisobni ulang yoki galereyadan yuklang.', '<a class="btn" href="#/accounts">Hisob ulash</a>')}
  </div>` : `
  <div class="card mb">
    <div class="upload-zone" id="drop">
      <div class="uz-ic">${ic('upload', 26)}</div>
      <strong>Galereyadan video tanlang</strong>
      <div class="small muted">MP4, MOV yoki WebM · eng ko‘pi 50 MB</div>
      <label class="btn primary mt">Video tanlash<input type="file" accept="video/*" id="vid-file" hidden></label>
    </div>
    <div id="vid-file-box" class="mt">${vstate.file ? filePreview() : ''}</div>
  </div>`}

  <div id="vid-result">${vstate.result ? resultHtml(vstate.result) : ''}</div>

  <div class="card mt"><div class="row between mb"><h3>Tahlil tarixi</h3><span class="badge">${analyses.length}</span></div>
    ${analyses.length ? `<div class="grid c2">${analyses.map(a => `<div class="card tight hover"><div class="row between"><strong class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.media_caption || a.filename || 'Video')}</strong>${a.score ? badge('Ball ' + a.score, 'good') : ''}</div>
      <div class="small muted">${esc(SF.date(a.created_at))} · ${esc(a.source === 'instagram' ? 'Instagram' : 'Yuklangan')}</div>
      <div class="row mt" style="gap:6px"><button class="btn sm" data-act="vidOpen" data-id="${a.id}">Natijani ko‘rish</button><button class="btn sm" data-act="vidAuto" data-media="${esc(a.media_id || '')}">Qoida yaratish</button><button class="btn sm danger" data-act="vidDel" data-id="${a.id}">${ic('trash', 13)}</button></div></div>`).join('')}</div>`
    : empty('Tahlil tarixi bo‘sh', 'Birinchi videoni tahlil qiling.')}
  </div>`;

  if (vstate.tab === 'account' && accounts.length && !vstate.media.length && !vstate.mediaLoading) loadVidMedia();
  else if (vstate.tab === 'account') renderVidMedia();

  const inp = document.getElementById('vid-file');
  if (inp) inp.onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!/^video\//.test(f.type)) return SF.toast('Faqat video fayl tanlang.', 'err');
    if (f.size > 50 * 1024 * 1024) return SF.toast('Fayl hajmi 50 MB dan oshmasligi kerak.', 'err');
    if (vstate.fileUrl) URL.revokeObjectURL(vstate.fileUrl);
    vstate.file = f; vstate.fileUrl = URL.createObjectURL(f);
    const box = document.getElementById('vid-file-box'); if (box) box.innerHTML = filePreview();
  };
  if (pickedMedia && vstate.result) { const el = document.querySelector('.vid-picked'); if (el) el.scrollIntoView({ block: 'nearest' }); }
} };

function filePreview() {
  return `<div class="vid-picked"><video src="${esc(vstate.fileUrl)}" controls playsinline></video>
    <div class="grow"><div style="font-weight:700;overflow:hidden;text-overflow:ellipsis">${esc(vstate.file ? vstate.file.name : '')}</div>
    <div class="small muted">${SF.bytes(vstate.file ? vstate.file.size : 0)} · ${esc((vstate.file && vstate.file.type) || 'video')}</div>
    <div class="progress mt" id="up-progress" hidden><div class="bar" style="width:0%"></div></div></div>
    <div class="row"><button class="btn primary" data-act="vidUpload" ${vstate.busy ? 'disabled' : ''}>${vstate.busy ? 'Yuborilmoqda…' : 'Tahlilga yuborish'}</button></div></div>`;
}
function renderVidMedia() {
  const box = document.getElementById('vid-media');
  if (!box) return;
  const videos = vstate.media.filter(m => /VIDEO|REELS/.test(m.media_type || ''));
  if (!videos.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="media-grid">${videos.map(m => `<div class="media-card ${String(vstate.picked) === String(m.id) ? 'sel' : ''}" data-act="vidPick" data-id="${esc(m.id)}">
    <div class="media-thumb">${m.thumbnail_url ? `<img src="${esc(m.thumbnail_url)}" alt="" loading="lazy">` : ic('video', 26)}<span class="play-badge">${ic('play', 14)}</span></div>
    <div class="media-meta"><div class="small" style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((m.caption || 'Video').slice(0, 40))}</div>
      <div class="small muted">${ic('eye', 12)} ${num(m.view_count)} · ${ic('heart', 12)} ${num(m.like_count)}</div></div></div>`).join('')}</div>
    ${vstate.picked && vstate.media.find(m => String(m.id) === String(vstate.picked)) ? pickedBlock() : ''}`;
}
function pickedBlock() {
  const m = vstate.media.find(x => String(x.id) === String(vstate.picked));
  if (!m) return '';
  return `<div class="vid-picked mt">${m.media_url ? `<video src="${esc(m.media_url)}" controls playsinline poster="${esc(m.thumbnail_url || '')}"></video>` : `<div class="media-thumb big">${m.thumbnail_url ? `<img src="${esc(m.thumbnail_url)}" alt="">` : ic('video', 30)}</div>`}
    <div class="grow"><div style="font-weight:700">${esc((m.caption || 'Tanlangan video').slice(0, 70))}</div><div class="small muted">${esc(SF.date(m.timestamp))} · ${num(m.like_count)} layk · ${num(m.comments_count)} izoh</div>
      <div class="row mt"><button class="btn primary" data-act="vidAnalyzeMedia" ${vstate.busy ? 'disabled' : ''}>${vstate.busy ? 'Tahlil qilinmoqda…' : ic('sparkle', 15) + ' Tahlilni boshlash'}</button></div></div></div>`;
}
async function loadVidMedia() {
  if (!vstate.accountId) return;
  vstate.mediaLoading = true;
  try { vstate.media = (await SF.api('/api/accounts/' + vstate.accountId + '/media')).media || []; }
  catch (e) { vstate.media = []; SF.toast(e.message, 'err'); }
  vstate.mediaLoading = false;
  renderVidMedia();
}
SF.change.vidAccount = (d, el) => { vstate.accountId = Number(el.value); vstate.picked = null; vstate.media = []; vstate.mediaLoading = true; SF.render(); };
SF.act.vidReload = () => { vstate.media = []; vstate.mediaLoading = true; SF.render(); };
SF.act.vidTab = (d) => { vstate.tab = d.tab; SF.render(); };
SF.act.vidPick = (d) => { vstate.picked = d.id; renderVidMedia(); };

function scoreColor(s) { const n = Number(s) || 0; return n >= 8 ? 'good' : n >= 6 ? 'mid' : 'low'; }
function resultHtml(r) {
  if (!r) return '';
  const list = (arr, icon, cls) => (arr && arr.length) ? `<ul class="res-list ${cls || ''}">${arr.map(x => `<li>${ic(icon, 14)}<span>${esc(x)}</span></li>`).join('')}</ul>` : '<div class="small muted">Ma’lumot yo‘q</div>';
  return `<div class="card mb">
    <div class="row between mb"><h3>${esc(r.title || 'Tahlil natijasi')}</h3><div class="row" style="gap:6px">${r.demo ? badge('namoyish natijasi', 'warn') : badge('AI tahlili', 'good')}${r.created_at ? `<span class="small muted">${esc(SF.date(r.created_at))}</span>` : ''}</div></div>
    <div class="res-top">
      <div class="score-ring ${scoreColor(r.score)}" style="--v:${Math.min(100, (Number(r.score) || 0) * 10)}%"><div><strong>${esc(String(r.score || '—'))}</strong><span>/10</span></div></div>
      <div class="grow"><div class="kv"><span>Mavzu</span><strong>${esc(r.topic || '—')}</strong></div>
        <div class="kv"><span>Auditoriya</span><strong>${esc(r.audience || '—')}</strong></div>
        <div class="kv"><span>Birinchi soniyalar</span><strong>${esc(r.hook_score ? r.hook_score + '/10' : '—')}</strong></div>
        <div class="kv"><span>CTA samaradorligi</span><strong>${esc(r.cta_score ? r.cta_score + '/10' : '—')}</strong></div></div>
    </div>
    ${r.summary ? `<p class="mt small pre">${esc(r.summary)}</p>` : ''}
    <div class="grid c2 mt">
      <div><h4 class="mini-h">${ic('check', 14)} Kuchli tomonlar</h4>${list(r.strengths, 'check', 'ok')}</div>
      <div><h4 class="mini-h">${ic('x', 14)} Kamchiliklar</h4>${list(r.weaknesses, 'x', 'bad')}</div>
    </div>
    <div class="mt"><h4 class="mini-h">${ic('sparkle', 14)} Tavsiyalar</h4>${list(r.recommendations, 'arrowRight')}</div>
    ${r.improved_caption ? `<div class="mt"><h4 class="mini-h">${ic('edit', 14)} Yaxshilangan izoh matni</h4><div class="copy-box"><span class="pre small">${esc(r.improved_caption)}</span><button class="btn sm ghost" data-act="copyText" data-text="${esc(r.improved_caption)}">${ic('copy', 13)} Nusxa</button></div></div>` : ''}
    ${(r.hashtags || []).length ? `<div class="mt"><h4 class="mini-h">${ic('tag', 14)} Hashtag tavsiyalari</h4><div class="row" style="gap:6px">${r.hashtags.map(h => `<span class="kw">${esc(h)}</span>`).join('')}</div><button class="btn sm ghost mt" data-act="copyText" data-text="${esc(r.hashtags.map(h => '#' + h.replace(/^#/, '')).join(' '))}">${ic('copy', 13)} Hashtaglarni nusxalash</button></div>` : ''}
    <div class="row mt"><a class="btn primary" href="#/automations/new${r.media_id ? '?media=' + encodeURIComponent(r.media_id) : ''}">${ic('bolt', 15)} Shu video uchun qoida</a><a class="btn" href="#/creative">Kreativ studiya</a></div>
  </div>`;
}
SF.act.copyText = async (d) => { try { await navigator.clipboard.writeText(d.text || ''); SF.toast('Nusxalandi'); } catch (e) { SF.toast('Nusxalab bo‘lmadi', 'err'); } };
SF.act.vidOpen = (d) => {
  const a = vstate.analyses.find(x => String(x.id) === String(d.id));
  if (!a) return;
  const r = Object.assign({}, a.result || {}, { title: a.media_caption || a.filename, media_id: a.media_id, created_at: a.created_at, score: a.score || (a.result && a.result.score) });
  const box = document.getElementById('vid-result'); if (box) { box.innerHTML = resultHtml(r); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
};
SF.act.vidDel = (d) => SF.confirm('Bu tahlil natijasini o‘chirasizmi?', async () => {
  try { await SF.api('/api/video/analyses/' + d.id, { method: 'DELETE' }); SF.toast('O‘chirildi'); SF.render(); } catch (e) { SF.toast(e.message, 'err'); }
});
SF.act.vidAuto = (d) => SF.go('#/automations/new' + (d.media ? '?media=' + encodeURIComponent(d.media) : ''));

SF.act.vidAnalyzeMedia = async () => {
  if (!vstate.picked) return SF.toast('Avval videoni tanlang.', 'err');
  vstate.busy = true;
  const m = vstate.media.find(x => String(x.id) === String(vstate.picked)) || {};
  vstate.result = null; SF.render();
  try {
    const res = await SF.api('/api/video/analyze', { method: 'POST', body: { media_id: vstate.picked, account_id: vstate.accountId, media_url: m.media_url, caption: m.caption } });
    vstate.result = Object.assign({ title: m.caption || 'Tanlangan video', media_id: vstate.picked, created_at: new Date().toISOString() }, res.result || res.analysis || res);
    SF.toast('Tahlil tugadi.');
  } catch (e) { SF.toast(e.message, 'err'); vstate.result = { title: 'Xato', score: null, summary: e.message }; }
  vstate.busy = false; SF.render();
};
SF.act.vidUpload = async () => {
  if (!vstate.file) return SF.toast('Avval video tanlang.', 'err');
  vstate.busy = true;
  const box = document.getElementById('up-progress');
  if (box) box.hidden = false;
  const fd = new FormData(); fd.append('file', vstate.file);
  try {
    const result = await uploadWithProgress(fd, (p) => { const b = box && box.querySelector('.bar'); if (b) b.style.width = Math.round(p * 100) + '%'; });
    vstate.result = Object.assign({ title: vstate.file.name, created_at: new Date().toISOString() }, result.result || result.analysis || result);
    SF.toast('Tahlil tugadi.');
  } catch (e) { SF.toast(e.message, 'err'); }
  finally { vstate.busy = false; SF.render(); }
};
function uploadWithProgress(formData, onProgress) {
  return new Promise((resolve, reject) => {
    let xhr;
    try { xhr = new XMLHttpRequest(); } catch (e) { reject(new Error('Brauzer yuklashni qo‘llamaydi')); return; }
    xhr.open('POST', '/api/video/analyze', true);
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) onProgress(ev.loaded / ev.total); };
    xhr.onload = async () => {
      let data = null; try { data = JSON.parse(xhr.responseText); } catch (e) {}
      if (xhr.status >= 200 && xhr.status < 300) { onProgress(1); resolve(data || {}); return; }
      if ((xhr.status === 404 || xhr.status >= 500) && SF.mock) { onProgress(1); const m = await SF.mock('/api/video/analyze', { method: 'POST' }); if (m) return resolve(m); }
      reject(new Error((data && (data.detail || data.message)) || 'Yuklash bajarilmadi (' + xhr.status + ')'));
    };
    xhr.onerror = async () => {
      if (SF.mock) { onProgress(1); const m = await SF.mock('/api/video/analyze', { method: 'POST' }); if (m) return resolve(m); }
      reject(new Error('Serverga ulanib bo‘lmadi.'));
    };
    xhr.send(formData);
  });
}

/* =================== AVTOMATLASHTIRISH MARKAZI =================== */
const autoState = SF.auto = { tab: 'all', search: '', status: 'all' };
const TRIG = { video_keyword: 'Video izohi', comment_keyword: 'Izoh (kalit so‘z)', dm_keyword: 'Direct kalit so‘z', dm_ai: 'AI Direct yordamchi', story_mention: 'Story eslatma', story_reply: 'Story javobi', manual: 'Qo‘lda' };

ROUTES.automations = { title: 'Avtomatlashtirish markazi', fn: async (pg, parts) => {
  if (parts[0] === 'new') return wizardView(pg);
  if (parts[0]) return editorView(pg, parts[0]);
  const d = await SF.api('/api/automations');
  const list = d.automations || [];
  const counts = {
    all: list.length,
    video: list.filter(a => a.media_id || (a.config && a.config.media_id) || a.trigger === 'video_keyword').length,
    comment: list.filter(a => (a.config && a.config.trigger) === 'comment_keyword').length,
    dm: list.filter(a => ['dm_keyword', 'dm_ai'].includes((a.config && a.config.trigger))).length,
    story: list.filter(a => String((a.config && a.config.trigger) || '').indexOf('story') === 0).length
  };
  let items = list;
  if (autoState.tab !== 'all') items = items.filter(a => {
    const tr = (a.config && a.config.trigger) || a.trigger;
    if (autoState.tab === 'video') return a.media_id || (a.config && a.config.media_id) || tr === 'video_keyword';
    if (autoState.tab === 'comment') return tr === 'comment_keyword';
    if (autoState.tab === 'dm') return tr === 'dm_keyword' || tr === 'dm_ai';
    if (autoState.tab === 'story') return String(tr || '').indexOf('story') === 0;
    return true;
  });
  if (autoState.status !== 'all') items = items.filter(a => a.status === autoState.status);
  const q = autoState.search.trim().toLowerCase();
  if (q) items = items.filter(a => (a.name + ' ' + (a.description || '') + ' ' + (((a.config && a.config.keywords) || []).join(' '))).toLowerCase().includes(q));

  const autoCard = (a) => {
    const c = a.config || {};
    const media = a.media || c.media || {};
    const kws = c.keywords || [];
    return `<div class="card auto-card hover">
      <div class="row between">
        <div class="row" style="gap:8px;min-width:0"><span class="auto-ic">${ic(a.media_id || c.media_id ? 'video' : 'bolt', 16)}</span><div style="min-width:0"><a href="#/automations/${a.id}" style="font-weight:700;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.name)}</a><div class="small muted">${esc(TRIG[c.trigger] || c.trigger || 'Qoida')}</div></div></div>
        ${a.status === 'active' ? badge('faol', 'good') : a.status === 'paused' ? badge('to‘xtatilgan', 'warn') : badge('qoralama')}
      </div>
      ${media.thumbnail_url ? `<div class="auto-media"><img src="${esc(media.thumbnail_url)}" alt=""><div class="small">${esc((media.caption || '').slice(0, 60))}</div></div>` : ''}
      ${kws.length ? `<div class="row mt" style="gap:6px">${kws.slice(0, 6).map(k => `<span class="kw">${esc(k)}</span>`).join('')}${kws.length > 6 ? `<span class="kw">+${kws.length - 6}</span>` : ''}</div>` : ''}
      ${c.public_reply ? `<div class="small muted mt" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">Izoh javobi: ${esc(c.public_reply)}</div>` : ''}
      ${c.private_reply || c.link_url ? `<div class="small muted">Direct: ${esc((c.private_reply || '').slice(0, 50))}${c.link_url ? ' · ' + ic('link', 12) : ''}</div>` : ''}
      <div class="row between mt"><span class="small muted">${num(a.runs)} javob · ${esc(SF.dateShort(a.created_at))}</span>
        <span class="row" style="gap:6px">
          <button class="btn sm" data-act="flowStatus" data-id="${a.id}" data-status="${a.status === 'active' ? 'paused' : 'active'}">${a.status === 'active' ? 'To‘xtatish' : 'Faollashtirish'}</button>
          <a class="btn sm" href="#/automations/${a.id}">Tahrirlash</a>
          <button class="btn sm danger" data-act="flowDel" data-id="${a.id}" aria-label="O‘chirish">${ic('trash', 13)}</button>
        </span>
      </div>
    </div>`;
  };

  pg.innerHTML = `
  <div class="card mb"><div class="row between">
    <div><h3>Avtomatlashtirish markazi</h3><p class="small muted" style="margin-top:4px">Video, izoh, kalit so‘z, Story va Direct qoidalari — bitta joyda.</p></div>
    <div class="row"><span class="small muted">${list.length}/${num(d.limit)} limit</span><a class="btn primary" href="#/automations/new">${ic('plus', 15)} Yangi avtomatlashtirish</a></div>
  </div></div>
  <div class="row between mb" style="gap:10px">
    <div class="tabs" style="margin:0">
      ${[['all', 'Barchasi', counts.all], ['video', 'Video', counts.video], ['comment', 'Comment → DM', counts.comment], ['dm', 'Direct', counts.dm], ['story', 'Story', counts.story]].map(t => `<button class="tab ${autoState.tab === t[0] ? 'active' : ''}" data-act="autoTab" data-tab="${t[0]}">${t[1]} <span class="cnt">${t[2]}</span></button>`).join('')}
    </div>
    <div class="row" style="gap:8px">
      <div class="search-inp">${ic('search', 15)}<input id="auto-search" placeholder="Qidirish: nom yoki kalit so‘z" value="${esc(autoState.search)}"></div>
      <select id="auto-status" style="max-width:160px"><option value="all" ${autoState.status === 'all' ? 'selected' : ''}>Barcha holat</option><option value="active" ${autoState.status === 'active' ? 'selected' : ''}>Faol</option><option value="paused" ${autoState.status === 'paused' ? 'selected' : ''}>To‘xtatilgan</option></select>
    </div>
  </div>
  ${items.length ? `<div class="grid c2">${items.map(autoCard).join('')}</div>`
    : card(empty(list.length ? 'Filtrga mos qoida topilmadi' : 'Hozircha qoida yo‘q', list.length ? 'Filtrlarni o‘zgartirib ko‘ring.' : 'Birinchi qoidani yarating: video tanlang, kalit so‘z va javoblarni yozing.', `<a class="btn primary" href="#/automations/new">${ic('plus', 15)} Yangi avtomatlashtirish</a>`))}

  <div class="grid c3 mt">
    ${stat('Faol qoidalar', num(list.filter(a => a.status === 'active').length), 'Hozir ishlayotgan', 'bolt')}
    ${stat('Jami javoblar', num(list.reduce((s, a) => s + (Number(a.runs) || 0), 0)), 'Barcha vaqt', 'message')}
    ${stat('Video qoidalar', num(counts.video), 'Alohida Reels uchun', 'video')}
  </div>`;

  const si = document.getElementById('auto-search');
  if (si) si.oninput = (e) => { autoState.search = e.target.value; clearTimeout(si._t); si._t = setTimeout(() => { SF.render().then(() => { const n = document.getElementById('auto-search'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 350); };
  const ss = document.getElementById('auto-status');
  if (ss) ss.onchange = (e) => { autoState.status = e.target.value; SF.render(); };
} };
SF.act.autoTab = (d) => { autoState.tab = d.tab; SF.render(); };
SF.act.flowStatus = async (d) => {
  try { const r = await SF.api('/api/automations/' + d.id + '/status', { method: 'POST', body: { status: d.status } }); SF.toast(d.status === 'active' ? 'Faollashtirildi' : 'To‘xtatildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.flowDel = (d) => SF.confirm('Bu avtomatlashtirishni o‘chirasizmi? Versiya tarixi ham o‘chadi.', async () => {
  try { await SF.api('/api/automations/' + d.id, { method: 'DELETE' }); SF.toast('O‘chirildi'); SF.go('#/automations'); }
  catch (e) { SF.toast(e.message, 'err'); }
});
SF.act.flowDup = async (d) => {
  try { const r = await SF.api('/api/automations/' + d.id + '/duplicate', { method: 'POST' }); SF.toast('Nusxalandi'); SF.go('#/automations/' + r.id); }
  catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== YANGI QOIDA USTASI =================== */
const WSTEPS = [['account', 'Akkaunt'], ['video', 'Video'], ['keywords', 'Kalit so‘z'], ['replies', 'Javoblar'], ['confirm', 'Saqlash']];
function wizState() {
  if (!wiz) SF.state.wiz = { step: 'account', accountId: null, mediaId: null, media: null, name: '', keywords: [], publicReply: '', privateReply: '', linkUrl: '', buttonLabel: '', tone: 'samimiy', active: true, media_cache: {}, accounts: null, error: '' };
  return SF.state.wiz;
}
async function wizardView(pg) {
  const w = wizState();
  const q = new URLSearchParams((location.hash.split('?')[1]) || '');
  const preMedia = q.get('media');
  if (!w.accounts) { try { w.accounts = (await SF.api('/api/accounts')).accounts || []; } catch (e) { w.accounts = []; } }
  if (!w.accountId && w.accounts.length) w.accountId = w.accounts[0].id;
  if (preMedia && !w.mediaId) { w.mediaId = preMedia; if (!w.step || w.step === 'account') w.step = 'keywords'; }
  if (w.accountId && !w.media_cache[w.accountId]) {
    try { w.media_cache[w.accountId] = (await SF.api('/api/accounts/' + w.accountId + '/media')).media || []; } catch (e) { w.media_cache[w.accountId] = []; }
  }
  const mediaList = (w.media_cache[w.accountId] || []).filter(m => /VIDEO|REELS/.test(m.media_type || ''));
  if (!w.media && w.mediaId) w.media = mediaList.find(m => String(m.id) === String(w.mediaId)) || null;

  const idx = WSTEPS.findIndex(s => s[0] === w.step);
  const accOpts = w.accounts.map(a => `<option value="${a.id}" ${w.accountId === a.id ? 'selected' : ''}>@${esc(a.username)}${a.is_demo ? ' (namoyish)' : ''}</option>`).join('');
  const kwChips = w.keywords.length ? `<div class="row mt" style="gap:6px">${w.keywords.map((k, i) => `<span class="kw">${esc(k)}<button data-act="wizKwDel" data-i="${i}" aria-label="Olib tashlash">${ic('x', 11)}</button></span>`).join('')}</div>` : '<div class="small muted mt">Kalit so‘z qo‘shilmagan.</div>';

  let body = '';
  if (w.step === 'account') {
    body = w.accounts.length ? `<div class="field"><label class="f">Instagram akkaunt</label><select data-change="wizAccount">${accOpts}</select></div>
      <p class="small muted">Qoida shu akkauntning izohlari va Direct xabarlari bilan ishlaydi.</p>`
      : empty('Hisob ulanmagan', 'Avval Instagram Professional akkauntni ulang.', '<a class="btn" href="#/accounts">Hisob ulash</a>');
  } else if (w.step === 'video') {
    body = `${mediaList.length ? `<div class="media-grid">${mediaList.map(m => `<div class="media-card ${String(w.mediaId) === String(m.id) ? 'sel' : ''}" data-act="wizPickMedia" data-id="${esc(m.id)}">
      <div class="media-thumb">${m.thumbnail_url ? `<img src="${esc(m.thumbnail_url)}" alt="" loading="lazy">` : ic('video', 24)}<span class="play-badge">${ic('play', 14)}</span></div>
      <div class="media-meta"><div class="small" style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((m.caption || 'Video').slice(0, 40))}</div><div class="small muted">${num(m.like_count)} layk · ${num(m.comments_count)} izoh</div></div></div>`).join('')}</div>`
      : empty('Video topilmadi', 'Bu akkauntda Reels yo‘q yoki ruxsat yetarli emas. Video tahlilchi orqali galereyadan yuklashingiz mumkin.', '<a class="btn" href="#/video">Video tahlilchi</a>')}
      <div class="field mt"><label class="f">Qoida nomi</label><input id="wiz-name" value="${esc(w.name)}" placeholder="Masalan: NARX — katalog yuborish" maxlength="100"></div>`;
  } else if (w.step === 'keywords') {
    body = `<div class="field"><label class="f">Kalit so‘zlar</label>
      <div class="row"><input id="wiz-kw" class="grow" placeholder="So‘z yozing va Enter bosing" maxlength="40"><button class="btn" data-act="wizKwAdd" type="button">Qo‘shish</button></div>
      <div class="row mt" style="gap:6px">${['NARX', 'KATALOG', 'LINK', 'KERAK', 'INFO'].map(k => `<button class="btn sm" type="button" data-act="wizKwQuick" data-word="${k}">+ ${k}</button>`).join('')}</div>
      ${kwChips}
      <div class="small muted mt">Izohda shu so‘z uchrasa, qoida ishga tushadi. Katta-kichik harf muhim emas.</div></div>
      <div class="field"><label class="f">Mos kelish turi</label><select id="wiz-match"><option value="partial">So‘z ichida uchrasa (qismiy)</option><option value="exact">To‘liq mos kelishi</option></select></div>
      <label class="check"><input type="checkbox" id="wiz-case"> Katta-kichik harfni hisobga olish</label>`;
  } else if (w.step === 'replies') {
    body = `<div class="grid c2">
      <div>
        <div class="field"><label class="f">Ommaviy izoh javobi</label><textarea id="wiz-pub" maxlength="280" placeholder="Assalomu alaykum! Sizga kerakli ma’lumotni Direct orqali yubordik.">${esc(w.publicReply)}</textarea><div class="small muted">${w.publicReply.length}/280 belgi</div></div>
        <div class="field"><label class="f">Direct xabar matni</label><textarea id="wiz-priv" maxlength="900" placeholder="Salom! Siz so‘ragan ma’lumot quyidagi havolada.">${esc(w.privateReply)}</textarea></div>
        <div class="field"><label class="f">Havola (ixtiyoriy)</label><input id="wiz-link" value="${esc(w.linkUrl)}" placeholder="https://example.com/katalog" inputmode="url"></div>
        <div class="field"><label class="f">Tugma yozuvi (API qo‘llasa)</label><input id="wiz-btn" value="${esc(w.buttonLabel)}" placeholder="Katalogni ochish" maxlength="40"></div>
      </div>
      <div><h4 class="mini-h">${ic('eye', 14)} Ko‘rinishi</h4>
        <div class="insta-prev"><div class="ip-head"><div class="avatar sm">DS</div><div class="small" style="font-weight:700">dilnoza_store</div></div>
          <div class="bubble in">${w.keywords.length ? esc(w.keywords[0]) : 'NARX'} kerak<div class="meta">izoh</div></div>
          <div class="bubble out">${esc(w.publicReply || 'Ommaviy javob matni shu yerda ko‘rinadi.')}<div class="meta">ommaviy javob</div></div>
          <div class="bubble out">${esc(w.privateReply || 'Direct xabar matni shu yerda ko‘rinadi.')}${w.linkUrl ? `<div class="ip-link">${ic('link', 12)} ${esc(w.linkUrl)}</div>` : ''}${w.buttonLabel ? `<div class="ip-btn">${esc(w.buttonLabel)}</div>` : ''}<div class="meta">Direct</div></div>
        </div></div>
    </div>`;
  } else {
    body = `<div class="wiz-summary">
      <div class="kv"><span>Akkaunt</span><strong>@${esc((w.accounts.find(a => a.id === w.accountId) || {}).username || '—')}</strong></div>
      <div class="kv"><span>Video</span><strong>${esc((w.media && (w.media.caption || w.media.id)) || w.mediaId || 'Tanlanmagan')}</strong></div>
      <div class="kv"><span>Kalit so‘zlar</span><strong>${esc(w.keywords.join(', ') || '—')}</strong></div>
      <div class="kv"><span>Ommaviy javob</span><strong class="pre" style="max-width:60%;text-align:right">${esc(w.publicReply || '—')}</strong></div>
      <div class="kv"><span>Direct javob</span><strong class="pre" style="max-width:60%;text-align:right">${esc(w.privateReply || '—')}</strong></div>
      <div class="kv"><span>Havola</span><strong>${esc(w.linkUrl || '—')}</strong></div>
      <div class="kv"><span>Holat</span><strong>${w.active ? 'Faol' : 'To‘xtatilgan'}</strong></div>
    </div>
    <label class="check mt"><input type="checkbox" id="wiz-active" ${w.active ? 'checked' : ''}> Saqlangandan keyin faollashtirish</label>
    ${w.error ? `<div class="err-box mt">${esc(w.error)}</div>` : ''}`;
  }

  pg.innerHTML = `<div class="row between mb"><div class="row" style="gap:8px"><a class="btn sm ghost icon" href="#/automations" aria-label="Orqaga">${ic('arrowLeft', 16)}</a><div><h2>Yangi avtomatlashtirish</h2><div class="small muted">Qadam ${idx + 1} / ${WSTEPS.length} — ${WSTEPS[idx][1]}</div></div></div></div>
  <div class="wiz-steps">${WSTEPS.map((s, i) => `<div class="wiz-step ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}"><span>${i < idx ? ic('check', 12) : i + 1}</span>${s[1]}</div>`).join('')}</div>
  <div class="card">${body}</div>
  <div class="row between mt">
    <button class="btn ghost" data-act="wizBack" ${idx === 0 ? 'disabled' : ''}>Orqaga</button>
    <button class="btn primary" data-act="wizNext" ${w.step === 'confirm' ? '' : ''}>${w.step === 'confirm' ? ic('check', 15) + ' Saqlash' : 'Keyingi qadam ' + ic('arrowRight', 14)}</button>
  </div>`;

  const nameEl = document.getElementById('wiz-name');
  if (nameEl) nameEl.oninput = (e) => { w.name = e.target.value; };
  const kwEl = document.getElementById('wiz-kw');
  if (kwEl) kwEl.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); SF.act.wizKwAdd(); } };
  const pub = document.getElementById('wiz-pub'); if (pub) pub.oninput = (e) => { w.publicReply = e.target.value; };
  const priv = document.getElementById('wiz-priv'); if (priv) priv.oninput = (e) => { w.privateReply = e.target.value; };
  const link = document.getElementById('wiz-link'); if (link) link.oninput = (e) => { w.linkUrl = e.target.value; };
  const btn = document.getElementById('wiz-btn'); if (btn) btn.oninput = (e) => { w.buttonLabel = e.target.value; };
  const act = document.getElementById('wiz-active'); if (act) act.onchange = (e) => { w.active = e.target.checked; };
  const match = document.getElementById('wiz-match'); if (match) match.onchange = (e) => { w.match = e.target.value; };
}
SF.change.wizAccount = (d, el) => { const w = wizState(); w.accountId = Number(el.value); w.mediaId = null; w.media = null; SF.render(); };
SF.act.wizPickMedia = (d) => { const w = wizState(); w.mediaId = d.id; w.media = (w.media_cache[w.accountId] || []).find(m => String(m.id) === String(d.id)) || null; if (!w.name) { const nm = document.getElementById('wiz-name'); if (nm) w.name = nm.value; } SF.render(); };
SF.act.wizKwAdd = () => {
  const w = wizState();
  const el = document.getElementById('wiz-kw');
  const raw = el ? el.value : '';
  raw.split(',').map(x => x.trim()).filter(Boolean).forEach(word => { if (!w.keywords.some(k => k.toLowerCase() === word.toLowerCase())) w.keywords.push(word); });
  if (el) el.value = '';
  const box = el && el.closest('.field');
  if (box) { const chips = box.querySelector('.row.mt'); SF.render(); return; }
  SF.render();
};
SF.act.wizKwQuick = (d) => { const w = wizState(); if (!w.keywords.some(k => k.toLowerCase() === d.word.toLowerCase())) w.keywords.push(d.word); SF.render(); };
SF.act.wizKwDel = (d) => { const w = wizState(); w.keywords.splice(Number(d.i), 1); SF.render(); };
SF.act.wizBack = () => { const w = wizState(); captureStep(w); const i = WSTEPS.findIndex(s => s[0] === w.step); if (i > 0) { w.step = WSTEPS[i - 1][0]; SF.render(); } };
SF.act.wizNext = async () => {
  const w = wizState(); captureStep(w);
  if (w.step === 'account') {
    if (!w.accountId) return SF.toast('Akkaunt tanlang.', 'err');
    w.step = 'video';
  } else if (w.step === 'video') {
    if (!w.mediaId) return SF.toast('Videoni tanlang.', 'err');
    if (!w.name.trim()) w.name = (w.media && (w.media.caption || '').slice(0, 50)) || 'Yangi qoida';
    w.step = 'keywords';
  } else if (w.step === 'keywords') {
    if (!w.keywords.length) return SF.toast('Kamida bitta kalit so‘z qo‘shing.', 'err');
    w.step = 'replies';
  } else if (w.step === 'replies') {
    if (!w.publicReply.trim()) return SF.toast('Ommaviy izoh javobini yozing.', 'err');
    if (!w.privateReply.trim()) return SF.toast('Direct javob matnini yozing.', 'err');
    if (w.linkUrl && !/^https?:\/\/.+/i.test(w.linkUrl.trim())) return SF.toast('Havola http:// yoki https:// bilan boshlanishi kerak.', 'err');
    w.step = 'confirm';
    SF.render(); return;
  } else return saveWizard();
  SF.render();
};
function captureStep(w) {
  const nameEl = document.getElementById('wiz-name'); if (nameEl) w.name = nameEl.value;
  const kwEl = document.getElementById('wiz-kw'); if (kwEl && kwEl.value.trim()) { kwEl.value.split(',').map(x => x.trim()).filter(Boolean).forEach(x => { if (!w.keywords.some(k => k.toLowerCase() === x.toLowerCase())) w.keywords.push(x); }); }
  const pub = document.getElementById('wiz-pub'); if (pub) w.publicReply = pub.value;
  const priv = document.getElementById('wiz-priv'); if (priv) w.privateReply = priv.value;
  const link = document.getElementById('wiz-link'); if (link) w.linkUrl = link.value.trim();
  const btn = document.getElementById('wiz-btn'); if (btn) w.buttonLabel = btn.value;
  const act = document.getElementById('wiz-active'); if (act) w.active = act.checked;
  const match = document.getElementById('wiz-match'); if (match) w.match = match.value;
  const cs = document.getElementById('wiz-case'); if (cs) w.caseSensitive = cs.checked;
}
async function saveWizard() {
  const w = wizState();
  const body = {
    name: w.name || 'Yangi qoida', account_id: w.accountId, media_id: w.mediaId,
    media: w.media ? { id: w.media.id, caption: w.media.caption, thumbnail_url: w.media.thumbnail_url || w.media.media_url, media_type: w.media.media_type } : null,
    trigger: 'comment_keyword', keywords: w.keywords, status: w.active ? 'active' : 'paused',
    config: { trigger: 'comment_keyword', media_id: w.mediaId, keywords: w.keywords, public_reply: w.publicReply, private_reply: w.privateReply, link_url: w.linkUrl, button_label: w.buttonLabel, match: w.match || 'partial', case_sensitive: !!w.caseSensitive }
  };
  try {
    const res = await SF.api('/api/automations', { method: 'POST', body });
    SF.state.wiz = null;
    SF.toast('Avtomatlashtirish saqlandi va ' + (w.active ? 'faollashtirildi' : 'to‘xtatilgan holatda saqlandi') + '.');
    SF.go('#/automations/' + (res.id || ''));
  } catch (e) { w.error = e.message; w.step = 'confirm'; SF.render(); }
}

/* =================== QOIDA TAHRIRLAGICHI =================== */
SF.state.editorTab = 'builder';
async function editorView(pg, id) {
  const d = await SF.api('/api/automations/' + id);
  const f = d.automation || {};
  const c = f.config || {};
  const tab = SF.state.editorTab || 'builder';
  const accs = d.accounts || [];
  let runs = []; try { runs = (await SF.api('/api/automations/' + id + '/runs')).runs || []; } catch (e) {}
  const media = f.media || c.media || {};
  const tabsBar = SF.tabs([['builder', 'Sozlamalar'], ['simulator', 'Sinov'], ['versions', 'Versiyalar'], ['runs', 'Natijalar']], tab, 'edTab');

  const head = `<div class="row between mb"><div><a class="small row" style="gap:4px" href="#/automations">${ic('arrowLeft', 14)} Avtomatlashtirish</a>
    <h2 style="margin-top:4px">${esc(f.name || 'Qoida')} ${f.status === 'active' ? badge('faol', 'good') : f.status === 'paused' ? badge('to‘xtatilgan', 'warn') : badge('qoralama')}</h2>
    <div class="small muted">${esc(TRIG[c.trigger] || c.trigger || '')}${media.caption ? ' · ' + esc(media.caption.slice(0, 50)) : ''}</div></div>
    <div class="row"><button class="btn" data-act="flowStatus" data-id="${f.id}" data-status="${f.status === 'active' ? 'paused' : 'active'}">${f.status === 'active' ? 'To‘xtatish' : 'Faollashtirish'}</button><button class="btn ghost" data-act="flowDup" data-id="${f.id}">Nusxalash</button></div></div>`;

  if (tab === 'builder') {
    pg.innerHTML = head + tabsBar + `<form data-form="flowSave" data-id="${f.id}">
      <div class="card mb">${media.thumbnail_url ? `<div class="auto-media mb"><img src="${esc(media.thumbnail_url)}" alt=""><div class="small">${esc(media.caption || '')}</div></div>` : ''}
        <div class="grid c2">
          <div class="field"><label class="f">Qoida nomi</label><input name="name" value="${esc(f.name || '')}" required maxlength="100"></div>
          <div class="field"><label class="f">Hisob</label><select name="account_id"><option value="">Barcha hisoblar</option>${accs.map(a => `<option value="${a.id}" ${f.account_id === a.id ? 'selected' : ''}>@${esc(a.username)}</option>`).join('')}</select></div>
          <div class="field"><label class="f">Tavsif</label><input name="description" value="${esc(f.description || '')}" maxlength="160"></div>
          <div class="field"><label class="f">O‘zgarish izohi (versiyaga yoziladi)</label><input name="note" placeholder="Kalit so‘zlar yangilandi"></div>
        </div></div>
      <div class="node"><div class="nt">Shart</div><div class="grid c2">
        <div class="field"><label class="f">Hodisa</label><select name="trigger">${Object.keys(TRIG).map(k => `<option value="${k}" ${c.trigger === k ? 'selected' : ''}>${TRIG[k]}</option>`).join('')}</select></div>
        <div class="field"><label class="f">Mos kelish</label><select name="match"><option value="partial" ${c.match !== 'exact' ? 'selected' : ''}>Qismiy</option><option value="exact" ${c.match === 'exact' ? 'selected' : ''}>To‘liq</option></select></div>
        <div class="field"><label class="f">Kalit so‘zlar (vergul bilan)</label><input name="keywords" value="${esc((c.keywords || []).join(', '))}" placeholder="NARX, KATALOG"></div>
        <div class="field"><label class="f">Taqiqlangan so‘zlar</label><input name="negative" value="${esc((c.negative || []).join(', '))}" placeholder="spam, reklama"></div>
        <label class="check"><input type="checkbox" name="case_sensitive" ${c.case_sensitive ? 'checked' : ''}> Katta-kichik harfni hisobga olish</label>
        <label class="check"><input type="checkbox" name="approval_required" ${c.approval_required ? 'checked' : ''}> Yuborishdan oldin admin tasdig‘i</label>
      </div></div>
      <div class="flowline"></div>
      <div class="node"><div class="nt">Javoblar</div>
        <div class="field"><label class="f">Ommaviy izoh javobi</label><textarea name="public_reply" maxlength="280">${esc(c.public_reply || '')}</textarea></div>
        <div class="field"><label class="f">Direct xabar matni</label><textarea name="private_reply">${esc(c.private_reply || '')}</textarea></div>
        <div class="grid c2"><div class="field"><label class="f">Havola</label><input name="link_url" value="${esc(c.link_url || c.button_url || '')}" placeholder="https://"></div>
          <div class="field"><label class="f">Tugma yozuvi</label><input name="button_label" value="${esc(c.button_label || '')}" maxlength="40"></div></div>
        <label class="check"><input type="checkbox" name="create_lead" ${c.create_lead ? 'checked' : ''}> CRM’ga lid yaratish</label>
      </div>
      <div class="row mt"><button class="btn primary">${ic('check', 15)} Saqlash (yangi versiya)</button><a class="btn" href="#/automations">Bekor qilish</a></div></form>`;
  } else if (tab === 'simulator') {
    pg.innerHTML = head + tabsBar + `<div class="grid c2"><div class="card"><h3>Sinov</h3><p class="small muted mb">Hech narsa Instagram’ga yuborilmaydi. Tizim haqiqiy qoida bilan sinab ko‘radi va qaysi bloklar ishlaganini ko‘rsatadi.</p>
      <form data-form="simulate"><div class="field"><label class="f">Sinov izohi yoki xabari</label><textarea name="text" required placeholder="NARX kerak">${esc((c.keywords || [])[0] || '')}</textarea></div>
        <div class="field"><label class="f">Turi</label><select name="trigger"><option value="comment_keyword">Instagram izohi</option><option value="dm_keyword">Direct xabar</option></select></div>
        <button class="btn primary">${ic('play', 14)} Sinovni boshlash</button></form><div id="sim-out" class="mt"></div></div>
      <div class="card"><h3>Kutilayotgan natija</h3><div class="kv"><span>Kalit so‘zlar</span><strong>${esc((c.keywords || []).join(', ') || '—')}</strong></div>
        <div class="kv"><span>Izoh javobi</span><strong class="pre" style="max-width:60%;text-align:right">${esc(c.public_reply || '—')}</strong></div>
        <div class="kv"><span>Direct</span><strong class="pre" style="max-width:60%;text-align:right">${esc(c.private_reply || '—')}</strong></div>
        <div class="kv"><span>Havola</span><strong>${esc(c.link_url || '—')}</strong></div></div></div>`;
  } else if (tab === 'versions') {
    const vs = d.versions || [];
    pg.innerHTML = head + tabsBar + `<div class="card"><h3>Versiya tarixi</h3><p class="small muted mb">Har saqlash yangi versiya yaratadi.</p>
      ${vs.length ? vs.map(v => `<div class="list-item row between"><div><strong>v${v.version}</strong> · ${esc(v.note || '')}<div class="small muted">${esc(v.changed_by || 'tizim')} · ${esc(SF.date(v.created_at))}</div></div>
        ${v.version === f.current_version ? badge('joriy', 'good') : `<button class="btn sm" data-act="restoreVer" data-id="${f.id}" data-v="${v.version}">Qaytarish</button>`}</div>`).join('') : empty('Versiya yo‘q', '')}</div>`;
  } else {
    pg.innerHTML = head + tabsBar + `<div class="card"><h3>Oxirgi natijalar</h3>
      ${runs.length ? runs.map(r => `<div class="list-item"><div class="row between"><strong>${esc(r.trigger_text || '(bo‘sh)')}</strong><span>${r.status === 'ok' ? badge('bajarildi', 'good') : badge(r.status, 'warn')}</span></div>
        <div class="small muted">${esc(SF.date(r.created_at))} · ${esc(r.source || '')}</div>
        <ul class="small muted" style="margin:6px 0 0 16px">${(r.log || []).map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`).join('')
      : empty('Natija yo‘q', 'Sinovdan o‘tkazing yoki izohlar kelishini kuting.')}</div>`;
  }
}
SF.act.edTab = (d) => { SF.state.editorTab = d.tab; SF.render(); };
SF.form.flowSave = async (f, fd) => {
  const id = f.dataset.id;
  const split = (s) => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
  try {
    await SF.api('/api/automations/' + id, { method: 'PUT', body: {
      name: fd.get('name'), description: fd.get('description'), note: fd.get('note') || 'Yangilandi',
      account_id: fd.get('account_id') ? Number(fd.get('account_id')) : null,
      config: { trigger: fd.get('trigger'), keywords: split(fd.get('keywords')), negative: split(fd.get('negative')), match: fd.get('match'),
        case_sensitive: !!fd.get('case_sensitive'), approval_required: !!fd.get('approval_required'), create_lead: !!fd.get('create_lead'),
        public_reply: fd.get('public_reply'), private_reply: fd.get('private_reply'), link_url: fd.get('link_url'), button_label: fd.get('button_label') }
    } });
    SF.toast('Saqlandi — yangi versiya yaratildi.'); SF.render();
  } catch (e) { SF.toast(e.message, 'err'); }
};
SF.form.simulate = async (f, fd) => {
  const out = document.getElementById('sim-out');
  out.innerHTML = '<div class="small muted">Tekshirilmoqda…</div>';
  try {
    const r = await SF.api('/api/automations/simulate', { method: 'POST', body: { text: fd.get('text'), trigger: fd.get('trigger') } });
    out.innerHTML = r.matched ? `<div class="ok-box"><strong>Mos keldi — ishlagan bloklar:</strong></div><div class="card mt"><ul class="small" style="margin-left:16px">${(r.steps || []).map(s => `<li>${esc(s.flow || '')}: ${esc(s.line || '')}</li>`).join('')}</ul></div>`
      : `<div class="warn-box">Qoida mos kelmadi. ${esc((r.steps || []).map(s => s.step || '').join(' '))}</div>`;
  } catch (e) { out.innerHTML = `<div class="err-box">${esc(e.message)}</div>`; }
};
SF.act.restoreVer = (d) => SF.confirm('Versiya ' + d.v + ' qaytarilsinmi? U yangi versiya sifatida saqlanadi.', async () => {
  try { await SF.api('/api/automations/' + d.id + '/versions/' + d.v + '/restore', { method: 'POST' }); SF.toast('Qaytarildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
}, 'Qaytarish');
})();
