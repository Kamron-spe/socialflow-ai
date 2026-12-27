/* SocialFlow AI v3 — sahifalar 4: jamoa, tarif, sozlamalar, yordam, bildirishnomalar, shablonlar, admin */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc, ic, badge, empty, warn, card, stat, num, money, pct } = SF;

/* =================== JAMOA =================== */
ROUTES.team = { title: 'Jamoa', fn: async (pg) => {
  const d = await SF.api('/api/team');
  const members = d.members || [];
  const roleLabel = { owner: 'Egasi', admin: 'Admin', manager: 'Menejer', agent: 'Operator', viewer: 'Kuzatuvchi' };
  pg.innerHTML = `<div class="grid c2">
    <div class="card"><h3>Xodim taklif qilish</h3><p class="small muted" style="margin:6px 0 10px">${members.length}/${num(d.limit)} o‘rin band.</p>
      <form data-form="teamInvite"><div class="field"><label class="f">Elektron pochta</label><input name="email" type="email" required placeholder="xodim@kompaniya.uz"></div>
        <div class="field"><label class="f">Rol</label><select name="role"><option value="manager">Menejer</option><option value="agent">Operator</option><option value="viewer">Kuzatuvchi</option><option value="admin">Admin</option></select></div>
        <button class="btn primary">Taklif yuborish</button></form>
      <div id="team-out" class="mt"></div></div>
    <div class="card"><h3>Joriy jamoa</h3>${members.length ? members.map(m => `<div class="list-item row between">
      <div class="row" style="gap:8px"><div class="avatar sm">${esc(String(m.name || 'X').slice(0, 2).toUpperCase())}</div><div><div style="font-weight:700">${esc(m.name)}${m.user_id === (SF.state.me.user || {}).id ? ' (siz)' : ''}</div><div class="small muted">${esc(m.email)}</div></div></div>
      <div class="row" style="gap:6px">${m.role === 'owner' ? badge('egasi', 'good') : `<select data-change="teamRole" data-id="${m.user_id}" style="padding:4px 8px;font-size:12px">${Object.keys(roleLabel).map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${roleLabel[r]}</option>`).join('')}</select><button class="btn sm danger" data-act="teamDel" data-id="${m.user_id}">${ic('trash', 12)}</button>`}</div></div>`).join('') : empty('Jamoa yo‘q', '')}</div>
  </div>`;
} };
SF.form.teamInvite = async (f, fd) => {
  try {
    const r = await SF.api('/api/team/invite', { method: 'POST', body: { email: fd.get('email'), role: fd.get('role') } });
    document.getElementById('team-out').innerHTML = `<div class="ok-box">${esc(r.message || 'Taklif yuborildi')}${r.invite_token ? `<div class="mono small mt">${esc(location.origin + '/#/register?invite=' + r.invite_token)}</div>` : ''}</div>`;
    SF.toast('Taklif yuborildi');
  } catch (e) { SF.toast(e.message, 'err'); }
};
SF.change.teamRole = async (d, el) => {
  try { await SF.api('/api/team/members/' + d.id, { method: 'PUT', body: { role: el.value } }); SF.toast('Rol yangilandi'); }
  catch (e) { SF.toast(e.message, 'err'); SF.render(); }
};
SF.act.teamDel = (d) => SF.confirm('Bu xodimni jamoadan chiqarasizmi?', async () => {
  try { await SF.api('/api/team/members/' + d.id, { method: 'DELETE' }); SF.toast('Chiqarildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
});

/* =================== TARIF VA TO‘LOV =================== */
const BILL_BTN_LABEL = { free: 'Bepul boshlash', standard: 'Standardni tanlash', pro: 'Pro tarifini tanlash', max: 'Max tarifini tanlash' };
const limTxt = (v) => (v === -1 ? 'cheklanmagan' : SF.num(v));
ROUTES.billing = { title: 'Tarif va to‘lov', fn: async (pg) => {
  SF.state.selectedPlan = null;
  const d = await SF.api('/api/billing');
  const sub = d.subscription || {};
  const can = ['owner', 'admin'].includes((SF.state.me || {}).role);
  pg.innerHTML = `<div class="card mb"><div class="row between">
      <div><h3>Joriy tarif: ${esc((d.plans.find(p => p.code === d.current) || {}).name || d.current)}</h3>
        <div class="small muted" style="margin-top:4px">${sub.status === 'active' ? 'Holat: faol' : 'Holat: ' + esc(sub.status || '—')}${sub.renews_at ? ' · Yangilanish: ' + esc(SF.dateShort(sub.renews_at)) : ''}</div></div>
      <div class="row">${can && sub && sub.status === 'active' ? (sub.cancelled ? `<button class="btn sm good" data-act="billResume">Tarifni tiklash</button>` : `<button class="btn sm danger" data-act="billCancel">Tarifni bekor qilish</button>`) : ''}${!can ? badge('faqat egasi uchun', 'warn') : ''}</div>
    </div><div class="small muted mt">${esc(d.note || '')}</div></div>
  <div class="billing-plans">${(d.plans || []).map(p => `<div class="card plan" data-act="planSelect" data-code="${esc(p.code)}">
    <div class="row between"><strong>${esc(p.name)}</strong><div class="row" style="gap:6px">${p.code === 'pro' ? badge('OMMABOP', 'violet') : ''}${d.current === p.code ? badge('Joriy', 'info') : ''}${p.active === false ? badge('Noaktiv', 'bad') : ''}</div></div>
    <div class="price">${money(p.price_uzs)}${p.price_uzs ? '<small>/oy</small>' : ''}</div>
    <div class="small muted">${esc(p.description || '')}</div>
    <div class="plan-limits">
      <div class="kv"><span>Akkauntlar</span><strong>${limTxt(p.accounts)}</strong></div>
      <div class="kv"><span>Kunlik avtomatik javoblar</span><strong>${limTxt(p.daily_replies)}</strong></div>
      <div class="kv"><span>AI Q&A limiti</span><strong>${limTxt(p.ai_qa)}</strong></div>
      <div class="kv"><span>Maxsus AI Action</span><strong>${limTxt(p.ai_actions)}</strong></div>
      ${p.trial_days ? `<div class="kv"><span>Sinov muddati</span><strong>${SF.num(p.trial_days)} kun</strong></div>` : ''}
    </div>
    <ul>${(p.features || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    <button class="btn ${d.current === p.code ? '' : 'primary'} plan-cta" data-act="billChoose" data-code="${esc(p.code)}" ${(!can || d.current === p.code || p.active === false) ? 'disabled' : ''}>${d.current === p.code ? 'Joriy tarif' : (BILL_BTN_LABEL[p.code] || 'Tanlash')}</button></div>`).join('')}</div>
  <div class="card mt"><h3>To‘lovlar tarixi</h3>${(d.payments || []).length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Sana</th><th>Tarif</th><th>Summa</th><th>Holat</th></tr></thead><tbody>
    ${d.payments.map(p => `<tr><td class="small">${esc(SF.date(p.created_at))}</td><td>${esc(p.plan_code)}</td><td>${money(p.amount)}</td><td>${p.status === 'paid' ? badge('to‘langan', 'good') : badge(p.status, 'warn')}</td></tr>`).join('')}
  </tbody></table></div>` : empty('To‘lov yo‘q', '')}</div>`;
} };
SF.act.planSelect = (d, el) => {
  SF.state.selectedPlan = d.code;
  document.querySelectorAll('.billing-plans .plan').forEach(c => c.classList.remove('selected'));
  const card = el && el.closest ? el.closest('.plan') : null;
  if (card) card.classList.add('selected');
};
SF.act.billChoose = (d) => SF.confirm('“' + d.code + '” tarifiga o‘tilsinmi? To‘lov sinov rejimida.', async () => {
  try { const r = await SF.api('/api/billing/subscribe', { method: 'POST', body: { plan_code: d.code } }); SF.toast(r.message || 'Tarif o‘zgardi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
}, 'Tasdiqlash');
SF.act.billCancel = () => SF.confirm('Tarif bekor qilinsinmi? Muddat tugagach faol bo‘lmaydi.', async () => {
  try { const r = await SF.api('/api/billing/cancel', { method: 'POST' }); SF.toast(r.message || 'Bekor qilindi'); SF.render(); } catch (e) { SF.toast(e.message, 'err'); }
}, 'Bekor qilish');
SF.act.billResume = async () => {
  try { const r = await SF.api('/api/billing/resume', { method: 'POST' }); SF.toast(r.message || 'Tiklandi'); SF.render(); } catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== SOZLAMALAR =================== */
ROUTES.settings = { title: 'Sozlamalar', fn: async (pg) => {
  const me = SF.state.me || {}; const u = me.user || {}; const w = me.workspace || {};
  let meta = { capabilities: [], missing: [] }; try { meta = await SF.api('/api/meta/status'); } catch (e) {}
  const capK = { supported: 'good', permission_required: 'info', app_review_required: 'info', unavailable: 'bad', configuration_missing: 'warn' };
  pg.innerHTML = `<div class="grid c2">
    <div class="card"><h3>Profil</h3>
      <form data-form="setProfile" class="mt">
        <div class="field"><label class="f">Ism</label><input name="name" value="${esc(u.name || '')}" maxlength="80" required></div>
        <div class="field"><label class="f">Elektron pochta</label><input value="${esc(u.email || '')}" disabled></div>
        <div class="field"><label class="f">Biznes nomi</label><input name="business_name" value="${esc(w.business_name || '')}" maxlength="120"></div>
        <div class="grid c2"><div class="field"><label class="f">Faoliyat turi</label><input name="business_type" value="${esc(w.business_type || '')}"></div>
        <div class="field"><label class="f">Instagram nomi</label><input name="instagram_username" value="${esc(w.instagram_username || '')}"></div>
        <div class="field"><label class="f">Maqsad</label><input name="goal" value="${esc(w.goal || '')}"></div>
        <div class="field"><label class="f">Auditoriya</label><input name="audience" value="${esc(w.audience || '')}"></div></div>
        <div class="field"><label class="f">Biznes haqida ma’lumot (AI shundan javob beradi)</label><textarea name="business_info" placeholder="Narxlar, yetkazib berish, ish vaqti…">${esc(w.business_info || '')}</textarea></div>
        <button class="btn primary">Saqlash</button></form></div>
    <div class="card"><h3>Meta va API holati</h3>
      <div class="kv"><span>Meta sozlamalari</span><strong>${meta.configured ? 'ulangan' : 'yo‘q'}</strong></div>
      <div class="kv"><span>Demo rejimi</span><strong>${meta.demo_mode ? 'yoqilgan' : 'o‘chirilgan'}</strong></div>
      <div class="kv"><span>API versiyasi</span><strong>${esc(meta.api_version || '—')}</strong></div>
      <div class="kv"><span>Webhook</span><strong class="mono small" style="max-width:60%;word-break:break-all">${esc(meta.webhook_url || '—')}</strong></div>
      <div class="mt"><h4 class="mini-h">Imkoniyatlar</h4>${(meta.capabilities || []).map(c => `<div class="list-item row between"><div><strong class="small">${esc(c.name)}</strong>${c.note ? `<div class="small muted">${esc(c.note)}</div>` : ''}</div>${badge(String(c.status || '').replace(/_/g, ' '), capK[c.status])}</div>`).join('') || '<div class="small muted">Ma’lumot yo‘q</div>'}</div>
      ${meta.missing && meta.missing.length ? warn('Yetishmayotgan sozlamalar: ' + meta.missing.join(', ')) : ''}
      <a class="btn sm mt" href="#/accounts">Hisoblarni boshqarish</a></div>
    <div class="card"><h3>Ma’lumot va xavfsizlik</h3>
      <p class="small muted" style="margin:6px 0 10px">Hisobni o‘chirish barcha ish maydoni ma’lumotlarini butunlay olib tashlaydi.</p>
      <button class="btn danger" data-act="deleteAccount">Hisobni o‘chirish</button>
      <div class="small muted mt">Muvofiqlik: <a href="#/legal/privacy">Maxfiylik</a> · <a href="#/legal/terms">Shartlar</a> · <a href="#/legal/data-deletion">Ma’lumotni o‘chirish</a></div></div>
    <div class="card"><h3>Interfeys tili</h3><p class="small muted" style="margin-top:6px">Platforma to‘liq o‘zbek tilida ishlaydi.</p><div class="row mt"><span class="kw">O‘zbekcha</span></div></div>
  </div>`;
} };
SF.form.setProfile = async (f, fd) => {
  try {
    const r = await SF.api('/api/profile', { method: 'PUT', body: { name: fd.get('name'), business_name: fd.get('business_name'), business_type: fd.get('business_type'), instagram_username: fd.get('instagram_username'), goal: fd.get('goal'), audience: fd.get('audience'), business_info: fd.get('business_info') } });
    if (r.me) SF.state.me = r.me;
    SF.toast('Saqlandi'); SF.render();
  } catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.deleteAccount = () => SF.confirm('Hisob va barcha ma’lumotlar butunlay o‘chiriladi. Davom etasizmi?', async () => {
  try { await SF.api('/api/account/delete', { method: 'POST', body: {} }); SF.state.me = null; SF.toast('Hisob o‘chirildi'); SF.go('#/'); }
  catch (e) { SF.toast(e.message, 'err'); }
}, 'Butunlay o‘chirish');

/* =================== YORDAM =================== */
ROUTES.support = { title: 'Yordam markazi', fn: async (pg) => {
  let faq = { faq: [] }, t = { tickets: [] };
  try { faq = await SF.api('/api/support/faq'); } catch (e) {}
  try { t = await SF.api('/api/support/tickets'); } catch (e) {}
  pg.innerHTML = `<div class="grid c2">
    <div class="card"><h3>Yangi murojaat</h3><form data-form="ticketNew" class="mt">
      <div class="field"><label class="f">Mavzu</label><input name="subject" required maxlength="120" placeholder="Muammo qisqacha"></div>
      <div class="field"><label class="f">Kategoriya</label><select name="category"><option value="question">Savol</option><option value="bug">Xatolik</option><option value="billing">To‘lov</option><option value="instagram">Instagram ulanishi</option></select></div>
      <div class="field"><label class="f">Tavsif</label><textarea name="message" required placeholder="Muammoni batafsil yozing"></textarea></div>
      <button class="btn primary">Yuborish</button></form></div>
    <div class="card"><h3>Murojaatlarim</h3>${(t.tickets || []).length ? (t.tickets || []).map(x => `<div class="list-item row between"><div><strong class="small">${esc(x.subject)}</strong><div class="small muted">${esc(SF.date(x.created_at))}</div></div>${x.status === 'answered' ? badge('javob berilgan', 'good') : badge('ochiq', 'warn')}</div>`).join('') : empty('Murojaat yo‘q', '')}</div>
  </div>
  <div class="card mt"><h3>Ko‘p so‘raladigan savollar</h3>${(faq.faq || []).length ? (faq.faq || []).map(f => `<details class="faq-item mt"><summary>${esc(f.q)}</summary><div class="faq-a">${esc(f.a)}</div></details>`).join('') : empty('Savol yo‘q', '')}</div>`;
} };
SF.form.ticketNew = async (f, fd) => {
  try { await SF.api('/api/support/tickets', { method: 'POST', body: { subject: fd.get('subject'), category: fd.get('category'), message: fd.get('message') } }); SF.toast('Murojaat yuborildi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== BILDIRISHNOMALAR =================== */
ROUTES.notifications = { title: 'Bildirishnomalar', fn: async (pg) => {
  const d = await SF.api('/api/notifications');
  const list = d.notifications || [];
  pg.innerHTML = `<div class="row between mb"><div class="small muted">O‘qilmagan: ${num(d.unread)}</div><button class="btn sm" data-act="notifReadAll">Barchasini o‘qilgan qilish</button></div>
  <div class="card">${list.length ? list.map(n => `<div class="list-item row between ${n.read ? '' : 'unread-row'}"><div class="row" style="gap:10px;min-width:0"><span class="auto-ic">${ic(n.type === 'error' ? 'x' : n.type === 'billing' ? 'card' : n.type === 'lead' ? 'users' : 'bell', 15)}</span>
    <div><div style="font-weight:700">${esc(n.title)}</div><div class="small muted">${esc(n.body || '')}</div><div class="small muted">${esc(SF.ago(n.created_at))}</div></div></div>
    ${n.read ? '' : `<button class="btn sm" data-act="notifRead" data-id="${n.id}">O‘qildi</button>`}</div>`).join('') : empty('Bildirishnoma yo‘q', 'Yangi voqealar shu yerda ko‘rinadi.')}</div>`;
} };
SF.act.notifRead = async (d) => { try { await SF.api('/api/notifications/' + d.id + '/read', { method: 'POST' }); SF.render(); } catch (e) { SF.toast(e.message, 'err'); } };
SF.act.notifReadAll = async () => { try { await SF.api('/api/notifications/read-all', { method: 'POST' }); SF.render(); } catch (e) { SF.toast(e.message, 'err'); } };

/* =================== SHABLONLAR =================== */
SF.state.tmplCat = 'all';
ROUTES.templates = { title: 'Shablonlar', fn: async (pg) => {
  const d = await SF.api('/api/templates');
  const all = d.templates || [];
  const cats = ['all'].concat(Array.from(new Set(all.map(t => t.category))));
  const items = SF.state.tmplCat === 'all' ? all : all.filter(t => t.category === SF.state.tmplCat);
  const catLabel = { funnel: 'Voronka', assistant: 'Yordamchi', crm: 'CRM' };
  pg.innerHTML = `<div class="tabs">${cats.map(c => `<button class="tab ${SF.state.tmplCat === c ? 'active' : ''}" data-act="tmplCat" data-cat="${esc(c)}">${c === 'all' ? 'Barchasi' : esc(catLabel[c] || c)}</button>`).join('')}</div>
  <div class="grid c3">${items.map(t => `<div class="card hover"><div class="row between"><strong>${esc(t.title)}</strong>${t.featured ? badge('tanlangan', 'info') : ''}</div>
    <div class="small muted" style="margin:6px 0">${esc(t.description)}</div>
    <div class="row" style="gap:6px">${(t.permissions || []).map(p => `<span class="kw">${esc(String(p).replace('instagram_business_', ''))}</span>`).join('')}</div>
    <div class="row mt"><button class="btn primary sm" data-act="tmplImport" data-key="${esc(t.key)}">Import</button><button class="btn sm" data-act="tmplPreview" data-key="${esc(t.key)}">Ko‘rish</button></div></div>`).join('')}</div>`;
} };
SF.act.tmplCat = (d) => { SF.state.tmplCat = d.cat; SF.render(); };
SF.act.tmplImport = async (d) => {
  try { const r = await SF.api('/api/templates/' + d.key + '/import', { method: 'POST' }); SF.toast(r.message || 'Import qilindi'); SF.go('#/automations/' + (r.id || '')); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.tmplPreview = async (d) => {
  try {
    const r = await SF.api('/api/templates/' + d.key);
    const t = r.template || {}; const c = t.config || {};
    SF.modal(t.title || 'Shablon', `<p class="muted small mb">${esc(t.description || '')}</p>
      <div class="kv"><span>Hodisa</span><strong>${esc(c.trigger || '—')}</strong></div>
      <div class="kv"><span>Kalit so‘zlar</span><strong>${esc((c.keywords || []).join(', ') || '—')}</strong></div>
      <div class="kv"><span>Ommaviy javob</span><strong class="pre" style="max-width:60%;text-align:right">${esc(c.public_reply || '—')}</strong></div>
      <div class="kv"><span>Direct javob</span><strong class="pre" style="max-width:60%;text-align:right">${esc(c.private_reply || '—')}</strong></div>
      <p class="small muted mt">Shablon tokenlarni yoki mijoz ma’lumotlarini ko‘chirmaydi.</p>
      <div class="row mt"><button class="btn primary" data-act="tmplImport" data-key="${esc(t.key || '')}">Import</button><button class="btn ghost" data-act="closeModal">Yopish</button></div>`);
  } catch (e) { SF.toast(e.message, 'err'); }
};

/* =================== ADMIN =================== */
SF.state.adminTab = 'overview';
ROUTES.admin = { title: 'Tizim paneli', fn: async (pg) => {
  const tab = SF.state.adminTab;
  pg.innerHTML = SF.tabs([['overview', 'Umumiy'], ['users', 'Foydalanuvchilar'], ['plans', 'Tariflar'], ['tickets', 'Murojaatlar'], ['logs', 'Jurnal']], tab, 'admTab') + '<div id="adm-box">' + SF.skeleton(2) + '</div>';
  const box = document.getElementById('adm-box');
  try {
    if (tab === 'overview') {
      const d = await SF.api('/api/admin/overview');
      box.innerHTML = `<div class="grid c4">${stat('Foydalanuvchilar', num(d.total_users), 'Faol: ' + num(d.active_users), 'users')}${stat('Yangi ro‘yxatdan o‘tish', num(d.new_registrations), '7 kun', 'plus')}${stat('Faol tariflar', num(d.active_subscriptions), 'Obuna', 'card')}${stat('Daromad (oy)', money(d.revenue_uzs), 'MRR: ' + money(d.mrr_uzs), 'chart')}</div>
      <div class="grid c3 mt">${stat('Ulangan hisoblar', num(d.connected_accounts), '', 'camera')}${stat('Faol qoidalar', num(d.active_automations), 'Xatolar: ' + num(d.automation_errors), 'bolt')}${stat('AI so‘rovlar', num(d.ai_requests), 'Taxminiy xarajat: $' + num(d.ai_cost_est), 'brain')}</div>
      <div class="card mt"><h3>Oxirgi xatoliklar</h3>${(d.errors_recent || []).length ? d.errors_recent.map(e => `<div class="list-item"><strong class="small">${esc(e.action)}</strong> · ${esc(e.detail || '')}<div class="small muted">${esc(SF.date(e.created_at))}</div></div>`).join('') : empty('Xatolik yo‘q', '')}</div>`;
    } else if (tab === 'users') {
      const d = await SF.api('/api/admin/users');
      box.innerHTML = `<div class="card"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Ism</th><th>Email</th><th>Tarif</th><th>Holat</th><th>Oxirgi kirish</th><th></th></tr></thead><tbody>
        ${(d.users || []).map(u => `<tr><td><strong>${esc(u.name)}</strong></td><td class="small">${esc(u.email)}</td><td>${esc(u.plan_code)}</td><td>${u.is_active ? badge('faol', 'good') : badge('bloklangan', 'bad')}</td><td class="small muted">${esc(SF.date(u.last_login))}</td>
        <td><button class="btn sm" data-act="admUser" data-id="${u.id}" data-active="${u.is_active ? '1' : '0'}">${u.is_active ? 'Bloklash' : 'Faollashtirish'}</button></td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (tab === 'plans') {
      const d = await SF.api('/api/admin/plans');
      box.innerHTML = `<div class="grid c2">${(d.plans || []).map(p => `<div class="card"><div class="row between"><strong>${esc(p.name)}</strong>${p.active ? badge('faol', 'good') : badge('o‘chiq')}</div><div class="price">${money(p.price_uzs)}</div><div class="small muted">${esc(p.description || '')}</div><div class="plan-limits">
        <div class="kv"><span>Akkauntlar</span><strong>${SF.num(p.accounts)}</strong></div>
        <div class="kv"><span>Kunlik javoblar</span><strong>${SF.num(p.daily_replies)}</strong></div>
        <div class="kv"><span>AI Q&A</span><strong>${p.ai_qa === -1 ? 'cheklanmagan' : SF.num(p.ai_qa)}</strong></div>
        <div class="kv"><span>Maxsus AI Action</span><strong>${p.ai_actions === -1 ? 'cheklanmagan' : SF.num(p.ai_actions)}</strong></div>
        ${p.trial_days ? `<div class="kv"><span>Sinov muddati</span><strong>${SF.num(p.trial_days)} kun</strong></div>` : ''}
      </div><button class="btn sm mt" data-act="admPlan" data-code="${esc(p.code)}">Tahrirlash</button></div>`).join('')}</div>`;
    } else if (tab === 'tickets') {
      const d = await SF.api('/api/admin/tickets');
      box.innerHTML = `<div class="card">${(d.tickets || []).length ? (d.tickets || []).map(t => `<div class="list-item row between"><div><strong class="small">${esc(t.subject)}</strong><div class="small muted">${esc(t.email || '')} · ${esc(SF.date(t.created_at))}</div></div>${t.status === 'answered' ? badge('javob', 'good') : badge('ochiq', 'warn')}</div>`).join('') : empty('Murojaat yo‘q', '')}</div>`;
    } else {
      const d = await SF.api('/api/admin/logs');
      box.innerHTML = `<div class="card">${(d.items || []).length ? (d.items || []).map(l => `<div class="list-item row between"><span class="small">${esc(l.email || '')} — ${esc(l.action)}</span><span class="small muted">${esc(SF.date(l.created_at))}</span></div>`).join('') : empty('Jurnal bo‘sh', '')}</div>`;
    }
  } catch (e) { box.innerHTML = SF.errBox(e.message); }
} };
SF.act.admTab = (d) => { SF.state.adminTab = d.tab; SF.render(); };
SF.act.admUser = async (d) => {
  try { await SF.api('/api/admin/users/' + d.id, { method: 'PUT', body: { is_active: d.active !== '1' } }); SF.toast('Yangilandi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
SF.act.admPlan = async (d) => {
  try {
    const r = await SF.api('/api/admin/plans'); const p = (r.plans || []).find(x => x.code === d.code) || {};
    SF.modal('Tarifni tahrirlash', `<form data-form="admPlan" data-code="${esc(d.code)}">
      <div class="field"><label class="f">Nom</label><input name="name" value="${esc(p.name || '')}"></div>
      <div class="grid c2"><div class="field"><label class="f">Narx (so‘m)</label><input name="price_uzs" type="number" value="${p.price_uzs || 0}"></div>
      <div class="field"><label class="f">Narx (dollar)</label><input name="price_usd" type="number" value="${p.price_usd || 0}"></div></div>
      <div class="field"><label class="f">Tavsif</label><input name="description" value="${esc(p.description || '')}"></div>
      <div class="grid c2"><div class="field"><label class="f">Instagram akkauntlar</label><input name="accounts" type="number" value="${p.accounts || 0}"></div>
      <div class="field"><label class="f">Kunlik avtomatik javoblar</label><input name="daily_replies" type="number" value="${p.daily_replies || 0}"></div></div>
      <div class="grid c2"><div class="field"><label class="f">AI Q&A limiti (-1 = cheklanmagan)</label><input name="ai_qa" type="number" value="${p.ai_qa !== undefined ? p.ai_qa : 0}"></div>
      <div class="field"><label class="f">Maxsus AI Action (-1 = cheklanmagan)</label><input name="ai_actions" type="number" value="${p.ai_actions !== undefined ? p.ai_actions : 0}"></div></div>
      <div class="grid c2"><div class="field"><label class="f">Sinov muddati (kun)</label><input name="trial_days" type="number" value="${p.trial_days || 0}"></div>
      <div class="field"><label class="f">Holat</label><select name="active"><option value="1" ${p.active !== false ? 'selected' : ''}>Faol</option><option value="0" ${p.active === false ? 'selected' : ''}>Noaktiv</option></select></div></div>
      <div class="field"><label class="f">Imkoniyatlar (har qatorda biri)</label><textarea name="features">${esc((p.features || []).join('\n'))}</textarea></div>
      <button class="btn primary">Saqlash</button></form>`);
  } catch (e) { SF.toast(e.message, 'err'); }
};
SF.form.admPlan = async (f, fd) => {
  try { await SF.api('/api/admin/plans/' + f.dataset.code, { method: 'PUT', body: { name: fd.get('name'), price_uzs: Number(fd.get('price_uzs') || 0), price_usd: Number(fd.get('price_usd') || 0), description: fd.get('description'), accounts: Number(fd.get('accounts') || 0), daily_replies: Number(fd.get('daily_replies') || 0), ai_qa: Number(fd.get('ai_qa') || 0), ai_actions: Number(fd.get('ai_actions') || 0), trial_days: Number(fd.get('trial_days') || 0), active: fd.get('active') === '1', features: String(fd.get('features') || '').split('\n').map(x => x.trim()).filter(Boolean) } }); SF.closeModal(); SF.toast('Saqlandi'); SF.render(); }
  catch (e) { SF.toast(e.message, 'err'); }
};
})();
