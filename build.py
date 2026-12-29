#!/usr/bin/env python3
"""SocialFlow AI — qismlardan bitta HTML fayl yig'adi.

Manba: `src/` yoki `parts/` papkasi. Agar qismlar bo'lmasa, repo ildizidagi
`socialflow-src.b64.*` bo'laklari birlashtiriladi: base64 -> xz -> tar.
Natija: social.flow.ai.html, socialflow-ai.html, index.html.
"""
import base64
import hashlib
import io
import lzma
import pathlib
import tarfile

root = pathlib.Path(__file__).parent
parts = root / "src" if (root / "src").is_dir() else root / "parts"
XZ_SHA256 = "d4e547dc5feceb2fd514a797dc0c579a91a7c099fcda5e686d5d09f218f9b219"

order = [
    "01-head.html",
    "02-core.js",
    "03-router-landing.js",
    "04-pages-a.js",
    "05-pages-b.js",
    "06-pages-c.js",
    "07-pages-d.js",
    "08-boot-mock.js",
    "09-pricing-css.js",
    "01d-motion.js",
]

missing_parts = [n for n in order if not (parts / n).exists()]
if not parts.is_dir() or not any(parts.glob("0*.js")) or missing_parts:
    chunks = sorted(root.glob("socialflow-src.b64.*"))
    if not chunks:
        raise SystemExit("manba topilmadi: src/, parts/ yoki socialflow-src.b64.*")
    payload = "".join(p.read_text(encoding="utf-8").strip() for p in chunks)
    raw = base64.b64decode(payload)
    got = hashlib.sha256(raw).hexdigest()
    if got != XZ_SHA256:
        raise SystemExit(f"arxiv buzilgan: sha256 {got}")
    parts.mkdir(exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(lzma.decompress(raw)), mode="r:") as tar:
        for member in tar.getmembers():
            name = pathlib.PurePosixPath(member.name).name
            if not name or name.startswith(".") or not member.isfile():
                continue
            target = parts / name
            if target.exists():
                continue
            src = tar.extractfile(member)
            if src is None:
                continue
            target.write_bytes(src.read())
    print("manba bo'laklardan tiklandi ->", parts.name)

chunks_html = []
for name in order:
    path = parts / name
    if not path.exists():
        if name == '09-pricing-css.js':
            continue
        raise SystemExit(f"qism topilmadi: {path}")
    chunks_html.append(path.read_text(encoding="utf-8"))
html = "\n".join(chunks_html).rstrip()
# 05-pages-b.js qismi arxivdan tiklanadi; ustdagi holat xatosi shu yerda
# tuzatiladi: `wiz` o‘zgarmasi null bo‘lib qolib, holat har chaqiruvda
# qaytadan yaratilardi va tanlangan akkaunt yo‘qolardi.
html = html.replace("const wiz = SF.state.wiz = SF.state.wiz || null;\n", "")
html = html.replace("  if (!wiz) SF.state.wiz = {", "  if (!SF.state.wiz) SF.state.wiz = {")
# Video yuklashda ham server xatosi demo javobi bilan berkitilmaydi.
html = html.replace("      if ((xhr.status === 404 || xhr.status >= 500) && SF.mock) {", "      if (xhr.status === 404 && data === null && SF.demoFallback()) {")
html = html.replace("    xhr.onerror = async () => {\n      if (SF.mock) { onProgress(1); const m = await SF.mock('/api/video/analyze', { method: 'POST' }); if (m) return resolve(m); }\n", "    xhr.onerror = () => {\n")
# Inject responsive enhancements (small, separate file) before </style>
_resp = root / "parts" / "01b-responsive.css"
if _resp.exists():
    _css = _resp.read_text(encoding="utf-8")
    html = html.replace("</style>", _css + "\n  </style>", 1)
# POLISH v4: harakat, holatlar va chuqurlik qatlami. Responsive fayldan keyin
# qo'shiladi, shuning uchun uning qoidalari ustuvor bo'ladi.
_pol = root / "parts" / "01c-polish.css"
if _pol.exists():
    html = html.replace("</style>", _pol.read_text(encoding="utf-8") + "\n  </style>", 1)
# MOTION v6: jonli oyna, oldin/keyin bo‘limi va global idle qatlami.
_motion = root / "parts" / "01d-motion.css"
if _motion.exists():
    html = html.replace("</style>", _motion.read_text(encoding="utf-8") + "\n  </style>", 1)
