#!/usr/bin/env python3
"""Apply the midnight-green / lime theme to the SocialFlow AI single page app.

Run from the repository root. Rewrites socialflow-ai.html in place.
The script is idempotent: when the file is already patched it changes nothing.
"""
import re
import sys

PAGE = "socialflow-ai.html"

HEX = {
    "#050816": "#0B100B",
    "#0a0f2c": "#101710",
    "#0e1438": "#141B13",
    "#0e1435": "#141B13",
    "#131a44": "#18211A",
    "#eef1ff": "#F5F7F1",
    "#96a0c6": "#9CA69A",
    "#6f7aa6": "#7C857A",
    "#7c5cff": "#8CF45B",
    "#9b7bff": "#B7FF8F",
    "#2f7bff": "#38D8F2",
    "#22d3ee": "#38D8F2",
    "#34d399": "#8CF45B",
    "#7ee7f7": "#A5F0FF",
    "#f472b6": "#A56BFF",
}

RGB = {
    (124, 92, 255): (140, 244, 91),
    (84, 90, 255): (67, 184, 47),
    (47, 123, 255): (56, 216, 242),
    (126, 136, 230): (186, 255, 158),
    (3, 6, 20): (5, 9, 5),
    (5, 8, 22): (5, 9, 5),
    (8, 12, 34): (11, 16, 11),
    (10, 15, 44): (16, 23, 16),
    (14, 20, 53): (20, 27, 19),
    (20, 27, 68): (26, 34, 24),
    (17, 23, 58): (20, 27, 19),
    (30, 38, 88): (30, 40, 28),
    (12, 17, 46): (11, 16, 11),
    (7, 11, 28): (9, 13, 9),
    (34, 211, 238): (56, 216, 242),
    (52, 211, 153): (140, 244, 91),
}

STRUCT = [
    (
        '   Deep navy \u00b7 midnight blue \u00b7 premium violet \u00b7 electric blue \u00b7 cyan',
        '   Midnight green \u00b7 lime \u00b7 electric cyan \u00b7 premium violet',
    ),
    (
        '  --grad: linear-gradient(135deg, #8CF45B 0%, #38D8F2 100%);\n'
        '  --grad-soft: linear-gradient(135deg, rgba(140, 244, 91,.22), rgba(56, 216, 242,.16));\n'
        '  --grad-cyan: linear-gradient(135deg, #38D8F2 0%, #38D8F2 100%);',
        '  --grad: linear-gradient(120deg, #8CF45B 0%, #43B82F 58%, #38D8F2 100%);\n'
        '  --grad-soft: linear-gradient(135deg, rgba(140, 244, 91,.22), rgba(56, 216, 242,.16));\n'
        '  --grad-cyan: linear-gradient(135deg, #38D8F2 0%, #8CF45B 100%);\n'
        '  --rgb: conic-gradient(from var(--a, 0deg), #8CF45B, #38D8F2, #43B82F, #A56BFF, #8CF45B);',
    ),
    (
        '.btn.primary { background: var(--grad); border-color: transparent; box-shadow: var(--shadow-glow); color: #fff; }',
        '.btn.primary { background: var(--grad); border-color: transparent; box-shadow: var(--shadow-glow); color: #07120A; font-weight: 800; }\n'
        '.btn.primary:hover { color: #07120A; }',
    ),
    (
        '.eyebrow { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border2); background: var(--panel); font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 20px; backdrop-filter: blur(10px); }\n'
        '.eyebrow .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 4px rgba(140, 244, 91,.18); animation: pulse 2s infinite; }',
        '/* RGB animated pill label */\n'
        "@property --a { syntax: '<angle>'; initial-value: 0deg; inherits: false; }\n"
        '@keyframes rgbspin { to { --a: 360deg; } }\n'
        '.eyebrow { position: relative; display: inline-flex; align-items: center; gap: 8px; padding: 7px 15px; border-radius: 999px; border: 1px solid transparent; background: var(--panel); font-size: 12px; font-weight: 700; color: var(--text); margin-bottom: 20px; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }\n'
        '.eyebrow::before { content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1.5px; background: var(--rgb);\n'
        '  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;\n'
        '  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude;\n'
        '  animation: rgbspin 7s linear infinite; pointer-events: none; opacity: .85; transition: opacity .25s var(--ease), filter .25s var(--ease); }\n'
        '.eyebrow:hover::before { opacity: 1; filter: drop-shadow(0 0 6px rgba(140, 244, 91, .55)); }\n'
        '.eyebrow .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); box-shadow: 0 0 10px rgba(140, 244, 91, .75); animation: pulse 2s infinite; flex: 0 0 auto; }',
    ),
    ('<meta name="theme-color" content="#050816" />', '<meta name="theme-color" content="#0B100B" />'),
]


def main() -> int:
    with open(PAGE, encoding="utf-8") as fh:
        src = fh.read()
    out = src
    for old, new in HEX.items():
        out = out.replace(old, new).replace(old.upper(), new)

    def rgb_sub(m):
        trip = (int(m.group(1)), int(m.group(2)), int(m.group(3)))
        if trip in RGB:
            r, g, b = RGB[trip]
            return "rgba(%d, %d, %d" % (r, g, b)
        return m.group(0)

    out = re.sub(r"rgba\((\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})", rgb_sub, out)
    for old, new in STRUCT:
        out = out.replace(old, new)

    if out == src:
        print("nothing to patch")
        return 0
    with open(PAGE, "w", encoding="utf-8") as fh:
        fh.write(out)
    print("patched %s (%d -> %d bytes)" % (PAGE, len(src.encode()), len(out.encode())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
