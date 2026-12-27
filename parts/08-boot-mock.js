/* SocialFlow AI v3 — huquqiy sahifalar, namoyish ma’lumotlari (offline), ishga tushirish */
(function () {
'use strict';
const SF = window.SF;
const ROUTES = SF._routes || (SF._routes = {});
const { esc } = SF;
const NOW = Date.now();
const iso = (days, hours) => new Date(NOW - ((days || 0) * 86400000) + ((hours || 0) * 3600000)).toISOString();
const fut = (days) => new Date(NOW + (days || 0) * 86400000).toISOString();

/* ---------- huquqiy sahifalar ---------- */
function legalView(title, body) {
  return `<div class="land"><div class="nav">${SF.logo()}<div class="row"><a class="btn ghost" href="#/login">Kirish</a><a class="btn primary" href="#/register">Bepul boshlash</a></div></div>
  <section class="sect" style="max-width:800px;margin:0 auto"><h2>${esc(title)}</h2><div class="card mt" style="line-height:1.75">${body}</div><div class="mt"><a class="btn" href="#/">Bosh sahifaga qaytish</a></div></section></div>`;
}
ROUTES.legal = { title: 'Huquqiy ma’lumot', fn: async (pg, parts) => {
  const sub = (parts && parts[0]) || 'privacy';
  let title = 'Maxfiylik siyosati', body = '';
  if (sub === 'terms') {
    title = 'Foydalanish shartlari';
    body = `<p>SocialFlow AI’dan foydalanish bilan siz Instagram API’dan Meta qoidalariga rioya qilgan holda foydalanishga rozilik bildirasiz: spam yo‘q, soxta faollik yo‘q, platforma qoidalaridan tashqari ommaviy xabar yuborish yo‘q.</p><p class="mt">Obunalar, limitlar va funksiyalarga kirish tarif bo‘yicha boshqariladi. Demo rejim haqiqiy API chaqiruvlarisiz sinov uchun beriladi.</p>`;
  } else if (sub === 'data-deletion') {
    title = 'Ma’lumotlarni o‘chirish';
    body = `<p>Hisobni va ish maydonidagi barcha ma’lumotlarni istalgan vaqtda <a href="#/settings">Sozlamalar → Ma’lumot va xavfsizlik</a> bo‘limidan o‘chirishingiz mumkin. Bu foydalanuvchi, ish maydoni, tokenlar va barcha yozuvlarni butunlay olib tashlaydi.</p><p class="mt">Meta/Instagram ma’lumotlarini o‘chirish so‘rovi uchun qo‘llab-quvvatlash xizmatiga hisob ma’lumotlaringiz bilan murojaat qiling.</p>`;
  } else {
    body = `<p>SocialFlow AI xizmat ko‘rsatish uchun hisob va ish maydoni ma’lumotlarini saqlaydi. Instagram tokenlari shifrlangan holda saqlanadi va brauzerda ko‘rinmaydi.</p><p class="mt">Shaxsiy ma’lumotlarni sotmaymiz. AI funksiyalari faqat siz tasdiqlagan biznes ma’lumotlaridan foydalanadi; AI bilmagan savollar operatorga yo‘naltiriladi. Ma’lumotni istalgan vaqtda o‘chirishni so‘rashingiz mumkin.</p>`;
  }
  pg.innerHTML = legalView(title, body);
} };

/* ---------- namoyish ma’lumotlari ---------- */
const svg = (label, c1, c2, w, h) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="#141B13"/><rect width="${w}" height="${h}" fill="url(%23g)" opacity="0.5"/><text x="50%" y="53%" text-anchor="middle" fill="#F5F7F1" font-family="Arial,Helvetica,sans-serif" font-size="${Math.round(w / 13)}" font-weight="700">${label}</text></svg>`);

const MEDIA = [
  { id: 'm1', media_type: 'REELS', caption: 'Yangi kuzgi kolleksiya — qo‘lda tikilgan sumkalar', thumbnail_url: svg('Kolleksiya', '#8CF45B', '#43B82F', 400, 400), media_url: '', timestamp: iso(2), like_count: 1840, comments_count: 214, view_count: 24800, reach: 21300, engagement_rate: 6.4, permalink: 'https://instagram.com/p/demo1' },
  { id: 'm2', media_type: 'REELS', caption: 'Katalog qanday ishlaydi — 30 soniyada', thumbnail_url: svg('Katalog', '#38D8F2', '#43B82F', 400, 400), media_url: '', timestamp: iso(5), like_count: 960, comments_count: 148, view_count: 12400, reach: 10800, engagement_rate: 5.1, permalink: 'https://instagram.com/p/demo2' },
  { id: 'm3', media_type: 'REELS', caption: 'Mijozlar fikri: Dilnoza Store haqida', thumbnail_url: svg('Fikrlar', '#A56BFF', '#38D8F2', 400, 400), media_url: '', timestamp: iso(9), like_count: 2210, comments_count: 302, view_count: 31500, reach: 27900, engagement_rate: 7.2, permalink: 'https://instagram.com/p/demo3' },
  { id: 'm4', media_type: 'REELS', caption: 'Yetkazib berish qanday ishlaydi', thumbnail_url: svg('Yetkazish', '#43B82F', '#8CF45B', 400, 400), media_url: '', timestamp: iso(13), like_count: 640, comments_count: 87, view_count: 8900, reach: 7600, engagement_rate: 4.2, permalink: 'https://instagram.com/p/demo4' },
  { id: 'm5', media_type: 'VIDEO', caption: 'Orqada qolgan suratga olish jarayoni', thumbnail_url: svg('Jarayon', '#38D8F2', '#A56BFF', 400, 400), media_url: '', timestamp: iso(18), like_count: 410, comments_count: 41, view_count: 5200, reach: 4400, engagement_rate: 3.1, permalink: 'https://instagram.com/p/demo5' },
  { id: 'm6', media_type: 'IMAGE', caption: 'Kuzgi chegirma — 20%', thumbnail_url: svg('Chegirma', '#8CF45B', '#38D8F2', 400, 400), timestamp: iso(7), like_count: 780, comments_count: 96, engagement_rate: 4.8 },
  { id: 'm7', media_type: 'IMAGE', caption: 'Yangi rangdagi sumkalar', thumbnail_url: svg('Ranglar', '#A56BFF', '#8CF45B', 400, 400), timestamp: iso(11), like_count: 520, comments_count: 58, engagement_rate: 3.9 },
  { id: 'm8', media_type: 'IMAGE', caption: 'Jamoa bilan tanishing', thumbnail_url: svg('Jamoa', '#43B82F', '#38D8F2', 400, 400), timestamp: iso(21), like_count: 340, comments_count: 22, engagement_rate: 2.8 }
];

const MOCK = {
  user: { id: 1, name: 'Dilnoza Karimova', email: 'admin@socialflow.ai', lang: 'uz', email_verified: true, is_admin: true },
  workspace: { id: 1, name: 'Dilnoza Store', onboarded: true, business_name: 'Dilnoza Store', business_type: 'ecommerce', instagram_username: 'dilnoza_store', goal: 'leads', audience: 'Toshkent, 20–35 yosh', business_info: 'Narxlar 149 000 so‘mdan. Yetkazib berish Toshkent bo‘ylab 1 kunda, 15 000 so‘m.', desired_automations: ['comment_automation', 'smart_dm'] },
  workspaces: [{ id: 1, name: 'Dilnoza Store' }],
  role: 'owner',
  config: { meta_configured: true, gemini_configured: true, demo_mode: true, api_version: 'v21.0', webhook_url: 'https://socialflow.ai/webhook/instagram' },
  accounts: [
    { id: 1, username: 'dilnoza_store', name: 'Dilnoza Store', profile_picture_url: svg('DS', '#8CF45B', '#43B82F', 160, 160), is_demo: false, status: 'connected', followers_count: 12480, media_count: 148, reels_count: 6, account_type: 'BUSINESS', token_status: 'valid', last_sync: iso(0, -1), token_expires_at: fut(50), permissions: ['instagram_business_basic', 'instagram_business_manage_comments', 'instagram_business_manage_messages', 'instagram_business_content_publish'] },
    { id: 2, username: 'namoyish_brend', name: 'Namoyish brend', profile_picture_url: svg('NB', '#38D8F2', '#A56BFF', 160, 160), is_demo: true, status: 'connected', followers_count: 1200, media_count: 24, reels_count: 2, account_type: 'CREATOR', token_status: 'valid', last_sync: iso(1), permissions: ['instagram_business_basic'] }
  ],
  media: MEDIA,
  automations: [
    { id: 1, name: 'NARX — katalog yuborish', description: 'Kolleksiya videosi uchun asosiy voronka', status: 'active', account_id: 1, media_id: 'm1', media: { id: 'm1', caption: MEDIA[0].caption, thumbnail_url: MEDIA[0].thumbnail_url, media_type: 'REELS' }, runs: 328, current_version: 3, created_at: iso(24), trigger: 'comment_keyword',
      config: { trigger: 'comment_keyword', media_id: 'm1', keywords: ['NARX', 'KATALOG', 'LINK', 'KERAK'], negative: ['spam'], match: 'partial', case_sensitive: false, approval_required: false, create_lead: true, public_reply: 'Assalomu alaykum! Sizga kerakli ma’lumotni Direct orqali yubordik.', private_reply: 'Salom! Siz so‘ragan katalog quyidagi havolada.', link_url: 'https://example.com/katalog', button_label: 'Katalogni ochish' } },
    { id: 2, name: 'INFO — mijozlar fikri', description: 'Fikr videosi ostidagi izohlar', status: 'active', account_id: 1, media_id: 'm3', media: { id: 'm3', caption: MEDIA[2].caption, thumbnail_url: MEDIA[2].thumbnail_url, media_type: 'REELS' }, runs: 214, current_version: 2, created_at: iso(16), trigger: 'comment_keyword',
      config: { trigger: 'comment_keyword', media_id: 'm3', keywords: ['INFO', 'NARX'], match: 'partial', case_sensitive: false, create_lead: true, public_reply: 'Rahmat! Batafsil ma’lumotni Direct’ga yubordik.', private_reply: 'Salom! Bizning xizmatlar haqida ma’lumot: https://example.com/info', link_url: 'https://example.com/info', button_label: '' } },
    { id: 3, name: 'Aqlli Direct yordamchi', description: 'Biznes ma’lumotlari asosida javob beradi', status: 'active', account_id: 1, runs: 964, current_version: 1, created_at: iso(40), trigger: 'dm_ai',
      config: { trigger: 'dm_ai', keywords: [], tone: 'samimiy', create_lead: true, public_reply: '', private_reply: '' } },
    { id: 4, name: 'Story chegirma javobi', description: 'Story’ga javob berganlarga promokod', status: 'paused', account_id: 1, runs: 42, current_version: 1, created_at: iso(6), trigger: 'story_reply',
      config: { trigger: 'story_reply', keywords: [], public_reply: '', private_reply: 'Rahmat! Sizga chegirma kodi: FLOW10', link_url: 'https://example.com/chegirma' } }
  ],
  conversations: [
    { id: 1, customer_username: 'mijoz_aziza', last_text: 'Narx qancha?', unread: 2, handover: false, status: 'open', tags: ['lid'], created_at: iso(0, -2) },
    { id: 2, customer_username: 'sardor_uz', last_text: 'Katalogni yuboring', unread: 0, handover: true, status: 'open', tags: ['qiziqqan'], created_at: iso(1) },
    { id: 3, customer_username: 'dilfuza_shop', last_text: 'Yetkazib berish bormi?', unread: 1, handover: false, status: 'open', tags: [], created_at: iso(2) }
  ],
  analyses: [
    { id: 1, media_id: 'm1', media_caption: MEDIA[0].caption, source: 'instagram', score: 8.4, created_at: iso(1),
      result: { title: MEDIA[0].caption, score: 8.4, topic: 'Yangi kolleksiya taqdimoti', audience: 'Toshkent, 20–35 yosh onlayn xaridorlar', summary: 'Video mahsulotni qisqa va tushunarli tarzda ko‘rsatadi. Birinchi 2 soniyada mahsulot ko‘rinadi — bu yaxshi. CTA kuchsiz: videoda aniq harakat taklifi yo‘q.', hook_score: 8, cta_score: 6, media_id: 'm1',
        strengths: ['Birinchi soniyalarda mahsulot aniq ko‘rinadi', 'Yorug‘lik va ranglar brend uslubiga mos', 'Video uzunligi 18 soniya — ideal', 'Matn ekranda o‘qiladi'],
        weaknesses: ['Oxirida aniq CTA yo‘q', 'Izohda kalit so‘z taklif qilinmagan', 'Audio biroz past'],
        recommendations: ['Video oxiriga “Katalog uchun NARX deb yozing” qo‘shing', 'Birinchi kadrda narx oralig‘ini ko‘rsating', 'Audio balandligini 20% oshiring', 'Tavsifda 3–5 aniq hashtag qoldiring'],
        improved_caption: 'Yangi kuzgi kolleksiya tayyor! Qo‘lda tikilgan sumkalar, 149 000 so‘mdan. Katalog uchun izohda NARX deb yozing — Direct’ga yuboramiz.',
        hashtags: ['handmadeuzbekistan', 'sumka', 'toshkent', 'kuzgikolleksiya', 'sovga'] } }
  ],
  leads: [
    { id: 1, username: 'mijoz_aziza', status: 'qualified', score: 82, score_label: 'yuqori', tags: ['lid', 'issiq'], products: 'Sumka', assigned_to: null, last_at: iso(0, -1) },
    { id: 2, username: 'sardor_uz', status: 'new', score: 45, score_label: 'o‘rta', tags: ['qiziqqan'], products: '', assigned_to: null, last_at: iso(1) },
    { id: 3, username: 'dilfuza_shop', status: 'converted', score: 91, score_label: 'yuqori', tags: ['mijoz'], products: '2 ta sumka', assigned_to: null, last_at: iso(3) }
  ],
  keywords: [
    { id: 1, word: 'NARX', flow_name: 'NARX — katalog yuborish', match_type: 'partial', is_negative: false, active: true, hits: 328, group_name: 'kampaniya' },
    { id: 2, word: 'KATALOG', flow_name: 'NARX — katalog yuborish', match_type: 'partial', is_negative: false, active: true, hits: 190, group_name: 'kampaniya' },
    { id: 3, word: 'LINK', flow_name: 'NARX — katalog yuborish', match_type: 'partial', is_negative: false, active: true, hits: 96, group_name: '' },
    { id: 4, word: 'spam', flow_name: '', match_type: 'partial', is_negative: true, active: true, hits: 12, group_name: '' }
  ],
  posts: [
    { id: 1, caption: 'Yangi kolleksiya! #handmade', status: 'scheduled', media_url: svg('Post', '#8CF45B', '#43B82F', 400, 400), media_type: 'IMAGE', account_username: 'dilnoza_store', scheduled_at: fut(1), published_at: null },
    { id: 2, caption: 'Orqada qolgan suratga olish jarayoni', status: 'draft', media_url: '', media_type: 'IMAGE', account_username: null, scheduled_at: null, published_at: null }
  ]
};

const MOCK_PLANS = [
  { code: 'free', name: 'FREE', price_uzs: 0, price_usd: 0, description: '14 kunlik bepul sinov', active: true, trial_days: 14, accounts: 1, daily_replies: 50, ai_qa: 50, ai_actions: 0, features: ['14 kunlik bepul sinov', '1 ta Instagram akkaunt', 'Basic Comment-to-DM', 'AI Video Analysis — cheklangan', 'AI Marketing Advice — cheklangan', 'Basic Statistics', 'Bir marta foydalaniladigan trial'] },
  { code: 'standard', name: 'STANDARD', price_uzs: 79000, price_usd: 7, description: 'Kichik biznes uchun', active: true, trial_days: 0, accounts: 1, daily_replies: 250, ai_qa: 200, ai_actions: 0, features: ['1 ta Instagram akkaunt', 'Kuniga 250 ta avtomatik javob', 'Smart DM', 'Comment-to-DM', 'AI Comment Analysis', 'Basic CRM', 'Basic Statistics'] },
  { code: 'pro', name: 'PRO', price_uzs: 149000, price_usd: 13, description: 'Eng ommabop', active: true, trial_days: 0, accounts: 2, daily_replies: 750, ai_qa: 1000, ai_actions: 0, features: ['2 ta Instagram akkaunt', 'Kuniga 750 ta avtomatik javob', 'Standard tarifining barcha imkoniyatlari', 'Advanced CRM', 'Lead Scoring', 'AI Marketing Advisor', 'Advanced Analytics', 'Team Collaboration', 'Video Analysis imkoniyatlari'] },
  { code: 'max', name: 'MAX', price_uzs: 249000, price_usd: 22, description: 'To‘liq platforma', active: true, trial_days: 0, accounts: 5, daily_replies: 2000, ai_qa: -1, ai_actions: 50, features: ['5 ta Instagram akkaunt', 'Oddiy AI Chat — cheklanmagan', 'Kuniga 50 ta maxsus AI Action', 'Barcha platforma imkoniyatlari', 'Full CRM', 'Advanced Analytics', 'AI Image Generation', 'Team Management', 'Priority Support'] }
];
let MOCK_CURRENT_PLAN = 'pro';
function meObj() { return { me: { user: MOCK.user, workspace: MOCK.workspace, workspaces: MOCK.workspaces, role: MOCK.role } }; }
SF.mock = async (path, opts) => {
  const p = path.split('?')[0];
  const method = (opts && opts.method) || 'GET';
  SF.state.demo = true;
  SF.state.demo = true;
  await new Promise(r => setTimeout(r, 90));
  const idOf = (i) => parseInt(p.split('/')[i], 10);

  if (p === '/api/public/config') return MOCK.config;
  if (p === '/api/auth/me') return meObj();
  if (p === '/api/auth/login' || p === '/api/auth/register') { SF.state.me = meObj().me; return meObj(); }
  if (p === '/api/auth/logout') { SF.state.me = null; return { ok: true }; }
  if (p === '/api/auth/forgot') return { message: 'Agar bu pochta ro‘yxatdan o‘tgan bo‘lsa, tiklash havolasi yuborildi.', reset_url: '/#/reset/demo-token' };
  if (p === '/api/auth/reset') return { ok: true };
  if (p === '/api/auth/verify') return { ok: true };
  if (p === '/api/onboarding') { SF.state.me = meObj().me; return { me: SF.state.me }; }
  if (p === '/api/profile') {
    if (method === 'PUT' && opts.body) {
      ['name', 'lang'].forEach(k => { if (opts.body[k]) MOCK.user[k] = opts.body[k]; });
      ['business_name', 'business_type', 'instagram_username', 'goal', 'audience', 'business_info'].forEach(k => { if (opts.body[k] !== undefined) MOCK.workspace[k] = opts.body[k]; });
      MOCK.workspaces[0].name = MOCK.workspace.business_name || 'Ish maydoni';
    }
    return { me: meObj().me };
  }
  if (p === '/api/workspaces/switch') return meObj();

  if (p === '/api/dashboard') return {
    meta_configured: true, gemini_configured: true,
    totals: { accounts: 2, followers: 12480, follower_growth: 312, reach: 24800, impressions: 61200, engagement: 4.7, comments: 328, total_replies: 1548, today_replies: 128, active_automations: 3, automation_errors: 1, new_leads: 87, conversion_rate: 3.2, ai_usage: 1842, direct_messages: 1284, messages_sent: 964 },
    plan: { name: 'Pro' },
    limits: { accounts: 5, automations: 60, ai: 2000 },
    ai_advice: { content: 'Eng yaxshi natija “NARX — katalog yuborish” qoidasida: 328 javob, 96 lid. Kolleksiya videosi uchun ikkinchi qoida qo‘shing — “KERAK” so‘zi bo‘yicha. Dam oqshomlari (juma–yakshanba) faollik eng yuqori.', created_at: iso(0, -3) },
    series: Array.from({ length: 14 }).map((_, i) => ({ day: new Date(NOW - (13 - i) * 86400000).toISOString().slice(0, 10), followers: 12000 + i * 38, reach: 1500 + i * 160 })),
    videos: [
      { id: 'm1', caption: MEDIA[0].caption, media_type: 'REELS', thumbnail_url: MEDIA[0].thumbnail_url, timestamp: MEDIA[0].timestamp, replies: 328, leads: 96, comments: 214, ai_score: 8.4 },
      { id: 'm3', caption: MEDIA[2].caption, media_type: 'REELS', thumbnail_url: MEDIA[2].thumbnail_url, timestamp: MEDIA[2].timestamp, replies: 214, leads: 58, comments: 302, ai_score: 8.1 },
      { id: 'm2', caption: MEDIA[1].caption, media_type: 'REELS', thumbnail_url: MEDIA[1].thumbnail_url, timestamp: MEDIA[1].timestamp, replies: 142, leads: 31, comments: 148, ai_score: 7.6 }
    ],
    accounts: MOCK.accounts.map(a => ({ username: a.username, is_demo: a.is_demo, status: a.status })),
    recent_activity: [
      { action: 'Kalit so‘z topildi', detail: 'NARX', name: 'tizim', created_at: iso(0, -1) },
      { action: 'Direct xabar yuborildi', detail: 'katalog havolasi', name: 'tizim', created_at: iso(0, -2) },
      { action: 'Yangi lid', detail: 'mijoz_aziza', name: 'tizim', created_at: iso(0, -4) },
      { action: 'Video tahlili tugadi', detail: 'Kolleksiya — 8.4/10', name: 'AI', created_at: iso(1) }
    ]
  };

  if (p === '/api/meta/status') return { configured: true, demo_mode: true, webhook_url: 'https://socialflow.ai/webhook/instagram', api_version: 'v21.0', missing: [], capabilities: [
    { name: 'Izohlarni boshqarish', status: 'supported', note: '' },
    { name: 'Direct xabarlar', status: 'supported', note: '' },
    { name: 'Kontent joylash', status: 'supported', note: '' },
    { name: 'Obuna holati', status: 'unavailable', note: 'API obuna holatini bermaydi' }
  ] };

  if (p === '/api/accounts') return { accounts: MOCK.accounts, limit: 5 };
  if (p === '/api/accounts/oauth/start') return { url: null };
  if (p === '/api/accounts/demo-connect') { SF.toast('Namoyish hisobi qo‘shildi'); return { message: 'Namoyish hisobi qo‘shildi' }; }
  if (/^\/api\/accounts\/\d+\/media$/.test(p)) return { media: MOCK.media };
  if (p.startsWith('/api/accounts/') && p.endsWith('/sync')) { return { message: 'Sinxronlandi' }; }
  if (p.startsWith('/api/accounts/') && p.endsWith('/reconnect')) return { message: 'Token yangilandi' };
  if (p.startsWith('/api/accounts/') && p.endsWith('/disconnect')) return { ok: true };
  if (p.startsWith('/api/accounts/') && method === 'DELETE') return { ok: true };

  if (p === '/api/video/analyses' && method === 'GET') return { gemini_configured: true, allowed: true, max_mb: 50, analyses: MOCK.analyses };
  if (p === '/api/video/analyze') {
    const mediaId = (opts && opts.body && opts.body.media_id) || 'm1';
    const m = MEDIA.find(x => x.id === mediaId) || MEDIA[0];
    const result = { demo: true, title: m.caption, score: 8.4, media_id: mediaId, topic: 'Mahsulot taqdimoti', audience: 'Toshkent, 20–35 yosh, onlayn xaridorlar',
      summary: 'Video mahsulotni qisqa ko‘rsatadi va brend uslubiga mos. CTA kuchsiz — oxirida aniq harakat taklifi yo‘q.', hook_score: 8, cta_score: 6,
      strengths: ['Birinchi sekundlarda mahsulot ko‘rinadi', 'Yorug‘lik va ranglar izchil', 'Uzunlik 18 soniya'],
      weaknesses: ['Oxirida CTA yo‘q', 'Tavsifda kalit so‘z taklifi yo‘q', 'Audio past'],
      recommendations: ['“Katalog uchun NARX deb yozing” qo‘shing', 'Narx oralig‘ini birinchi kadrda ko‘rsating', 'Audio balandligini oshiring'],
      improved_caption: 'Yangi kolleksiya! Qo‘lda tikilgan sumkalar, 149 000 so‘mdan. Katalog uchun izohda NARX deb yozing.',
      hashtags: ['handmadeuzbekistan', 'sumka', 'toshkent', 'sovga'] };
    MOCK.analyses.unshift({ id: MOCK.analyses.length + 1, media_caption: m.caption, source: 'instagram', score: 8.4, created_at: new Date().toISOString(), result });
    return { message: 'Tahlil tugadi', result };
  }
  if (p.startsWith('/api/video/analyses/') && method === 'DELETE') return { ok: true };

  if (p === '/api/automations' && method === 'GET') return { automations: MOCK.automations, limit: 60 };
  if (p === '/api/automations' && method === 'POST') {
    const b = (opts && opts.body) || {};
    const conf = Object.assign({ trigger: 'comment_keyword', keywords: [] }, b.config || {});
    const nid = Math.max(0, ...MOCK.automations.map(a => a.id)) + 1;
    const item = { id: nid, name: b.name || 'Yangi qoida', description: b.description || '', status: b.status || 'active', account_id: b.account_id || 1, media_id: b.media_id || conf.media_id, media: b.media || null, runs: 0, current_version: 1, created_at: new Date().toISOString(), trigger: conf.trigger, config: conf };
    MOCK.automations.unshift(item);
    return { id: nid, message: 'Yaratildi' };
  }
  if (p === '/api/automations/simulate') {
    const text = String((opts && opts.body && opts.body.text) || '').toLowerCase();
    const hit = MOCK.automations.find(a => ((a.config || {}).keywords || []).some(k => text.includes(String(k).toLowerCase())));
    if (!hit) return { matched: false, steps: [{ step: 'Kalit so‘z topilmadi' }] };
    return { matched: true, steps: [
      { flow: hit.name, line: 'kalit so‘z topildi: ' + ((hit.config.keywords || [])[0] || '') },
      { flow: hit.name, line: 'ommaviy izoh javobi yuborildi' },
      { flow: hit.name, line: 'Direct xabar yuborildi' },
      { flow: hit.name, line: 'CRM’ga lid yaratildi' }
    ] };
  }
  if (p.startsWith('/api/automations/runs')) return { runs: [
    { id: 1, flow_id: 1, trigger_text: 'NARX', status: 'ok', created_at: iso(0, -1), source: 'izoh', log: ['kalit so‘z topildi', 'ommaviy javob yuborildi', 'Direct yuborildi'] },
    { id: 2, flow_id: 2, trigger_text: 'INFO', status: 'ok', created_at: iso(1), source: 'izoh', log: ['kalit so‘z topildi', 'Direct yuborildi'] }
  ] };
  if (/^\/api\/automations\/\d+$/.test(p) && method === 'GET') {
    const a = MOCK.automations.find(x => x.id === idOf(3)) || MOCK.automations[0];
    return { automation: a, accounts: MOCK.accounts.map(x => ({ id: x.id, username: x.username, is_demo: x.is_demo })), versions: [
      { version: (a.current_version || 1), note: 'Kalit so‘zlar yangilandi', changed_by: MOCK.user.name, created_at: iso(1) },
      { version: Math.max(1, (a.current_version || 1) - 1), note: 'Yaratildi', changed_by: MOCK.user.name, created_at: a.created_at || iso(20) }
    ] };
  }
  if (/^\/api\/automations\/\d+\/runs$/.test(p)) return { runs: [
    { id: 1, flow_id: idOf(3), trigger_text: 'NARX', status: 'ok', created_at: iso(0, -1), source: 'izoh', log: ['kalit so‘z topildi', 'ommaviy javob', 'Direct yuborildi'] }
  ] };
  if (p.startsWith('/api/automations/') && p.endsWith('/status')) {
    const a = MOCK.automations.find(x => x.id === idOf(3)); if (a) a.status = (opts.body || {}).status || a.status;
    return { message: 'Holat yangilandi' };
  }
  if (p.startsWith('/api/automations/') && p.endsWith('/duplicate')) {
    const a = MOCK.automations.find(x => x.id === idOf(3));
    const nid = Math.max(0, ...MOCK.automations.map(x => x.id)) + 1;
    if (a) MOCK.automations.unshift(Object.assign({}, a, { id: nid, name: a.name + ' (nusxa)', runs: 0, status: 'paused' }));
    return { id: nid };
  }
  if (p.startsWith('/api/automations/') && p.endsWith('/restore')) return { message: 'Qaytarildi' };
  if (p.startsWith('/api/automations/') && method === 'PUT') {
    const a = MOCK.automations.find(x => x.id === idOf(3));
    if (a) { if (opts.body.name) a.name = opts.body.name; if (opts.body.config) a.config = Object.assign({}, a.config, opts.body.config); a.current_version = (a.current_version || 1) + 1; }
    return { ok: true };
  }
  if (p.startsWith('/api/automations/') && method === 'DELETE') { const i = MOCK.automations.findIndex(x => x.id === idOf(3)); if (i >= 0) MOCK.automations.splice(i, 1); return { ok: true }; }

  if (p === '/api/inbox/conversations') return { conversations: MOCK.conversations, members: [{ user_id: 1, name: MOCK.user.name }] };
  if (p === '/api/inbox/simulate-incoming') return { message: 'Sinov xabari keldi', conversation_id: 1 };
  if (/^\/api\/inbox\/conversations\/\d+$/.test(p)) {
    const c = MOCK.conversations.find(x => x.id === idOf(4)) || MOCK.conversations[0];
    return { conversation: { id: c.id, customer_username: c.customer_username, status: 'open', handover: c.handover, tags: c.tags, notes: '', assigned_to: null, unread: c.unread, created_at: c.created_at },
      messages: [
        { id: 1, direction: 'in', text: c.last_text || 'Assalomu alaykum!', sender: c.customer_username, kind: 'dm', status: 'sent', created_at: c.created_at },
        { id: 2, direction: 'out', text: 'Assalomu alaykum! Narxlarimiz 149 000 so‘mdan boshlanadi.', sender: 'bot', kind: 'dm', ai_generated: true, status: 'sent', created_at: c.created_at }
      ], lead: MOCK.leads.find(l => l.username === c.customer_username) || null };
  }
  if (p.endsWith('/reply')) return { message: 'Javob yuborildi' };
  if (p.endsWith('/ai-suggest')) return { suggestion: 'Assalomu alaykum! Buyurtma bermoqchimisiz? Narxlar 149 000 so‘mdan, yetkazib berish Toshkent bo‘ylab 1 kunda.' };
  if (p.endsWith('/read') || p.endsWith('/handover') || p.endsWith('/assign') || p.endsWith('/tags') || p.endsWith('/notes')) return { ok: true };

  if (p === '/api/crm/leads' && method === 'GET') return { allowed: true, leads: MOCK.leads, members: [{ user_id: 1, name: MOCK.user.name }] };
  if (p === '/api/crm/leads' && method === 'POST') { const u = (opts.body || {}).username || 'mijoz'; if (!MOCK.leads.some(l => l.username === u)) MOCK.leads.push({ id: MOCK.leads.length + 1, username: u, status: 'new', score: 50, score_label: 'o‘rta', tags: ['lid'], products: '', last_at: new Date().toISOString() }); return { ok: true, message: 'CRM’ga qo‘shildi' }; }
  if (p.startsWith('/api/crm/leads/') && p.endsWith('/score')) return { message: 'Ball yangilandi', reason: 'faollik yuqori' };
  if (p.startsWith('/api/crm/leads/') && method === 'PUT') { const l = MOCK.leads.find(x => x.id === idOf(4)); if (l && opts.body.status) l.status = opts.body.status; return { ok: true }; }

  if (p === '/api/keywords' && method === 'GET') return { keywords: MOCK.keywords, flows: MOCK.automations.map(a => ({ id: a.id, name: a.name })), groups: [{ name: 'kampaniya' }] };
  if (p === '/api/keywords' && method === 'POST') { MOCK.keywords.push({ id: MOCK.keywords.length + 1, word: (opts.body || {}).word || 'yangi', flow_name: '', match_type: 'partial', is_negative: !!(opts.body || {}).is_negative, active: true, hits: 0, group_name: (opts.body || {}).group_name || '' }); return { ok: true, message: 'Qo‘shildi' }; }
  if (p === '/api/keywords/groups') return { ok: true, message: 'Guruh qo‘shildi' };
  if (p === '/api/keywords/ai-suggest') return { message: 'Tavsiyalar tayyor', suggestions: ['narx', 'katalog', 'link', 'kerak', 'info', 'yetkazib berish'] };
  if (p.startsWith('/api/keywords/') && method === 'PUT') { const k = MOCK.keywords.find(x => x.id === idOf(3)); if (k && opts.body) k.active = !!opts.body.active; return { ok: true }; }
  if (p.startsWith('/api/keywords/') && method === 'DELETE') { const i = MOCK.keywords.findIndex(x => x.id === idOf(3)); if (i >= 0) MOCK.keywords.splice(i, 1); return { ok: true }; }

  if (p === '/api/templates') return { templates: [
    { key: 'comment-to-dm', title: 'Comment → Direct voronkasi', description: 'Izohdagi kalit so‘z → ommaviy javob → Direct’ga material', category: 'funnel', featured: true, permissions: ['instagram_business_manage_comments', 'instagram_business_manage_messages'], config: { trigger: 'comment_keyword', keywords: ['NARX'], public_reply: 'Assalomu alaykum! Ma’lumotni Direct orqali yubordik.', private_reply: 'Katalog havolasi' } },
    { key: 'smart-dm', title: 'Aqlli Direct yordamchi', description: 'Faqat tasdiqlangan biznes ma’lumotlari asosida javob beradi', category: 'assistant', featured: false, permissions: ['instagram_business_manage_messages'], config: { trigger: 'dm_ai', keywords: [] } },
    { key: 'lead-to-customer', title: 'Liddan mijozga', description: 'Niyatni aniqlash → CRM lid → operator → buyurtma', category: 'crm', featured: false, permissions: ['instagram_business_manage_messages'], config: { trigger: 'dm_keyword', keywords: ['KERAK'] } }
  ] };
  if (p.startsWith('/api/templates/') && p.endsWith('/import')) {
    const nid = Math.max(0, ...MOCK.automations.map(a => a.id)) + 1;
    MOCK.automations.unshift({ id: nid, name: 'Shablon: Comment → Direct', description: 'Shablondan import qilindi', status: 'paused', account_id: 1, runs: 0, current_version: 1, created_at: new Date().toISOString(), trigger: 'comment_keyword', config: { trigger: 'comment_keyword', keywords: ['NARX'], public_reply: 'Assalomu alaykum! Direct’ga yubordik.', private_reply: 'Katalog: https://example.com/katalog', link_url: 'https://example.com/katalog' } });
    return { id: nid, message: 'Import qilindi' };
  }
  if (p.startsWith('/api/templates/')) return { template: { key: 'comment-to-dm', title: 'Comment → Direct voronkasi', description: 'Izohdagi kalit so‘z → ommaviy javob → Direct', config: { trigger: 'comment_keyword', keywords: ['NARX'], public_reply: 'Assalomu alaykum!', private_reply: 'Katalog havolasi' }, permissions: ['instagram_business_manage_comments'] } };

  if (p === '/api/creative/assets' && method === 'GET') return { gemini_configured: true, allowed: true, assets: [
    { id: 1, title: 'Kuzgi chegirma posti', kind: 'post', format: '1:1', url: svg('Chegirma', '#8CF45B', '#43B82F', 400, 400), created_at: iso(2) },
    { id: 2, title: 'Story e’loni', kind: 'story', format: '9:16', url: svg('Story', '#38D8F2', '#A56BFF', 270, 480), created_at: iso(4) }
  ] };
  if (p === '/api/creative/generate') return { message: 'Kreativ yaratildi', asset: { url: svg('Yangi', '#8CF45B', '#38D8F2', 400, 400) } };
  if (p.startsWith('/api/creative/assets/') && method === 'DELETE') return { ok: true };

  if (p === '/api/posts' && method === 'GET') return { posts: MOCK.posts, accounts: MOCK.accounts.map(a => ({ id: a.id, username: a.username, is_demo: a.is_demo })) };
  if (p === '/api/posts' && method === 'POST') { MOCK.posts.unshift({ id: MOCK.posts.length + 1, caption: (opts.body || {}).caption || '', status: (opts.body || {}).scheduled_at ? 'scheduled' : 'draft', media_url: (opts.body || {}).media_url || '', media_type: 'IMAGE', account_username: 'dilnoza_store', scheduled_at: (opts.body || {}).scheduled_at || null, published_at: null }); return { ok: true, id: MOCK.posts.length }; }
  if (p.startsWith('/api/posts/') && p.endsWith('/publish')) return { message: 'Chop etildi' };
  if (p.startsWith('/api/posts/') && method === 'DELETE') return { ok: true };

  if (p === '/api/analytics') return { plan: 'Pro', advanced: true, has_data: true,
    totals: { followers: 12480, reach: 24800, impressions: 61200, engagement: 4.7, likes: 1820, comments: 328, saves: 412, shares: 96, profile_views: 1840 },
    series: Array.from({ length: 14 }).map((_, i) => ({ day: new Date(NOW - (13 - i) * 86400000).toISOString().slice(0, 10), followers: 12000 + i * 38, reach: 1800 + i * 150 })),
    automation: [{ name: 'NARX — katalog yuborish', matched: 290, runs: 328 }, { name: 'INFO — mijozlar fikri', matched: 190, runs: 214 }, { name: 'Aqlli Direct yordamchi', matched: 900, runs: 964 }],
    dm: { conversations: 1284, inbound: 2100, outbound: 964 },
    leads: { total: 87, converted: 12, conversion_rate: 3.2, by_status: { new: 20, qualified: 35, converted: 12, lost: 5 } } };
  if (p === '/api/ai/recommendations') return { gemini_configured: true, recommendations: [
    { kind: 'strategiya', content: 'Kolleksiya videosi uchun ikkinchi qoida qo‘shing — “KERAK” so‘zi bo‘yicha. Hozir izohlarning 18% javobsiz qolmoqda.', created_at: iso(0, -5) },
    { kind: 'kontent', content: 'Juma–yakshanba kunlari faollik 32% yuqori. Rejalashtirilgan postlarni shu kunlarga ko‘chiring.', created_at: iso(1) }
  ] };
  if (p === '/api/ai/advisor') return { advice: 'Hozirgi ma’lumotlarga ko‘ra: “NARX — katalog yuborish” qoidasi eng yaxshi ishlaydi (328 javob, 96 lid). Video tahlili CTA kuchsizligini ko‘rsatdi — har bir videoning oxiriga “Katalog uchun NARX deb yozing” qo‘shing. Keyingi qadam: “KERAK” so‘zi uchun alohida qoida va Direct’da havolali tugma.' };

  if (p === '/api/team') return { members: [{ user_id: 1, name: MOCK.user.name, email: MOCK.user.email, role: 'owner', last_login: iso(0) }], limit: 10, my_role: 'owner', invites: [] };
  if (p === '/api/team/invite') return { message: 'Taklif yuborildi', invite_token: 'demo-taklif-123' };
  if (p.startsWith('/api/team/members/') && method === 'PUT') return { ok: true };
  if (p.startsWith('/api/team/members/') && method === 'DELETE') return { ok: true };

  if (p === '/api/billing') return { note: 'To‘lovlar demo rejimida. Haqiqiy pul yechilmaydi.', current: MOCK_CURRENT_PLAN, subscription: { status: 'active', renews_at: fut(30), cancelled: false }, plans: MOCK_PLANS.map(x => Object.assign({}, x, { features: x.features.slice() })), payments: [{ created_at: iso(3), plan_code: MOCK_CURRENT_PLAN, amount: (MOCK_PLANS.find(x => x.code === MOCK_CURRENT_PLAN) || {}).price_uzs || 0, currency: 'UZS', provider: 'demo', status: 'paid', ref: 'demo-001' }] };
  if (p === '/api/billing/subscribe') { if (opts && opts.body && opts.body.plan_code) MOCK_CURRENT_PLAN = opts.body.plan_code; return { message: 'Tarif o‘zgardi (demo)' }; }
  if (p === '/api/billing/cancel') return { message: 'Tarif bekor qilindi (demo)' };
  if (p === '/api/billing/resume') return { message: 'Tarif tiklandi (demo)' };

  if (p === '/api/notifications') return { unread: 2, notifications: [
    { id: 1, title: 'Yangi lid', body: '@mijoz_aziza suhbatga qo‘shildi', read: false, type: 'lead', created_at: iso(0, -1) },
    { id: 2, title: 'Video tahlili tugadi', body: 'Kolleksiya videosi — ball 8.4', read: false, type: 'info', created_at: iso(0, -3) },
    { id: 3, title: 'Tarif yangilandi', body: 'Pro tarifi faol', read: true, type: 'billing', created_at: iso(4) }
  ] };
  if (p === '/api/notifications/read-all') { MOCK && null; return { ok: true }; }
  if (p.startsWith('/api/notifications/') && p.endsWith('/read')) return { ok: true };

  if (p === '/api/support/tickets' && method === 'GET') return { tickets: [{ id: 1, subject: 'Instagram qanday ulanadi?', category: 'question', status: 'answered', created_at: iso(5) }] };
  if (p === '/api/support/tickets' && method === 'POST') return { ok: true, message: 'Murojaat yuborildi' };
  if (p === '/api/support/faq') return { faq: [
    { q: 'Instagram qanday ulanadi?', a: 'Meta’ning rasmiy Instagram Login (OAuth) oqimi orqali ulanadi.' },
    { q: 'Video yaratiladimi?', a: 'Yo‘q. Platforma videoni tahlil qiladi, lekin yangi video yaratmaydi.' },
    { q: 'Har bir video uchun alohida qoida bormi?', a: 'Ha, har bir Reels uchun alohida kalit so‘z va javoblar sozlanadi.' }
  ] };
  if (p === '/api/account/delete') return { ok: true };

  if (p === '/api/admin/overview') return { total_users: 124, active_users: 88, new_registrations: 14, active_subscriptions: 62, revenue_uzs: 24800000, mrr_uzs: 8200000, churn: 2.1, connected_accounts: 198, active_automations: 412, automation_errors: 7, ai_requests: 18420, ai_cost_est: 42.5, open_tickets: 3, errors_recent: [{ action: 'webhook', detail: 'tezlik chegarasi', created_at: iso(0, -2) }] };
  if (p === '/api/admin/users') return { users: [{ id: 1, name: MOCK.user.name, email: MOCK.user.email, plan_code: 'pro', workspaces: 1, email_verified: true, last_login: iso(0), is_active: true, is_admin: true }] };
  if (p.startsWith('/api/admin/users/') && method === 'PUT') return { ok: true };
  if (p === '/api/admin/plans') return { plans: MOCK_PLANS.map(x => Object.assign({}, x, { features: x.features.slice() })) };
  if (p.startsWith('/api/admin/plans/') && method === 'PUT') {
    const code = p.split('/')[4];
    const plan = MOCK_PLANS.find(x => x.code === code);
    if (plan && opts && opts.body) {
      const b = opts.body;
      if (b.name !== undefined) plan.name = b.name;
      if (b.price_uzs !== undefined) plan.price_uzs = Number(b.price_uzs);
      if (b.price_usd !== undefined) plan.price_usd = Number(b.price_usd);
      if (b.description !== undefined) plan.description = b.description;
      if (b.accounts !== undefined) plan.accounts = Number(b.accounts);
      if (b.daily_replies !== undefined) plan.daily_replies = Number(b.daily_replies);
      if (b.ai_qa !== undefined) plan.ai_qa = Number(b.ai_qa);
      if (b.ai_actions !== undefined) plan.ai_actions = Number(b.ai_actions);
      if (b.trial_days !== undefined) plan.trial_days = Number(b.trial_days);
      if (b.active !== undefined) plan.active = !!b.active;
      if (Array.isArray(b.features)) plan.features = b.features.slice();
    }
    return { ok: true };
  }
  if (p === '/api/admin/tickets') return { tickets: [{ id: 1, subject: 'Instagram ulanishi', email: MOCK.user.email, category: 'question', status: 'answered', created_at: iso(2) }] };
  if (p === '/api/admin/logs') return { items: [{ created_at: iso(0), email: MOCK.user.email, action: 'kirish', detail: 'ok' }] };

  return undefined;
};

/* ---------- ishga tushirish ---------- */
SF.boot = async () => {
  window.addEventListener('hashchange', () => SF.render());
  try {
    SF.state.config = await SF.api('/api/public/config');
    const vt = SF.q('verify');
    if (vt) { try { await SF.api('/api/auth/verify?token=' + encodeURIComponent(vt)); SF.toast('Elektron pochta tasdiqlandi'); } catch (e) { SF.toast(e.message, 'err'); } history.replaceState(null, '', location.pathname + location.hash); }
    SF.state.me = (await SF.api('/api/auth/me')).me;
    if (SF.q('oauth_ok')) { SF.toast('Instagram hisobi ulandi'); history.replaceState(null, '', '/#/accounts'); location.hash = '#/accounts'; }
    if (SF.q('oauth_error')) { SF.toast('Instagram ulanishida xato: ' + SF.q('oauth_error'), 'err'); history.replaceState(null, '', '/#/accounts'); }
  } catch (e) { SF.state.me = null; }
  if (location.hash && location.hash.indexOf('#/reset') === 0) SF.state.me = null;
  await SF.render();
};
SF._routes = ROUTES;
SF.boot();
})();
