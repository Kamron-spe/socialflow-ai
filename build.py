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
if "/api/" not in html or "SF.render" not in html:
    raise SystemExit("yig'ilgan fayl kutilgan kodni o'z ichiga olmaydi")
if not html.endswith("</html>"):
    html += "\n  </script>\n</body>\n</html>\n"

targets = ["social.flow.ai.html", "socialflow-ai.html", "index.html"]
for name in targets:
    (root / name).write_text(html, encoding="utf-8")
data = html.encode("utf-8")
print("built", len(data), "bytes sha256", hashlib.sha256(data).hexdigest()[:16], "->", ", ".join(targets))