# Modal chiqish animatsiyasi: `closing` klassi 160 ms ushlab turiladi.
html = html.replace(
    "  root.classList.add('open');\n};\nSF.closeModal = () => { const r = document.getElementById('modal-root'); r.classList.remove('open'); r.innerHTML = ''; };",
    "  clearTimeout(_modalTimer); root.classList.remove('closing'); root.classList.add('open');\n};\nlet _modalTimer = 0;\nSF.closeModal = () => {\n  const r = document.getElementById('modal-root');\n  if (!r || !r.classList.contains('open')) return;\n  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n  if (reduced) { r.classList.remove('open', 'closing'); r.innerHTML = ''; return; }\n  r.classList.add('closing');\n  clearTimeout(_modalTimer);\n  _modalTimer = setTimeout(() => { r.classList.remove('open', 'closing'); r.innerHTML = ''; }, 160);\n};",
)
# Sahifa kirish animatsiyasi: yumshoq `page-in` klassi.
html = html.replace(
    "const PUBLIC = ['', 'login', 'register', 'forgot', 'reset', 'legal'];\n\nSF.render = async () => {",
    "const PUBLIC = ['', 'login', 'register', 'forgot', 'reset', 'legal'];\n\n/* Qisqa, yumshoq sahifa kirish animatsiyasi (reduced-motion hurmat qilinadi) */\nconst pageIn = (el) => {\n  if (!el) return;\n  el.classList.remove('page-in');\n  void el.offsetWidth;\n  el.classList.add('page-in');\n};\n\nSF.render = async () => {",
)
html = html.replace(
    "    root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI \u2014 Instagram avtomatlashtirish';",
    "    root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI \u2014 Instagram avtomatlashtirish'; pageIn(root);",
)
html = html.replace(
    "    document.title = (route === 'login' ? 'Kirish' : route === 'register' ? 'Ro\u2018yxatdan o\u2018tish' : 'Parolni tiklash') + ' \u2014 SocialFlow AI';\n    return;",
    "    document.title = (route === 'login' ? 'Kirish' : route === 'register' ? 'Ro\u2018yxatdan o\u2018tish' : 'Parolni tiklash') + ' \u2014 SocialFlow AI';\n    pageIn(root);\n    return;",
)
html = html.replace(
    "  catch (e) { pg.innerHTML = SF.errBox(e.message || 'Ma\u2019lumot yuklanmadi.', 'reload'); }\n  if (window.initReveals) window.initReveals();",
    "  catch (e) { pg.innerHTML = SF.errBox(e.message || 'Ma\u2019lumot yuklanmadi.', 'reload'); }\n  pageIn(pg);\n  if (window.initReveals) window.initReveals();",
)
# POLISH v5: ommaviy huquqiy sahifa va sozlash sahifasi ham yumshoq kiradi.
html = html.replace(
    "    await r.fn(document.getElementById('page'), parts);\n",
    "    await r.fn(document.getElementById('page'), parts);\n    pageIn(document.getElementById('page'));\n",
)
html = html.replace(
    "root.innerHTML = SF.onboardingView(); ",
    "root.innerHTML = SF.onboardingView(); pageIn(root); ",
)
# Marshrut almashganda yangi sahifa yuqoridan boshlanadi (ichki qayta
# chizishlarda foydalanuvchi joyi saqlanadi).
html = html.replace(
    "  SF.state.route = route;\n",
    "  SF.state.route = route;\n"
    "  const _prevRoute = SF._lastRoute;\n"
    "  SF._lastRoute = route;\n"
    "  if (_prevRoute !== undefined && _prevRoute !== route) {\n"
    "    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }\n"
    "  }\n",
    1,
)
# Haqiqiy statistik raqamlar yumshoq sanaladi; matn oxirida aynan server
# qiymati qoladi. Kasr sonlar va noma’lum qiymatlar tegilmaydi.
COUNTERS_JS = r"""/* Raqamlarni sanash: faqat to‘liq sonlar, reduced-motion hurmat qilinadi */
const animateCounters = (root) => {
  if (!root || !root.querySelectorAll) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.requestAnimationFrame) return;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  root.querySelectorAll('.stat .val').forEach((el) => {
    const raw = (el.textContent || '').trim();
    const m = raw.match(/^(\D*)([\d\s\u00a0]+)(.*)$/);
    if (!m || /^[.,]/.test(m[3])) return;
    const digits = m[2].replace(/\D/g, '');
    if (!digits || digits.length > 9 || (digits.length > 1 && digits[0] === '0')) return;
    const target = parseInt(digits, 10);
    if (!target) return;
    const sep = m[2].indexOf('\u00a0') >= 0 ? '\u00a0' : m[2].indexOf(' ') >= 0 ? ' ' : '';
    const fmt = (v) => sep ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(v);
    const t0 = performance.now();
    el.textContent = m[1] + fmt(0) + m[3];
    const step = (now) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / 600);
      el.textContent = m[1] + fmt(Math.round(target * ease(p))) + m[3];
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
};

"""
html = html.replace(
    "  el.classList.add('page-in');\n};\n\nSF.render = async () => {",
    "  el.classList.add('page-in');\n};\n\n" + COUNTERS_JS + "SF.render = async () => {",
    1,
)
html = html.replace(
    "  pageIn(pg);\n  if (window.initReveals) window.initReveals();",
    "  pageIn(pg);\n  animateCounters(pg);\n  if (window.initReveals) window.initReveals();",
    1,
)
if "/api/" not in html or "SF.render" not in html:
    raise SystemExit("yig'ilgan fayl kutilgan kodni o'z ichiga olmaydi")
if not html.endswith("</html>"):
    html += "\n  </script>\n</body>\n</html>\n"

targets = ["social.flow.ai.html", "socialflow-ai.html", "index.html"]
for name in targets:
    (root / name).write_text(html, encoding="utf-8")
data = html.encode("utf-8")
print("built", len(data), "bytes sha256", hashlib.sha256(data).hexdigest()[:16], "->", ", ".join(targets))
