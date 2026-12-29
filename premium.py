#!/usr/bin/env python3
"""PREMIUM v7 qatlamini yig'ilgan HTML fayllarga qo'shadi.

`build.py` dan keyin ishlaydi. Ikkita qism qo'shiladi:
  parts/01e-premium.css  -> birinchi `</style>` oldiga
  parts/01e-premium.js   -> oxirgi `</script>` oldiga (barcha qismlardan keyin)
Natija: social.flow.ai.html, socialflow-ai.html, index.html.
"""
import hashlib
import pathlib

root = pathlib.Path(__file__).parent
css_path = root / "parts" / "01e-premium.css"
js_path = root / "parts" / "01e-premium.js"
targets = ["social.flow.ai.html", "socialflow-ai.html", "index.html"]

if not css_path.exists() or not js_path.exists():
    raise SystemExit("premium qismlari topilmadi: parts/01e-premium.css, parts/01e-premium.js")

css = css_path.read_text(encoding="utf-8")
js = js_path.read_text(encoding="utf-8").rstrip()

for name in targets:
    path = root / name
    html = path.read_text(encoding="utf-8")
    if "sfBtnFlow" in html and "mountBeams" in html:
        continue
    if "</style>" not in html:
        raise SystemExit(name + ": </style> topilmadi")
    html = html.replace("</style>", css + "\n  </style>", 1)
    head, sep, tail = html.rpartition("</script>")
    if not sep:
        raise SystemExit(name + ": </script> topilmadi")
    html = head + "\n" + js + "\n" + sep + tail
    path.write_text(html, encoding="utf-8")

data = (root / targets[0]).read_text(encoding="utf-8").encode("utf-8")
print("premium qo'shildi", len(data), "bytes sha256", hashlib.sha256(data).hexdigest()[:16],
      "->", ", ".join(targets))
