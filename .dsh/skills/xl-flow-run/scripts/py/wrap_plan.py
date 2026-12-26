# -*- coding: utf-8 -*-
"""xl-flow-run subtitles：只计算 ASS 显示层换行计划（不改原文/时间码）。
用法: python wrap_plan.py <workorder.json> <wrap-plan.json>
规则同 xl-stitch stitch-sop §7：Microsoft YaHei 28px 实测，只在标点/右括号后断行，单行 ≤760px，先最少行数再填满。
"""
import json
import sys
from pathlib import Path

from PIL import ImageFont

MAXW = 760
FONT_CANDIDATES = [r"C:/Windows/Fonts/msyh.ttc", r"C:/Windows/Fonts/msyhbd.ttc", r"C:/Windows/Fonts/simhei.ttf"]
font = None
for fp in FONT_CANDIDATES:
    try:
        font = ImageFont.truetype(fp, 28)
        break
    except Exception:
        continue
if font is None:
    raise SystemExit("找不到中文字体 msyh.ttc / simhei.ttf")
PUNCT = set("。，、；：！？")
CLOSERS = set("”’」』）】》〉")


def width(s):
    return font.getlength(s)


def wrap(text):
    n = len(text)
    INF = (10**9, 1e18)
    best = [INF] * (n + 1)
    prev = [-1] * (n + 1)
    best[0] = (0, 0)
    for i in range(1, n + 1):
        for j in range(0, i):
            line = text[j:i]
            wl = width(line)
            if wl > MAXW:
                continue
            if i < n and text[i - 1] not in (PUNCT | CLOSERS):
                continue
            if not line.strip():
                continue
            pen = 0 if (line[-1] in PUNCT or line[-1] in CLOSERS) else 5000
            cand = (best[j][0] + 1, best[j][1] + (MAXW - wl) ** 2 + pen)
            if cand < best[i]:
                best[i] = cand
                prev[i] = j
    if best[n][0] > 10**8:
        raise ValueError("no feasible wrap: " + text)
    parts = []
    i = n
    while i > 0:
        j = prev[i]
        parts.append(text[j:i])
        i = j
    parts = parts[::-1]
    for k, p in enumerate(parts):
        if width(p) > MAXW:
            raise ValueError("line too wide: %r %.0f" % (p, width(p)))
        if k > 0 and p[0] in (PUNCT | CLOSERS):
            raise ValueError("next line starts with punctuation: %r" % p)
    return "\\N".join(parts), parts


def main():
    wo = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))
    out = Path(sys.argv[2])
    plan = {}
    rows = []
    for u in wo.get("units", []):
        for t in u.get("subtitleTimings", []):
            text = t.get("text", "")
            ww = width(text)
            if ww > MAXW:
                disp, parts = wrap(text)
                plan[text] = disp
                rows.append({"unit": u.get("id"), "width": round(ww, 1), "lines": len(parts), "display": disp})
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "wrapped": len(plan), "rows": rows}, ensure_ascii=False))


if __name__ == "__main__":
    main()
