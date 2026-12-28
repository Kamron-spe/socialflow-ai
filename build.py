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
    "    root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI — Instagram avtomatlashtirish';",
    "    root.innerHTML = landingView(); bindLanding(); document.title = 'SocialFlow AI — Instagram avtomatlashtirish'; pageIn(root);",
)
html = html.replace(
    "    document.title = (route === 'login' ? 'Kirish' : route === 'register' ? 'Ro‘yxatdan o‘tish' : 'Parolni tiklash') + ' — SocialFlow AI';\n    return;",
    "    document.title = (route === 'login' ? 'Kirish' : route === 'register' ? 'Ro‘yxatdan o‘tish' : 'Parolni tiklash') + ' — SocialFlow AI';\n    pageIn(root);\n    return;",
)
html = html.replace(
    "  catch (e) { pg.innerHTML = SF.errBox(e.message || 'Ma’lumot yuklanmadi.', 'reload'); }\n  if (window.initReveals) window.initReveals();",
    "  catch (e) { pg.innerHTML = SF.errBox(e.message || 'Ma’lumot yuklanmadi.', 'reload'); }\n  pageIn(pg);\n  if (window.initReveals) window.initReveals();",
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
