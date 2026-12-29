/* SocialFlow AI v3 — sahifalar 3: Smart Inbox, CRM, kalit so‘zlar, Comment→DM, Story, studiya, kalendar, analitika, AI */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc, ic, badge, empty, warn, card, stat, num, pct } = SF;

/* =================== SMART INBOX =================== */
const ib = SF.inbox = { id: null, search: '', filter: 'all', convs: [], detail: null, suggestion: '', members: [], busy: false };

ROUTES.inbox = { title: 'Aqlli xabarlar', fn: async (pg) => {
  const d = await SF.api('/api/inbox/conversations');
  ib.convs = d.conversations || []; ib.members = d.members || [];
  if (!ib.id && ib.convs.length) ib.id = ib.convs[0].id;
  let det = null, detErr = '';
  if (ib.id) { try { det = await SF.api('/api/inbox/conversations/' + ib.id); } catch (e) { detErr = e.message; } }
  ib.detail = det;
  let items = ib.convs;
  if (ib.filter === 'unread') items = items.filter(c => c.unread > 0);
  if (ib.filter === 'handover') items = items.filter(c => c.handover);
  const q = ib.search.trim().toLowerCase();
  if (q) items = items.filter(c => (c.customer_username + ' ' + (c.last_text || '') + ' ' + (c.tags || []).join(' ')).toLowerCase().includes(q));

  const conv = (c) => `<div class="conv ${ib.id === c.id ? 'active' : ''}" data-act="ibOpen" data-id="${c.id}">
    <div class="row between"><div class="row" style="gap:8px;min-width:0"><div class="avatar sm">${esc(String(c.customer_username || 'M').slice(0, 2).toUpperCase())}</div>
      <div style="min-width:0"><div class="u" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">@${esc(c.customer_username)}</div>
      <div class="small muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.last_text || '')}</div></div></div>
      ${c.unread ? `<span class="unread">${c.unread}</span>` : ''}</div>
    <div class="row small muted" style="gap:6px;margin-top:4px">${(c.tags || []).map(t => `<span class="kw tiny">${esc(t)}</span>`).join('')}${c.handover ? badge('operator', 'warn') : ''}<span class="grow"></span><span>${esc(SF.ago(c.created_at))}</span></div>
  </div>`;

  const msgs = det ? (det.messages || []) : [];
  const conversation = det ? det.conversation || {} : {};
  const lead = det ? det.lead : null;
  const chatHtml = det ? `<div class="chat">
      <div class="chat-head"><div class="row" style="gap:8px;min-width:0"><div class="avatar sm">${esc(String(conversation.customer_username || 'M').slice(0, 2).toUpperCase())}</div>
        <div style="min-width:0"><div style="font-weight:700">@${esc(conversation.customer_username)}</div><div class="small muted">${conversation.handover ? 'Operator bilan' : 'AI avtomatik javob'} · ${esc(SF.ago(conversation.created_at))}</div></div></div>
        <div class="row" style="gap:6px"><button class="btn sm" data-act="ibHandover" data-id="${conversation.id}" data-on="${conversation.handover ? '0' : '1'}">${conversation.handover ? 'AI’ga qaytarish' : 'Operatorga'}</button>
        <button class="btn sm" data-act="ibCrm" data-id="${conversation.id}" data-user="${esc(conversation.customer_username)}">${ic('users', 13)} CRM</button></div></div>
      <div class="msgs" id="ib-msgs">${msgs.length ? msgs.map(m => `<div class="bubble ${m.direction === 'out' ? 'out' : 'in'}">${esc(m.text)}<div class="meta">${m.ai_generated ? 'AI · ' : ''}${esc(SF.date(m.created_at))}</div></div>`).join('') : '<div class="small muted center">Xabar yo‘q</div>'}</div>
      <div class="quick-tpl row" style="gap:6px">${['Narxlar', 'Yetkazib berish', 'Katalog havolasi', 'Rahmat'].map(t => `<button class="btn sm ghost" data-act="ibTpl" data-text="${t}">${t}</button>`).join('')}<button class="btn sm ghost" data-act="ibAi">${ic('sparkle', 13)} AI taklif</button></div>
      <div class="small muted" id="ib-sugg">${ib.suggestion ? 'AI taklifi: ' + esc(ib.suggestion) : ''}</div>
      <form data-form="ibReply" class="composer" data-id="${conversation.id}">
        <input name="text" placeholder="Javob yozing…" required autocomplete="off">
        <button class="btn primary" aria-label="Yuborish">${ic('send', 16)}</button>
      </form>
    </div>`
    : `<div class="chat">${empty(detErr ? 'Xabarlar yuklanmadi' : 'Suhbat tanlanmagan', detErr || 'Chapdagi ro‘yxatdan suhbatni tanlang.')}</div>`;

  const info = det ? `<div class="pane info"><h4 class="mini-h">Mijoz</h4>
      <div class="kv"><span>Foydalanuvchi</span><strong>@${esc(conversation.customer_username)}</strong></div>
      <div class="kv"><span>Holat</span><strong>${esc(conversation.status || 'ochiq')}</strong></div>
      <div class="kv"><span>Operator</span><strong>${conversation.handover ? 'ha' : 'yo‘q (AI)'}</strong></div>
      ${lead ? `<div class="kv"><span>CRM bali</span><strong>${num(lead.score)} (${esc(lead.score_label || '')})</strong></div><div class="kv"><span>Lid holati</span><strong>${esc(lead.status || '')}</strong></div>` : '<div class="small muted mt">CRM’da lid yo‘q</div>'}
      <div class="mt"><h4 class="mini-h">Teglar</h4><div class="row" style="gap:6px">${(conversation.tags || []).map(t => `<span class="kw">${esc(t)}</span>`).join('') || '<span class="small muted">Teg yo‘q</span>'}</div></div>
      <form data-form="ibNote" data-id="${conversation.id}" class="mt"><label class="f">Ichki izoh</label><textarea name="notes" style="min-height:70px">${esc(conversation.notes || '')}</textarea><button class="btn sm mt">Saqlash</button></form>
      <button class="btn sm danger mt" data-act="ibAssign" data-id="${conversation.id}">O‘zimga biriktirish</button>
    </div>` : '<div class="pane info"></div>';

  pg.innerHTML = `<div class="row between mb">
      <div class="row" style="gap:8px"><div class="search-inp">${ic('search', 15)}<input id="ib-search" placeholder="Xabar yoki mijoz qidirish" value="${esc(ib.search)}"></div>
      <div class="tabs" style="margin:0">${[['all', 'Barchasi'], ['unread', 'O‘qilmagan'], ['handover', 'Operator']].map(t => `<button class="tab ${ib.filter === t[0] ? 'active' : ''}" data-act="ibFilter" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div></div>
      <div class="row"><button class="btn sm" data-act="ibSimulate">${ic('sparkle', 13)} Sinov xabari</button><a class="btn sm" href="#/accounts">Hisoblar</a></div>
    </div>
    <div class="inbox"><div class="pane list">${items.length ? items.map(conv).join('') : empty('Suhbat topilmadi', 'Filtrni o‘zgartiring yoki yangi izohlarni kuting.')}</div>${chatHtml}${info}</div>`;

  const ms = document.getElementById('ib-msgs'); if (ms) ms.scrollTop = ms.scrollHeight;
  const si = document.getElementById('ib-search');
  if (si) si.oninput = (e) => { ib.search = e.target.value; clearTimeout(si._t); si._t = setTimeout(() => SF.render().then(() => { const n = document.getElementById('ib-search'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }), 350); };
} };
SF.act.ibOpen = (d) => { ib.id = Number(d.id); ib.suggestion = ''; SF.render(); };
SF.act.ibFilter = (d) => { ib.filter = d.tab; SF.render(); };
SF.act.ibTpl = (d) => { const inp = document.querySelector('form[data-form="ibReply"] input[name="text"]'); if (inp) { const map = { 'Narxlar': 'Assalomu alaykum! Narxlarimiz 149 000 so‘mdan boshlanadi.', 'Yetkazib berish': 'Yetkazib berish Toshkent bo‘ylab 1 kunda, 15 000 so‘m.', 'Katalog havolasi': 'Katalog: https://example.com/katalog', 'Rahmat': 'Rahmat! Yana savollaringiz bo‘lsa yozing.' }; inp.value = map[d.text] || d.text; inp.focus(); } };
SF.act.ibAi = async () => {
  if (!ib.id) return;
  const box = document.getElementById('ib-sugg');
  if (box) box.textContent = 'AI taklif tayyorlanmoqda…';
  try {
    const r = await SF.api('/api/inbox/conversations/' + ib.id + '/ai-suggest', { method: 'POST', body: {} });
    ib.suggestion = r.suggestion || '';
    const inp = document.querySelector('form[data-form="ibReply"] input[name="text"]');
    if (inp) { inp.value = ib.suggestion; inp.focus(); }
    if (box) box.textContent = ib.suggestion ? 'AI taklifi maydonga qo‘yildi. Tekshirib yuboring.' : 'Taklif bo‘sh.';
  } catch (e) { if (box) box.textContent = e.message; }
};
SF.form.ibReply = async (f, fd) => {
  const text = String(fd.get('text') || '').trim();
  if (!text) return SF.toast('Xabar matnini yozing.', 'err');
  const btn = f.querySelector('button'); btn.disabled = true;
  try { const r = await SF.api('/api/inbox/conversations/' + f.dataset.id + '/reply', { method: 'POST', body: { text } }); SF.toast(r.message || 'Yuborildi'); ib.suggestion = ''; SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); btn.disabled = false; }
};
SF.act.ibHandover = async (d) => {
  try { await SF.api('/api/inbox/conversations/' + d.id + '/handover', { method: 'POST', body: { handover: d.on === '1' } }); SF.toast('Holat yangilandi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.ibAssign = async (d) => {
  try { const me = SF.state.me && SF.state.me.user; await SF.api('/api/inbox/conversations/' + d.id + '/assign', { method: 'POST', body: { user_id: me ? me.id : null } }); SF.toast('Sizga biriktirildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.form.ibNote = async (f, fd) => {
  try { await SF.api('/api/inbox/conversations/' + f.dataset.id + '/notes', { method: 'POST', body: { notes: fd.get('notes') } }); SF.toast('Izoh saqlandi'); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.ibCrm = async (d) => {
  try { await SF.api('/api/crm/leads', { method: 'POST', body: { username: d.user, source: 'inbox' } }); SF.toast('CRM’ga qo‘shildi'); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.ibSimulate = async () => {
  try { const r = await SF.api('/api/inbox/simulate-incoming', { method: 'POST', body: {} }); SF.toast(r.message || 'Sinov xabari keldi'); if (r.conversation_id) ib.id = r.conversation_id; SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== MIJOZLAR (CRM) =================== */
SF.state.crmStatus = 'all';
ROUTES.crm = { title: 'Mijozlar (CRM)', fn: async (pg) => {
  const d = await SF.api('/api/crm/leads');
  let leads = d.leads || [];
  if (!d.allowed) { pg.innerHTML = card(warn('CRM bu tarifda mavjud emas.') + '<a class="btn primary" href="#/billing">Tarifni ko‘rish</a>'); return; }
  if (SF.state.crmStatus !== 'all') leads = leads.filter(l => l.status === SF.state.crmStatus);
  const statuses = ['new', 'qualified', 'converted', 'lost'];
  const label = { new: 'Yangi', qualified: 'Suhbatda', converted: 'Mijoz', lost: 'Yo‘qotilgan' };
  const all = d.leads || [];
  pg.innerHTML = `
  <div class="grid c4 mb">${stat('Jami lidlar', num(all.length), 'CRM bazasi', 'users')}${stat('Suhbatda', num(all.filter(l => l.status === 'qualified').length), 'Faol muloqot', 'message')}${stat('Mijozga aylandi', num(all.filter(l => l.status === 'converted').length), 'Sotuv', 'check')}${stat('O‘rtacha ball', num(Math.round(all.reduce((s, l) => s + (Number(l.score) || 0), 0) / Math.max(1, all.length))), 'AI bahosi', 'target')}</div>
  <div class="row between mb"><div class="tabs" style="margin:0">${[['all', 'Barchasi']].concat(statuses.map(s => [s, label[s]])).map(t => `<button class="tab ${SF.state.crmStatus === t[0] ? 'active' : ''}" data-act="crmStatus" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div></div>
  <div class="card">${leads.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Mijoz</th><th>Holat</th><th>Ball</th><th>Teglar</th><th>Mahsulot</th><th>Oxirgi aloqa</th><th></th></tr></thead><tbody>
    ${leads.map(l => `<tr><td><div class="row" style="gap:8px"><div class="avatar sm">${esc(String(l.username || 'M').slice(0, 2).toUpperCase())}</div><strong>@${esc(l.username)}</strong></div></td>
      <td><select data-change="crmChange" data-id="${l.id}" style="padding:4px 8px;font-size:12px">${statuses.map(s => `<option value="${s}" ${l.status === s ? 'selected' : ''}>${label[s]}</option>`).join('')}</select></td>
      <td>${badge(num(l.score) + ' · ' + (l.score_label || ''), l.score >= 70 ? 'good' : l.score >= 40 ? 'warn' : 'bad')}</td>
      <td>${(l.tags || []).map(t => `<span class="kw tiny">${esc(t)}</span>`).join('') || '—'}</td>
      <td class="small">${esc(l.products || '—')}</td><td class="small muted">${esc(SF.ago(l.last_at))}</td>
      <td><div class="row" style="gap:4px"><button class="btn sm" data-act="crmScore" data-id="${l.id}">${ic('sparkle', 12)}</button><a class="btn sm" href="#/inbox">Chat</a></div></td></tr>`).join('')}
  </tbody></table></div>` : empty('Lid topilmadi', 'Izoh yoki Direct orqali kelgan mijozlar shu yerda paydo bo‘ladi.')}</div>`;
} };
SF.act.crmStatus = (d) => { SF.state.crmStatus = d.tab; SF.render(); };
SF.change.crmChange = async (d, el) => {
  try { await SF.api('/api/crm/leads/' + d.id, { method: 'PUT', body: { status: el.value } }); SF.toast('Holat yangilandi'); }
  catch (e) { SF.toast(e.message, 'err'); SF.render(); }
};
SF.act.crmScore = async (d) => {
  try { const r = await SF.api('/api/crm/leads/' + d.id + '/score', { method: 'POST', body: {} }); SF.toast('Ball yangilandi: ' + (r.reason || '')); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== KALIT SO‘ZLAR =================== */
ROUTES.keywords = { title: 'Kalit so‘zlar', fn: async (pg) => {
  const d = await SF.api('/api/keywords');
  const kws = d.keywords || [];
  pg.innerHTML = `<div class="grid c2">
    <div class="card"><h3>Kalit so‘z qo‘shish</h3>
      <form data-form="kwAdd" class="mt"><div class="field"><label class="f">So‘z</label><input name="word" required maxlength="40" placeholder="NARX"></div>
      <div class="grid c2"><div class="field"><label class="f">Qoida</label><select name="flow_id"><option value="">Faqat kutubxona</option>${(d.flows || []).map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select></div>
      <div class="field"><label class="f">Mos kelish</label><select name="match_type"><option value="partial">Qismiy</option><option value="exact">To‘liq</option></select></div>
      <div class="field"><label class="f">Guruh</label><input name="group_name" placeholder="kampaniya"></div>
      <div class="field"><label class="f">Muhimlik</label><input name="priority" type="number" value="10" min="1" max="100"></div></div>
      <div class="row"><label class="check"><input type="checkbox" name="is_negative"> Taqiqlangan so‘z</label><label class="check"><input type="checkbox" name="case_sensitive"> Katta-kichik harf muhim</label></div>
      <button class="btn primary mt">Qo‘shish</button></form>
      <form data-form="kwGroup" class="row mt"><input name="name" placeholder="Yangi guruh nomi" class="grow" required><button class="btn">Guruh qo‘shish</button></form>
      <div class="row mt" style="gap:6px">${(d.groups || []).map(g => `<span class="kw">${esc(g.name)}</span>`).join('') || '<span class="small muted">Guruh yo‘q</span>'}</div>
    </div>
    <div class="card"><h3>AI kalit so‘z tavsiyasi</h3><p class="small muted" style="margin:6px 0 10px">Mavzu yoki mahsulot tavsifini yozing. Tavsiyalar avtomatik qo‘shilmaydi — o‘zingiz tekshirib qo‘shasiz.</p>
      <form data-form="kwSuggest"><div class="field"><label class="f">Mavzu / mahsulot</label><textarea name="topic" required placeholder="Masalan: qo‘lda tikilgan sumkalar, Toshkentda yetkazib berish"></textarea></div><button class="btn primary">Tavsiya olish</button></form>
      <div id="kw-sug" class="mt"></div></div>
  </div>
  <div class="card mt"><div class="row between mb"><h3>Kalit so‘zlar kutubxonasi</h3><span class="badge">${kws.length}</span></div>
    ${kws.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>So‘z</th><th>Qoida</th><th>Mos kelish</th><th>Turi</th><th>Urishlar</th><th>Holat</th><th></th></tr></thead><tbody>
      ${kws.map(k => `<tr><td><strong>${esc(k.word)}</strong>${k.group_name ? `<div class="small muted">${esc(k.group_name)}</div>` : ''}</td><td class="small">${esc(k.flow_name || '—')}</td><td class="small">${k.match_type === 'exact' ? 'To‘liq' : 'Qismiy'}</td>
        <td>${k.is_negative ? badge('taqiqlangan', 'bad') : badge('oddiy', 'good')}</td><td>${num(k.hits)}</td>
        <td><button class="btn sm ${k.active ? 'good' : ''}" data-act="kwToggle" data-id="${k.id}" data-active="${k.active ? '1' : '0'}">${k.active ? 'Faol' : 'O‘chiq'}</button></td>
        <td><button class="btn sm danger" data-act="kwDel" data-id="${k.id}">${ic('trash', 12)}</button></td></tr>`).join('')}
    </tbody></table></div>` : empty('Kalit so‘z yo‘q', 'Birinchi so‘zni qo‘shing.')}</div>`;
} };
SF.form.kwAdd = async (f, fd) => {
  try {
    await SF.api('/api/keywords', { method: 'POST', body: { word: fd.get('word'), flow_id: fd.get('flow_id') ? Number(fd.get('flow_id')) : null, match_type: fd.get('match_type'), group_name: fd.get('group_name'), priority: Number(fd.get('priority') || 10), is_negative: !!fd.get('is_negative'), case_sensitive: !!fd.get('case_sensitive') } });
    SF.toast('Kalit so‘z qo‘shildi'); SF.render();
  } catch (e) { SF.toast(e.message, 'err'); }
};
SF.form.kwGroup = async (f, fd) => { try { await SF.api('/api/keywords/groups', { method: 'POST', body: { name: fd.get('name') } }); SF.toast('Guruh qo‘shildi'); SF.render(); } catch (e) { SF.toast(e.message, 'err'); } };
SF.form.kwSuggest = async (f, fd) => {
  const out = document.getElementById('kw-sug');
  out.innerHTML = '<div class="small muted">Tayyorlanmoqda…</div>';
  try {
    const r = await SF.api('/api/keywords/ai-suggest', { method: 'POST', body: { topic: fd.get('topic') } });
    out.innerHTML = `<div class="ok-box mb">${esc(r.message || 'Tavsiyalar tayyor')}</div><div class="row" style="gap:6px">${(r.suggestions || []).map(w => `<button class="kw" data-act="kwSuggestAdd" data-word="${esc(w)}">${esc(w)} <span>+</span></button>`).join('')}</div>`;
  } catch (e) { out.innerHTML = `<div class="err-box">${esc(e.message)}</div>`; }
};
SF.act.kwSuggestAdd = async (d) => {
  try { await SF.api('/api/keywords', { method: 'POST', body: { word: d.word, match_type: 'partial' } }); SF.toast('Qo‘shildi: ' + d.word); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.kwToggle = async (d) => {
  try { await SF.api('/api/keywords/' + d.id, { method: 'PUT', body: { active: d.active !== '1' } }); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.kwDel = (d) => SF.confirm('Bu kalit so‘zni o‘chirasizmi?', async () => {
  try { await SF.api('/api/keywords/' + d.id, { method: 'DELETE' }); SF.toast('O‘chirildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
});

/* =================== COMMENT → DIRECT =================== */
ROUTES.cdm = { title: 'Izoh → Direct', fn: async (pg) => {
  const d = await SF.api('/api/automations');
  const list = (d.automations || []).filter(a => ['comment_keyword', 'video_keyword'].includes((a.config || {}).trigger || a.trigger));
  const accs = (await SF.api('/api/accounts')).accounts || [];
  pg.innerHTML = `
  <div class="card mb"><div class="row between"><div><h3>Izoh → Direct</h3><p class="small muted" style="margin-top:4px">Izohdagi kalit so‘zni topadi, ommaviy javob beradi va Direct’ga havola yuboradi.</p></div><a class="btn primary" href="#/automations/new">${ic('plus', 15)} Yangi qoida</a></div></div>
  <div class="grid c2">
    <div class="card"><h3>Tez sozlash</h3>
      <form data-form="cdmCreate" class="mt">
        <div class="grid c2"><div class="field"><label class="f">Nom</label><input name="name" required maxlength="80" placeholder="NARX kampaniyasi"></div>
        <div class="field"><label class="f">Akkaunt</label><select name="account_id"><option value="">Barchasi</option>${accs.map(a => `<option value="${a.id}">@${esc(a.username)}</option>`).join('')}</select></div></div>
        <div class="field"><label class="f">Kalit so‘zlar (vergul bilan)</label><input name="keywords" required placeholder="NARX, KATALOG, LINK"></div>
        <div class="field"><label class="f">Ommaviy izoh javobi</label><textarea name="public_reply" required maxlength="280" placeholder="Assalomu alaykum! Ma’lumotni Direct orqali yubordik."></textarea></div>
        <div class="field"><label class="f">Direct xabar</label><textarea name="private_reply" required placeholder="Salom! Siz so‘ragan ma’lumot quyidagi havolada."></textarea></div>
        <div class="field"><label class="f">Havola</label><input name="link_url" inputmode="url" placeholder="https://example.com/katalog"></div>
        <button class="btn primary">Saqlash va faollashtirish</button>
      </form></div>
    <div class="card"><h3>Faol qoidalar</h3>${list.length ? list.map(a => `<div class="list-item"><div class="row between"><a href="#/automations/${a.id}" style="font-weight:700">${esc(a.name)}</a>${a.status === 'active' ? badge('faol', 'good') : badge('to‘xtatilgan', 'warn')}</div>
      <div class="row" style="gap:6px;margin-top:4px">${((a.config || {}).keywords || []).map(k => `<span class="kw">${esc(k)}</span>`).join('')}</div></div>`).join('') : empty('Qoida yo‘q', 'Chapdagi shakl orqali birinchisini yarating.')}</div>
  </div>`;
} };
SF.form.cdmCreate = async (f, fd) => {
  const kws = String(fd.get('keywords') || '').split(',').map(x => x.trim()).filter(Boolean);
  if (!kws.length) return SF.toast('Kamida bitta kalit so‘z kiriting.', 'err');
  const link = String(fd.get('link_url') || '').trim();
  if (link && !/^https?:\/\/.+/i.test(link)) return SF.toast('Havola http:// yoki https:// bilan boshlanishi kerak.', 'err');
  try {
    const r = await SF.api('/api/automations', { method: 'POST', body: { name: fd.get('name'), account_id: fd.get('account_id') ? Number(fd.get('account_id')) : null, trigger: 'comment_keyword', keywords: kws, status: 'active', config: { trigger: 'comment_keyword', keywords: kws, public_reply: fd.get('public_reply'), private_reply: fd.get('private_reply'), link_url: link } } });
    SF.toast('Qoida yaratildi'); SF.go('#/automations/' + (r.id || ''));
  } catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== STORY AVTOMATLASHTIRISH =================== */
ROUTES.story = { title: 'Story avtomatlashtirish', fn: async (pg) => {
  const d = await SF.api('/api/automations');
  const list = (d.automations || []).filter(a => String(((a.config || {}).trigger) || a.trigger || '').indexOf('story') === 0);
  pg.innerHTML = `<div class="card mb"><div class="row between"><div><h3>Story avtomatlashtirish</h3><p class="small muted" style="margin-top:4px">Story’ga javob yozgan mijozlarga avtomatik Direct xabar yuboring.</p></div>${badge('Meta ruxsati talab qilinadi', 'info')}</div></div>
  <div class="grid c2">
    <div class="card"><h3>Yangi Story qoidasi</h3>
      <form data-form="storyCreate" class="mt">
        <div class="field"><label class="f">Nom</label><input name="name" required maxlength="80" placeholder="Story javobi — chegirma"></div>
        <div class="field"><label class="f">Hodisa</label><select name="trigger"><option value="story_reply">Story’ga javob</option><option value="story_mention">Story’da eslatish</option></select></div>
        <div class="field"><label class="f">Javob matni</label><textarea name="private_reply" required placeholder="Rahmat! Sizga chegirma kodi: FLOW10"></textarea></div>
        <div class="field"><label class="f">Havola (ixtiyoriy)</label><input name="link_url" inputmode="url" placeholder="https://example.com/chegirma"></div>
        <button class="btn primary">Saqlash</button></form></div>
    <div class="card"><h3>Story qoidalari</h3>${list.length ? list.map(a => `<div class="list-item row between"><a href="#/automations/${a.id}" style="font-weight:700">${esc(a.name)}</a>${a.status === 'active' ? badge('faol', 'good') : badge('to‘xtatilgan', 'warn')}</div>`).join('') : empty('Qoida yo‘q', 'Story javoblari uchun birinchi qoidani yarating.')}</div>
  </div>`;
} };
SF.form.storyCreate = async (f, fd) => {
  try {
    const r = await SF.api('/api/automations', { method: 'POST', body: { name: fd.get('name'), trigger: fd.get('trigger'), keywords: [], config: { trigger: fd.get('trigger'), keywords: [], private_reply: fd.get('private_reply'), link_url: fd.get('link_url') } } });
    SF.toast('Saqlandi'); SF.go('#/automations/' + (r.id || ''));
  } catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== KREATIV STUDIYA =================== */
ROUTES.creative = { title: 'Kreativ studiya', fn: async (pg) => {
  const d = await SF.api('/api/creative/assets');
  const assets = d.assets || [];
  pg.innerHTML = `<div class="card mb"><div class="row between"><div><h3>Kreativ studiya</h3><p class="small muted" style="margin-top:4px">Post va Story uchun vizual g‘oyalar. Video yaratilmaydi.</p></div></div></div>
  <div class="grid c2">
    <div class="card"><h3>Yangi kreativ</h3><form data-form="crGen" class="mt">
      <div class="field"><label class="f">Sarlavha</label><input name="title" required maxlength="60" placeholder="Yangi kolleksiya e’loni"></div>
      <div class="grid c2"><div class="field"><label class="f">Turi</label><select name="kind"><option value="post">Post</option><option value="story">Story</option></select></div>
      <div class="field"><label class="f">Format</label><select name="format"><option>1:1</option><option>4:5</option><option>9:16</option></select></div></div>
      <div class="field"><label class="f">G‘oya / matn</label><textarea name="prompt" required placeholder="Qo‘lda tikilgan sumkalar, yashil fon, minimal uslub"></textarea></div>
      <button class="btn primary">${ic('wand', 15)} Yaratish</button></form><div id="cr-out" class="mt"></div></div>
    <div class="card"><h3>Kreativlar</h3>${assets.length ? `<div class="grid c2 mt">${assets.map(a => `<div class="asset"><img src="${esc(a.url)}" alt="${esc(a.title)}"><div class="small" style="font-weight:600;margin-top:4px">${esc(a.title)}</div><div class="small muted">${esc(a.format || '')} · ${esc(SF.dateShort(a.created_at))}</div><button class="btn sm danger mt" data-act="crDel" data-id="${a.id}">${ic('trash', 12)} O‘chirish</button></div>`).join('')}</div>` : empty('Kreativ yo‘q', 'Birinchi dizaynni yarating.')}</div>
  </div>`;
} };
SF.form.crGen = async (f, fd) => {
  const out = document.getElementById('cr-out'); out.innerHTML = '<div class="small muted">Yaratilmoqda…</div>';
  try {
    const r = await SF.api('/api/creative/generate', { method: 'POST', body: { title: fd.get('title'), kind: fd.get('kind'), format: fd.get('format'), prompt: fd.get('prompt') } });
    out.innerHTML = r.asset && r.asset.url ? `<div class="ok-box mb">${esc(r.message || 'Tayyor')}</div><img src="${esc(r.asset.url)}" alt="" class="gen-img">` : `<div class="ok-box">${esc(r.message || 'Yaratildi')}</div>`;
    SF.toast('Kreativ yaratildi'); setTimeout(() => SF.render(), 900);
  } catch (e) { out.innerHTML = `<div class="err-box">${esc(e.message)}</div>`; }
};
SF.act.crDel = (d) => SF.confirm('Bu kreativni o‘chirasizmi?', async () => {
  try { await SF.api('/api/creative/assets/' + d.id, { method: 'DELETE' }); SF.render(); } catch (e) { SF.toast(e.message, 'err'); }
});

/* =================== KONTENT KALENDAR =================== */
ROUTES.calendar = { title: 'Kontent kalendar', fn: async (pg) => {
  const d = await SF.api('/api/posts');
  const posts = d.posts || [];
  const now = new Date(); const y = now.getFullYear(), m = now.getMonth();
  const first = new Date(y, m, 1); const startDow = (first.getDay() + 6) % 7; const days = new Date(y, m + 1, 0).getDate();
  const MON = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  const byDay = {}; posts.forEach(p => { const dt = p.scheduled_at || p.published_at; if (!dt) return; const dd = new Date(dt); if (dd.getMonth() === m && dd.getFullYear() === y) byDay[dd.getDate()] = (byDay[dd.getDate()] || []).concat(p); });
  let cells = '';
  for (let i = 0; i < startDow; i++) cells += '<div class="cal-cell muted"></div>';
  for (let day = 1; day <= days; day++) {
    const isToday = day === now.getDate();
    cells += `<div class="cal-cell ${isToday ? 'today' : ''}"><div class="cal-d">${day}</div>${(byDay[day] || []).map(p => `<div class="cal-ev" title="${esc(p.caption || '')}">${p.status === 'scheduled' ? ic('clock', 11) : p.status === 'published' ? ic('check', 11) : ic('file', 11)} ${esc((p.caption || 'Post').slice(0, 16))}</div>`).join('')}</div>`;
  }
  pg.innerHTML = `<div class="row between mb"><div><h3>${MON[m]} ${y}</h3><div class="small muted">Rejalashtirilgan va chop etilgan postlar</div></div><button class="btn primary" data-act="postNew">${ic('plus', 15)} Post qo‘shish</button></div>
  <div class="card"><div class="cal-head">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map(x => `<div>${x}</div>`).join('')}</div><div class="cal-grid">${cells}</div></div>
  <div class="card mt"><h3>Postlar ro‘yxati</h3>${posts.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Izoh</th><th>Hisob</th><th>Holat</th><th>Vaqt</th><th></th></tr></thead><tbody>
    ${posts.map(p => `<tr><td class="small" style="max-width:280px">${esc((p.caption || '—').slice(0, 70))}</td><td class="small">@${esc(p.account_username || '—')}</td>
      <td>${p.status === 'published' ? badge('chop etilgan', 'good') : p.status === 'scheduled' ? badge('rejalashtirilgan', 'info') : badge('qoralama', 'warn')}</td>
      <td class="small muted">${esc(SF.date(p.scheduled_at || p.published_at))}</td>
      <td><div class="row" style="gap:4px">${p.status !== 'published' ? `<button class="btn sm" data-act="postPublish" data-id="${p.id}">Chop etish</button>` : ''}<button class="btn sm danger" data-act="postDel" data-id="${p.id}">${ic('trash', 12)}</button></div></td></tr>`).join('')}
  </tbody></table></div>` : empty('Post yo‘q', 'Birinchi postni rejalashtiring.')}</div>`;
} };
SF.act.postNew = () => {
  SF.modal('Yangi post', `<form data-form="postNew">
    <div class="field"><label class="f">Izoh matni</label><textarea name="caption" required maxlength="2200" placeholder="Yangi kolleksiya! #handmade"></textarea></div>
    <div class="field"><label class="f">Rejalashtirish vaqti</label><input name="scheduled_at" type="datetime-local"></div>
    <div class="field"><label class="f">Media havolasi (ixtiyoriy)</label><input name="media_url" inputmode="url" placeholder="https://"></div>
    <button class="btn primary">Saqlash</button></form>`);
};
SF.form.postNew = async (f, fd) => {
  try { await SF.api('/api/posts', { method: 'POST', body: { caption: fd.get('caption'), scheduled_at: fd.get('scheduled_at') || null, media_url: fd.get('media_url'), media_type: 'IMAGE' } }); SF.closeModal(); SF.toast('Post saqlandi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.postPublish = async (d) => {
  try { const r = await SF.api('/api/posts/' + d.id + '/publish', { method: 'POST' }); SF.toast(r.message || 'Chop etildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.postDel = (d) => SF.confirm('Bu postni o‘chirasizmi?', async () => {
  try { await SF.api('/api/posts/' + d.id, { method: 'DELETE' }); SF.render(); } catch (e) { SF.toast(e.message, 'err'); }
});

/* =================== ANALITIKA =================== */
ROUTES.analytics = { title: 'Analitika', fn: async (pg) => {
  const d = await SF.api('/api/analytics');
  const t = d.totals || {};
  const series = d.series || [];
  const maxR = Math.max(1, ...series.map(s => Number(s.reach) || 0));
  const auto = d.automation || [];
  const leads = d.leads || {};
  pg.innerHTML = `
  <div class="grid c4 mb">${stat('Obunachilar', num(t.followers), 'Jami', 'users')}${stat('Qamrov', num(t.reach), 'Ko‘rsatish: ' + num(t.impressions), 'eye')}${stat('Jalb qilish', pct(t.engagement), 'Layk, izoh, saqlash', 'heart')}${stat('Izohlar', num(t.comments), 'Layklar: ' + num(t.likes), 'comment')}</div>
  <div class="grid c2">
    <div class="card"><div class="row between mb"><h3>Qamrov dinamikasi</h3><span class="badge">${series.length} kun</span></div>
      ${series.length ? `<div class="bars">${series.map((s, i) => `<div class="b" style="height:${Math.max(4, Math.round(100 * (Number(s.reach) || 0) / maxR))}%;animation-delay:${i * .03}s" title="${esc(SF.dateShort(s.day))}: ${num(s.reach)}"></div>`).join('')}</div>` : empty('Ma’lumot yo‘q', 'Hisobni sinxronlang.')}</div>
    <div class="card"><h3>Direct statistikasi</h3><div class="kv"><span>Suhbatlar</span><strong>${num((d.dm || {}).conversations)}</strong></div><div class="kv"><span>Kelgan xabarlar</span><strong>${num((d.dm || {}).inbound)}</strong></div><div class="kv"><span>Yuborilgan</span><strong>${num((d.dm || {}).outbound)}</strong></div>
      <h3 class="mt">Lidlar</h3><div class="kv"><span>Jami</span><strong>${num(leads.total)}</strong></div><div class="kv"><span>Mijozga aylandi</span><strong>${num(leads.converted)}</strong></div><div class="kv"><span>Konversiya</span><strong>${pct(leads.conversion_rate)}</strong></div></div>
  </div>
  <div class="card mt"><h3>Avtomatlashtirish natijalari</h3>${auto.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Qoida</th><th>Mos keldi</th><th>Ishga tushdi</th><th>Samaradorlik</th></tr></thead><tbody>
    ${auto.map(a => `<tr><td><strong>${esc(a.name)}</strong></td><td>${num(a.matched)}</td><td>${num(a.runs)}</td><td><div class="pbar"><div style="width:${Math.min(100, Math.round(100 * (a.matched || 0) / Math.max(1, a.runs || 1)))}%"></div></div></td></tr>`).join('')}</tbody></table></div>` : empty('Natija yo‘q', 'Qoidalar ishlagach statistikasi shu yerda.')}</div>
  ${d.advanced ? '' : warn('Kengaytirilgan analitika Pro tarifida mavjud.')}`;
} };

/* =================== AI MASLAHATCHI =================== */
ROUTES.advisor = { title: 'Sun’iy intellekt maslahatchi', fn: async (pg) => {
  let rec = { recommendations: [] };
  try { rec = await SF.api('/api/ai/recommendations'); } catch (e) {}
  pg.innerHTML = `<div class="grid c2">
    <div class="card"><h3>Sun’iy intellekt maslahatchi</h3><p class="small muted" style="margin:6px 0 12px">Taxlil haqiqiy ma’lumotlaringizga asoslanadi. AI bilmagan savol operatorga yo‘naltiriladi.</p>
      <form data-form="advAsk"><div class="field"><label class="f">Savolingiz</label><textarea name="question" required placeholder="Nima uchun izohlar kamaydi? Qaysi videoni yaxshilash kerak?"></textarea></div><button class="btn primary">${ic('sparkle', 15)} Maslahat olish</button></form>
      <div id="adv-out" class="mt"></div></div>
    <div class="card"><h3>Tavsiyalar</h3>${(rec.recommendations || []).length ? (rec.recommendations || []).map(r => `<div class="list-item"><div class="row between"><strong class="small">${esc(r.kind || 'tavsiya')}</strong><span class="small muted">${esc(SF.ago(r.created_at))}</span></div><div class="small pre" style="margin-top:4px">${esc(r.content)}</div></div>`).join('') : empty('Tavsiya yo‘q', 'Savol bering — AI javob beradi.')}</div>
  </div>`;
} };
SF.form.advAsk = async (f, fd) => {
  const out = document.getElementById('adv-out'); out.innerHTML = '<div class="small muted">O‘ylanmoqda…</div>';
  try {
    const r = await SF.api('/api/ai/advisor', { method: 'POST', body: { question: fd.get('question') } });
    out.innerHTML = `<div class="ok-box mb">AI javobi</div><div class="pre small">${esc(r.advice || r.answer || '')}</div>`;
  } catch (e) { out.innerHTML = `<div class="err-box">${esc(e.message)}</div>`; }
};
})();
