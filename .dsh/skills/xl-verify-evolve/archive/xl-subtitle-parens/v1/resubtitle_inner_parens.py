#!/usr/bin/env python3
"""xl-subtitle-parens：旧章 kind=inner 内心独白字幕批量补全角圆括号（只重烧字幕，$0）。

按 `dialogues[].kind == "inner"` 认内心独白行；只改：
  workorder.units[].subtitle / subtitleTimings[].text
  assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass / .mp4 / preview*.png
不改 dialogues[].text、prompt、clips、首帧、音频、成本、attempts、stage。
已带括号的行原样跳过，可安全补部分已括的旧章。不调用生成模型，费用 $0。

用法（在项目根执行）：
  python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 8 --build
  ... --chapter 8 --build --only 02
  ... --chapter 8 --apply
  ... --chapter 8 --check
  ... --chapter 8 --restore

测试可用 --root <fixture根> / --work-dir / --backup-dir 覆盖默认路径。
"""
from __future__ import annotations

import argparse
import copy
import datetime as dt
import hashlib
import json
import re
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path


DEFAULT_ROOT = Path(__file__).resolve().parents[4]
ROOT = DEFAULT_ROOT
CHAPTER = 0
WORK = BUILD = QA = OUT = XLDIR = WODIR = BACKUP = REPORT = Path()
SEGS: list[str] = []
CHECK_ID = "resubtitle-inner-parens-v1"
SKILL_REL = ".dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py"


def configure(chapter: int, root: str | None = None, work_dir: str | None = None,
              backup_dir: str | None = None) -> None:
    global ROOT, CHAPTER, WORK, BUILD, QA, OUT, XLDIR, WODIR, BACKUP, REPORT, SEGS
    ROOT = Path(root).resolve() if root else DEFAULT_ROOT
    CHAPTER = int(chapter)
    WORK = (Path(work_dir) if Path(work_dir).is_absolute() else ROOT / work_dir) if work_dir else ROOT / "temp" / "xl-subtitle-parens" / f"ch{CHAPTER}"
    BUILD = WORK / "build"
    QA = WORK / "qa"
    OUT = ROOT / "assets" / "renders" / f"ch{CHAPTER}"
    XLDIR = ROOT / "data" / "xl" / f"ch{CHAPTER}"
    WODIR = ROOT / "data" / "workorders"
    BACKUP = (Path(backup_dir) if Path(backup_dir).is_absolute() else ROOT / backup_dir) if backup_dir else XLDIR / "_backup_subtitle_v1"
    REPORT = XLDIR / "RESUBTITLE_INNER_REPORT.md"
    rx = re.compile(rf"^ch{CHAPTER}_seg(\d+)\.json$")
    SEGS = sorted(m.group(1) for p in WODIR.glob(f"ch{CHAPTER}_seg*.json") if (m := rx.match(p.name)))
    if not SEGS:
        raise SystemExit(f"没有 data/workorders/ch{CHAPTER}_seg*.json")


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def run(cmd: list[str], cwd: Path | None = None, check: bool = True) -> subprocess.CompletedProcess:
    p = subprocess.run(
        [str(x) for x in cmd],
        cwd=str(cwd) if cwd else None,
        text=True,
        encoding="utf-8",
        errors="replace",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if check and p.returncode != 0:
        raise RuntimeError(f"命令失败({p.returncode}): {' '.join(map(str, cmd))}\n{p.stderr[-4000:]}")
    return p


def read_json(p: Path):
    return json.loads(p.read_text(encoding="utf-8-sig"))


def write_json(p: Path, obj):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def wo_path(seg: str) -> Path:
    return WODIR / f"ch{CHAPTER}_seg{seg}.json"


def ass_path(seg: str) -> Path:
    return OUT / f"ch{CHAPTER}_seg{seg}_15s.ass"


def mp4_path(seg: str) -> Path:
    return OUT / f"ch{CHAPTER}_seg{seg}_15s.mp4"


def wrap(text: str) -> str:
    return "（" + text + "）"


def is_wrapped(text: str) -> bool:
    return text.startswith("（") and text.endswith("）")


def unwrap(text: str) -> str:
    return text[1:-1] if is_wrapped(text) else text


def split_ass_dialogue(line: str):
    """返回 (10 个逗号字段, 开头覆盖标签, 纯文本)。"""
    if not line.startswith("Dialogue:"):
        raise ValueError("不是 Dialogue 行")
    parts = line.split(",", 9)
    if len(parts) != 10:
        raise RuntimeError("ASS Dialogue 字段数不对: " + line[:120])
    m = re.match(r"^((?:\{[^}]*\})*)(.*)$", parts[9], re.S)
    if not m:
        raise RuntimeError("ASS Dialogue 文本解析失败: " + line[:120])
    return parts, m.group(1), m.group(2)


def ass_texts(text: str) -> list[str]:
    out = []
    for line in text.splitlines():
        if line.startswith("Dialogue:"):
            out.append(split_ass_dialogue(line)[2])
    return out


def original_inner_texts(wo: dict) -> list[str]:
    """唯一真源：dialogues[].kind == 'inner' 的原文（不带字幕括号）。"""
    return [d["text"] for u in wo["units"] for d in (u.get("dialogues") or []) if d.get("kind") == "inner"]


def classify_timings(wo: dict) -> dict:
    counts = {"inner": 0, "spoken": 0, "message": 0, "orphan_narration": 0, "other": 0}
    for u in wo["units"]:
        inner_set = {d["text"] for d in (u.get("dialogues") or []) if d.get("kind") == "inner"}
        for t in (u.get("subtitleTimings") or []):
            sp = t.get("speaker") or ""
            if unwrap(t.get("text") or "") in inner_set and inner_set:
                counts["inner"] += 1
            elif "消息" in sp:
                counts["message"] += 1
            elif sp == "字幕":
                counts["orphan_narration"] += 1
            elif sp:
                counts["spoken"] += 1
            else:
                counts["other"] += 1
    return counts


def transform_workorder(wo: dict, seg: str) -> tuple[dict, int, int]:
    """只改 subtitle / subtitleTimings[].text 中的内心独白行。

    返回 (new_wo, 本次新加括号数, 原来已带括号数)。原已带括号的行（如旧 v2）跳过，可增量补全。
    """
    new = copy.deepcopy(wo)
    newly = 0
    already = 0
    for u in new["units"]:
        ds = u.get("dialogues") or []
        ts = u.get("subtitleTimings") or []
        inner_ds = [d for d in ds if d.get("kind") == "inner"]
        inner_texts = [d["text"] for d in inner_ds]
        if any(is_wrapped(x) for x in inner_texts):
            raise RuntimeError(f"dialogues 原文不应带括号（seg{seg} {u['id']}）")
        inner_set = set(inner_texts)
        bases = [unwrap(t.get("text") or "") for t in ts]
        for t, base in zip(ts, bases):
            if "内心独白" in (t.get("speaker") or "") and base not in inner_set:
                raise RuntimeError(f"seg{seg} {u['id']}: speaker 标为内心独白但原文不在 kind=inner: {base!r}")
        if Counter(x for x in bases if x in inner_set) != Counter(inner_texts):
            raise RuntimeError(f"seg{seg} {u['id']}: kind=inner dialogues 与 subtitleTimings 不完全一致")
        for t, base in zip(ts, bases):
            if base not in inner_set:
                continue
            if is_wrapped(t.get("text") or ""):
                already += 1
            else:
                t["text"] = wrap(base)
                newly += 1
        # subtitle 是该 unit 要显示的各行；只换与 inner dialogue 原文完全相等的行。
        sub = u.get("subtitle") or ""
        lines = sub.split("\n") if sub else []
        new_lines = []
        for line in lines:
            if unwrap(line) in inner_set and inner_set:
                new_lines.append(wrap(unwrap(line)))
            else:
                new_lines.append(line)
        u["subtitle"] = "\n".join(new_lines)
        for text in inner_texts:
            if wrap(text) not in new_lines:
                raise RuntimeError(f"seg{seg} {u['id']}: 内心独白没进 subtitle: {text}")
    return new, newly, already


def transform_ass(ass: str, inner_texts: list[str]) -> str:
    expected = Counter(inner_texts)
    seen = Counter()
    out = []
    for line in ass.splitlines():
        if line.startswith("Dialogue:"):
            parts, tags, plain = split_ass_dialogue(line)
            base = unwrap(plain)
            if base in expected:
                if seen[base] >= expected[base]:
                    raise RuntimeError(f"ASS 出现比预期更多的内心独白行: {base}")
                if not is_wrapped(plain):
                    parts[9] = tags + wrap(plain)
                    line = ",".join(parts)
                seen[base] += 1
        out.append(line)
    missing = expected - seen
    if missing:
        raise RuntimeError(f"ASS 缺少 {sum(missing.values())} 条内心独白: {dict(missing)}")
    return "\n".join(out) + ("\n" if ass.endswith("\n") else "")


def probe(p: Path) -> dict:
    return json.loads(run([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,duration",
        "-of", "json", str(p),
    ]).stdout)


def audio_stream_hash(p: Path) -> str:
    out = run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(p), "-map", "0:a:0",
        "-c", "copy", "-f", "streamhash", "-hash", "sha256", "-",
    ]).stdout
    m = re.search(r"SHA256=([0-9a-f]+)", out)
    if not m:
        raise RuntimeError("无法取音频流 hash: " + out)
    return m.group(1)


def verify_candidate(cand: Path, old: Path, ass_dialogue_count: int) -> dict:
    pr = probe(cand)
    fmt = pr.get("format", {})
    streams = pr.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    a = next((s for s in streams if s.get("codec_type") == "audio"), {})
    dur = float(fmt.get("duration", 0))
    errs = []
    if abs(dur - 15) > 0.05:
        errs.append(f"duration {dur}")
    if (v.get("width"), v.get("height")) != (854, 480):
        errs.append(f"size {v.get('width')}x{v.get('height')}")
    if v.get("codec_name") != "h264" or v.get("r_frame_rate") != "24/1" or v.get("pix_fmt") != "yuv420p":
        errs.append(f"video {v.get('codec_name')}/{v.get('r_frame_rate')}/{v.get('pix_fmt')}")
    if a.get("codec_name") != "aac" or a.get("channels") != 2 or a.get("sample_rate") != "48000":
        errs.append(f"audio {a.get('codec_name')} {a.get('channels')}ch {a.get('sample_rate')}")
    old_hash = audio_stream_hash(old)
    new_hash = audio_stream_hash(cand)
    if old_hash != new_hash:
        errs.append("AAC 音轨 hash 与旧成片不同")
    old_pr = probe(old)
    old_fmt = old_pr.get("format", {})
    if errs:
        raise RuntimeError("候选未过检: " + "; ".join(errs))
    return {
        "duration": round(dur, 3),
        "width": 854,
        "height": 480,
        "fps": "24/1",
        "video": v.get("codec_name"),
        "pixFmt": v.get("pix_fmt"),
        "audio": f"aac {a.get('sample_rate')}Hz {a.get('channels')}ch",
        "audioStreamSha256": new_hash,
        "sizeBytes": int(fmt.get("size", cand.stat().st_size)),
        "oldSizeBytes": int(old_fmt.get("size", old.stat().st_size)),
        "assDialogues": ass_dialogue_count,
    }


def extract_frame(video: Path, t: float, out: Path):
    out.parent.mkdir(parents=True, exist_ok=True)
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", str(video),
        "-frames:v", "1", "-update", "1", str(out),
    ])


def existing_asset_previews(seg: str) -> set[str]:
    prefix = f"ch{CHAPTER}_seg{seg}_15s_preview"
    names = set()
    for p in OUT.glob(prefix + "*.png"):
        names.add(p.name)
    return names


def build_seg(seg: str) -> dict:
    orig_wo = read_json(wo_path(seg))
    orig_ass = ass_path(seg).read_text(encoding="utf-8-sig")
    orig_mp4 = mp4_path(seg)
    orig_concat = XLDIR / f"seg{seg}" / "concat.mp4"
    for p in (orig_mp4, orig_concat, ass_path(seg), wo_path(seg)):
        if not p.exists():
            raise FileNotFoundError(p)
    inner_texts = original_inner_texts(orig_wo)
    baseline_ass_texts = ass_texts(orig_ass)
    baseline_timing_texts = [t["text"] for u in orig_wo["units"] for t in (u.get("subtitleTimings") or [])]
    if baseline_ass_texts != baseline_timing_texts:
        raise RuntimeError(f"seg{seg}: 当前 ASS 与 subtitleTimings 文本不是逐条一一对应，先人工核")

    counts = classify_timings(orig_wo)
    if counts["inner"] != len(inner_texts) or len(inner_texts) == 0:
        raise RuntimeError(f"seg{seg}: 内心独白统计异常")
    new_wo, n_wrapped, n_already = transform_workorder(orig_wo, seg)
    new_ass = transform_ass(orig_ass, inner_texts)
    new_ass_texts = ass_texts(new_ass)
    new_timing_texts = [t["text"] for u in new_wo["units"] for t in (u.get("subtitleTimings") or [])]
    if new_ass_texts != new_timing_texts:
        raise RuntimeError(f"seg{seg}: 更新后的 ASS 与 subtitleTimings 不一一对应")
    if n_wrapped + n_already != counts["inner"]:
        raise RuntimeError(f"seg{seg}: 括号行数（新 {n_wrapped} + 已 {n_already}） != inner {counts['inner']}")
    if n_wrapped == 0:
        print(f"SKIP seg{seg}: 本段 {n_already} 条独白都已带括号，无需重烧")
        return {
            "segment": int(seg), "chapter": CHAPTER, "skipped": True,
            "innerTotal": len(inner_texts), "innerWrapped": 0, "innerAlready": n_already,
            "counts": counts, "assDialogues": len(new_ass_texts),
        }

    scratch = BUILD / f"seg{seg}"
    if scratch.exists():
        shutil.rmtree(scratch)
    scratch.mkdir(parents=True)
    ass_name = f"ch{CHAPTER}_seg{seg}_15s.ass"
    (scratch / ass_name).write_text(new_ass, encoding="utf-8", newline="\n")
    write_json(scratch / "new_workorder_base.json", new_wo)
    cand = scratch / f"ch{CHAPTER}_seg{seg}_15s.mp4"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(orig_concat), "-i", str(orig_mp4),
        "-map", "0:v:0", "-map", "1:a:0", "-vf", f"ass={ass_name}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-r", "24", "-t", "15", "-c:a", "copy", "-movflags", "+faststart", str(cand),
    ], cwd=scratch)
    meta = verify_candidate(cand, orig_mp4, len(new_ass_texts))

    # 逐条字幕中点 QA 预览（全部放 build，不都写入资产目录）
    pv = scratch / "previews"
    pv.mkdir(parents=True)
    timings = [t for u in new_wo["units"] for t in (u.get("subtitleTimings") or []) if t.get("text")]
    for i, t in enumerate(timings, 1):
        mid = max(0.05, min(14.95, round((float(t["start"]) + float(t["end"])) / 2, 3)))
        extract_frame(cand, mid, pv / f"ch{CHAPTER}_seg{seg}_15s_preview_s{i}.png")
    for u in new_wo["units"]:
        k = int(u["id"][1:])
        ts = u.get("subtitleTimings") or []
        inner_texts_u = {d["text"] for d in (u.get("dialogues") or []) if d.get("kind") == "inner"}
        inner = [t for t in ts if unwrap(t.get("text") or "") in inner_texts_u and inner_texts_u]
        use = inner or ts
        if use:
            t = (float(use[0]["start"]) + float(use[-1]["end"])) / 2
        else:
            t = 5 * (k - 1) + 1.5
        t = max(0.2, min(14.6, round(t, 2)))
        extract_frame(cand, t, pv / f"ch{CHAPTER}_seg{seg}_15s_preview_u{k}.png")
    shutil.copyfile(pv / f"ch{CHAPTER}_seg{seg}_15s_preview_u1.png", pv / f"ch{CHAPTER}_seg{seg}_15s_preview.png")

    # 交付目录已有预览名：一律重抽；seg01 的 _preview_s1..s5 也属已有交付预览。
    old_names = existing_asset_previews(seg)
    chosen = [n for n in sorted(p.name for p in pv.glob("*.png")) if n in old_names]
    missing = sorted(n for n in old_names if not (pv / n).exists())
    if missing:
        raise RuntimeError(f"seg{seg}: 有旧预览名无法重抽: {missing}")

    result = {
        "segment": int(seg), "chapter": CHAPTER,
        "innerTotal": len(inner_texts),
        "innerWrapped": n_wrapped,
        "innerAlready": n_already,
        "counts": counts,
        "assDialogues": len(new_ass_texts),
        "candidate": str(cand.relative_to(ROOT)).replace("\\", "/"),
        "candidateSha256": sha256_file(cand),
        "meta": meta,
        "assetPreviewNames": chosen,
        "baseline": {
            "woSha256": sha256_file(wo_path(seg)),
            "assSha256": sha256_file(ass_path(seg)),
            "mp4Sha256": sha256_file(orig_mp4),
            "assSha256Text": hashlib.sha256(orig_ass.encode("utf-8")).hexdigest(),
        },
    }
    return result


def save_results(results: list[dict]):
    write_json(BUILD / "results.json", results)


def build_all(only: list[str] | None = None) -> list[dict]:
    BUILD.mkdir(parents=True, exist_ok=True)
    if only:
        segs = [f"{int(x):02d}" for x in only]
        bad = [s for s in segs if s not in SEGS]
        if bad:
            raise SystemExit(f"章 {CHAPTER} 没有这些段: {bad}")
    else:
        segs = list(SEGS)
    results = []
    for seg in segs:
        r = build_seg(seg)
        if r.get("skipped"):
            continue
        results.append(r)
        m = r["meta"]
        print(f"BUILT seg{seg}: 本次加括号 {r['innerWrapped']}（原有 {r['innerAlready']}，共 {r['innerTotal']} 条独白）; {m['assDialogues']} ASS lines; {m['duration']:.3f}s {m['width']}x{m['height']} {m['fps']} {m['audio']}; {m['oldSizeBytes']} -> {m['sizeBytes']} B; audio {m['audioStreamSha256'][:12]}")
    if not only:
        save_results(results)
    if not results:
        print("NOTHING TO DO: 全部 kind=inner 字幕已带全角括号。")
    return results


def pending_segment_numbers() -> list[int]:
    """当前还有未带括号独白的段号（升序）。"""
    pending = []
    for seg in SEGS:
        wo = read_json(wo_path(seg))
        todo = False
        for u in wo["units"]:
            inner_set = {d["text"] for d in (u.get("dialogues") or []) if d.get("kind") == "inner"}
            for t in (u.get("subtitleTimings") or []):
                if inner_set and unwrap(t.get("text") or "") in inner_set and not is_wrapped(t.get("text") or ""):
                    todo = True
                    break
            if todo:
                break
        if todo:
            pending.append(int(seg))
    return pending


def results_fresh() -> list[dict] | None:
    p = BUILD / "results.json"
    if not p.exists():
        return None
    results = read_json(p)
    if any(r.get("chapter") != CHAPTER for r in results):
        return None
    if sorted(int(r.get("segment")) for r in results) != pending_segment_numbers():
        return None
    for r in results:
        seg = f"{r['segment']:02d}"
        b = r.get("baseline", {})
        if not r.get("candidate") or not Path(ROOT / r["candidate"]).exists():
            return None
        if sha256_file(wo_path(seg)) != b.get("woSha256"):
            return None
        if sha256_file(ass_path(seg)) != b.get("assSha256"):
            return None
        if sha256_file(mp4_path(seg)) != b.get("mp4Sha256"):
            return None
    return results


def backup_one(seg: str):
    paths = [mp4_path(seg), ass_path(seg), wo_path(seg)]
    paths += list(OUT.glob(f"ch{CHAPTER}_seg{seg}_15s_preview*.png"))
    sidecar = XLDIR / f"seg{seg}" / "subtitle-timings.json"
    if sidecar.exists():
        paths.append(sidecar)
    for src in paths:
        rel = src.relative_to(ROOT)
        dst = BACKUP / rel
        if dst.exists():
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)


def apply_all() -> list[dict]:
    if BACKUP.exists():
        raise SystemExit(f"备份目录已存在，说明之前可能已应用过：{BACKUP}。如状态不对先 --restore；要重建请人工确认后移走备份。")
    results = results_fresh()
    if results is None:
        results = build_all()
    if not results:
        print("NOTHING TO DO: 当前章没有待补括号的 kind=inner 字幕。")
        return []

    # 所有原件先留档，再替换。
    for r in results:
        seg = f"{r['segment']:02d}"
        backup_one(seg)
    ts = utc_now()
    for r in results:
        seg = f"{r['segment']:02d}"
        scratch = BUILD / f"seg{seg}"
        new_wo = read_json(scratch / "new_workorder_base.json")
        new_wo["updatedAt"] = ts
        orphans = [t for u in new_wo["units"] for t in (u.get("subtitleTimings") or []) if t.get("speaker") == "字幕"]
        detail = (
            f"仅字幕重烧（$0，不重新生成）：本段新增 {r['innerWrapped']} 条 kind=inner 内心独白字幕加全角圆括号"
            f"（原有 {r['innerAlready']} 条已带括号未重复，本段独白共 {r['innerTotal']} 条）；同段对白/手机消息/旧旁白原样不加，"
            f"dialogues 原文、prompt、clips、首帧、音频、costUsd、attempts 未动。"
            f"从 data/xl/ch{CHAPTER}/seg{seg}/concat.mp4 取无字幕视频 + 旧成片 AAC 直拷（-c:a copy，音轨流 SHA-256 同旧成片）重烧；"
            f"{r['meta']['duration']:.3f}s / {r['meta']['width']}x{r['meta']['height']} / 24fps / h264 + aac；"
            f"ASS {r['assDialogues']} 条；workorder.subtitle/subtitleTimings[].text、ASS、成片、预览已更新。"
        )
        if orphans:
            detail += f" 注：本段仍有 {len(orphans)} 条旧『字幕』旁白不是角色内心独白，保持原样未加括号。"
        chk = next((c for c in new_wo.get("checks", []) if c.get("id") == CHECK_ID), None)
        if chk is None:
            new_wo.setdefault("checks", []).append(
                {"id": CHECK_ID, "gate": "xl-stitch", "at": ts, "status": "pass", "detail": detail}
            )
        else:
            chk.update({"at": ts, "status": "pass", "detail": detail})
        write_json(scratch / "new_workorder_applied.json", new_wo)

        shutil.copyfile(scratch / f"ch{CHAPTER}_seg{seg}_15s.ass", ass_path(seg))
        shutil.copyfile(scratch / f"ch{CHAPTER}_seg{seg}_15s.mp4", mp4_path(seg))
        for name in r["assetPreviewNames"]:
            shutil.copyfile(scratch / "previews" / name, OUT / name)
        write_json(wo_path(seg), new_wo)
        sidecar = XLDIR / f"seg{seg}" / "subtitle-timings.json"
        if sidecar.exists():
            flat = [copy.deepcopy(t) for u in new_wo["units"] for t in (u.get("subtitleTimings") or [])]
            write_json(sidecar, flat)
        print(f"APPLIED seg{seg}: {r['innerWrapped']} inner subtitles wrapped; audio untouched")
    return results


def check_all() -> list[dict]:
    """逐段核：只允许 subtitle 和 subtitleTimings[].text 变化；音轨流 hash 与备份一致；ASS 文本等于 timings。"""
    errors = []
    checked = []
    for seg in SEGS:
        bp = BACKUP / f"data/workorders/ch{CHAPTER}_seg{seg}.json"
        if not bp.exists():
            cur_wo = read_json(wo_path(seg))
            if original_inner_texts(cur_wo):
                errors.append(f"seg{seg}: 有 kind=inner 但缺 workorder 备份（未应用或备份丢失）")
            continue
        old = read_json(bp)
        cur = read_json(wo_path(seg))
        try:
            # 允许的差异：updatedAt、新增/更新的 CHECK_ID check；其余必须等于旧单。
            a = copy.deepcopy(cur)
            b = copy.deepcopy(old)
            a["updatedAt"] = b["updatedAt"]
            a["checks"] = [c for c in a.get("checks", []) if c.get("id") != CHECK_ID]
            b["checks"] = [c for c in b.get("checks", []) if c.get("id") != CHECK_ID]
            if not any(c.get("id") == CHECK_ID and c.get("status") == "pass" for c in cur.get("checks", [])):
                errors.append(f"seg{seg}: 缺新的 xl-stitch 检查记录")
            # 逐条检查
            n_inner = 0
            newly = 0
            for uo, un in zip(old["units"], cur["units"]):
                inner_set = {d["text"] for d in (un.get("dialogues") or []) if d.get("kind") == "inner"}
                old_ts = uo.get("subtitleTimings") or []
                new_ts = un.get("subtitleTimings") or []
                if len(old_ts) != len(new_ts):
                    errors.append(f"seg{seg} {un['id']}: timing 数变化")
                    continue
                for to, tn in zip(old_ts, new_ts):
                    if tn.get("speaker") != to.get("speaker") or tn.get("start") != to.get("start") or tn.get("end") != to.get("end"):
                        errors.append(f"seg{seg} {un['id']}: timing/speaker 被改")
                    base = unwrap(to.get("text") or "")
                    is_inner = bool(inner_set) and base in inner_set
                    want = wrap(base) if is_inner else to["text"]
                    if tn.get("text") != want:
                        errors.append(f"seg{seg} {un['id']}: text 不符合预期 {tn.get('text')!r} != {want!r}")
                    if is_inner:
                        n_inner += 1
                        if not is_wrapped(to.get("text") or ""):
                            newly += 1
                for d in [d for d in un["dialogues"] if d.get("kind") == "inner"]:
                    if is_wrapped(d.get("text", "")):
                        errors.append(f"seg{seg} {un['id']}: dialogues.inner 原文被加括号")
                    if f"（{d['text']}）" not in (un.get("subtitle") or ""):
                        errors.append(f"seg{seg} {un['id']}: subtitle 缺内心独白括号")
                # 归一回允许改的两个字段后，unit 其余字段必须与旧单深等。
                au = copy.deepcopy(un)
                au["subtitle"] = uo.get("subtitle")
                au["subtitleTimings"] = copy.deepcopy(old_ts)
                if au != uo:
                    errors.append(f"seg{seg} {un['id']}: 除 subtitle/timings.text 外有额外变化")
            if n_inner == 0:
                errors.append(f"seg{seg}: 有备份但没有 inner 行?")
            # units 内的允许差异已逐条核过；顶层除 updatedAt/check/units 外必须与旧单深等。
            a["units"] = b["units"]
            if a != b:
                errors.append(f"seg{seg}: workorder 顶层除允许字段外有额外变化")
            # ASS 与 timings 逐条相等
            ass = ass_path(seg).read_text(encoding="utf-8-sig")
            ct = ass_texts(ass)
            tt = [t["text"] for u in cur["units"] for t in (u.get("subtitleTimings") or [])]
            if ct != tt:
                errors.append(f"seg{seg}: ASS 文本和 workorder timings 不一致")
            if sum(1 for x in ct if is_wrapped(x)) < n_inner:
                errors.append(f"seg{seg}: ASS 带括号行数少于 inner 行数")
            # 成片规格 + 音频流 hash 与备份一致
            pr = probe(mp4_path(seg))
            fmt = pr.get("format", {})
            v = next((s for s in pr.get("streams", []) if s.get("codec_type") == "video"), {})
            au = next((s for s in pr.get("streams", []) if s.get("codec_type") == "audio"), {})
            dur = float(fmt.get("duration", 0))
            if abs(dur - 15) > 0.05 or (v.get("width"), v.get("height")) != (854, 480) or v.get("r_frame_rate") != "24/1" or v.get("codec_name") != "h264" or au.get("codec_name") != "aac":
                errors.append(f"seg{seg}: 成片规格不符")
            oldmp4 = BACKUP / f"assets/renders/ch{CHAPTER}/ch{CHAPTER}_seg{seg}_15s.mp4"
            if audio_stream_hash(mp4_path(seg)) != audio_stream_hash(oldmp4):
                errors.append(f"seg{seg}: 音频流 hash 与旧成片不同")
            if sha256_file(mp4_path(seg)) == sha256_file(oldmp4):
                errors.append(f"seg{seg}: 成片文件没变化")
            checked.append({
                "segment": seg, "innerTotal": n_inner, "innerWrapped": newly,
                "innerAlready": n_inner - newly, "assDialogues": len(ct),
                "duration": round(dur, 3), "sizeBytes": mp4_path(seg).stat().st_size,
                "audioStreamSha256": audio_stream_hash(mp4_path(seg)),
            })
        except Exception as e:
            errors.append(f"seg{seg}: {type(e).__name__}: {e}")
    if errors:
        print("CHECK FAILED:")
        for e in errors:
            print("  -", e)
        raise SystemExit(1)
    return checked


def make_contact_sheet(checked: list[dict]):
    """把每条带括号独白字幕中点帧的下方字幕条拼成 QA 图（只供人工检查）。"""
    from PIL import Image, ImageDraw
    QA.mkdir(parents=True, exist_ok=True)
    strips = []
    for r in checked:
        seg = r["segment"] if isinstance(r["segment"], str) else f"{r['segment']:02d}"
        wo = read_json(wo_path(seg))
        pv = BUILD / f"seg{seg}" / "previews"
        flat = []
        for u in wo["units"]:
            for t in (u.get("subtitleTimings") or []):
                if t.get("text"):
                    flat.append((u, t))
        for i, (u, t) in enumerate(flat, 1):
            inner_set = {d["text"] for d in (u.get("dialogues") or []) if d.get("kind") == "inner"}
            if not (inner_set and unwrap(t["text"]) in inner_set and is_wrapped(t["text"])):
                continue
            img = Image.open(pv / f"ch{CHAPTER}_seg{seg}_15s_preview_s{i}.png").convert("RGB")
            # 字幕在底部，截下部字幕区域，便于看括号/安全区/裁切。
            crop = img.crop((0, 400, 854, 480))
            strips.append((f"{seg} {u['id']} {t['text']}", crop))
    per = 14
    for part in range((len(strips) + per - 1) // per):
        chunk = strips[part * per:(part + 1) * per]
        h = len(chunk) * 84 + 8
        sheet = Image.new("RGB", (854, h), (30, 30, 30))
        d = ImageDraw.Draw(sheet)
        for j, (label, crop) in enumerate(chunk):
            y = j * 84 + 2
            sheet.paste(crop, (0, y))
            d.rectangle((0, y, 853, y + 80), outline=(80, 80, 80))
        out = QA / f"ch{CHAPTER}_inner_parens_sheet_{part + 1}.png"
        sheet.save(out)
        print("QA SHEET", out)


def _rel(p: Path) -> str:
    try:
        return p.resolve().relative_to(ROOT.resolve()).as_posix()
    except Exception:
        return str(p)


def render_report(results: list[dict]) -> str:
    now = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S %z")
    total_inner = sum(r["innerTotal"] for r in results)
    total_new = sum(r["innerWrapped"] for r in results)
    total_already = sum(r["innerAlready"] for r in results)
    total_ass = sum(r["assDialogues"] for r in results)
    c = Counter()
    for r in results:
        c.update(r["counts"])
    orphans = []
    for r in results:
        seg = f"{r['segment']:02d}"
        wo = read_json(wo_path(seg))
        for u in wo["units"]:
            for t in (u.get("subtitleTimings") or []):
                if t.get("speaker") == "字幕":
                    orphans.append(f"seg{seg} {u['id']}「{t['text']}」")
    work_rel = _rel(WORK)
    backup_rel = _rel(BACKUP)
    lines = [
        f"# 第{CHAPTER}章 · 内心独白字幕加全角括号（批量重烧）",
        "",
        f"- 执行时间：{now}",
        "- 触发：旧章内心独白字幕要和角色台词区分——内心独白字幕整行加全角圆括号，对白与手机消息不加括号。",
        "- 做法：只认 `dialogues[].kind == \"inner\"`（`subtitleTimings[].text` 的原文与它相等）；整行加全角括号，原标点/引号/破折号保留在括号内，例如 `（但我的心跳不听话。）`。已带括号的行原样跳过，不重复加。",
        "- 只改字幕文本载体：`units[].subtitle`、`units[].subtitleTimings[].text`、`.ass`、重烧后的 15s 成片、预览。**没有改** `dialogues[].text`、`prompt`、首帧、clips、音频、`attempts[]`、`costUsd`、`stage`、`next`、`route`。",
        "- 费用 **$0**：没有调用任何生成模型；`attempts[]` 不变。旧成片 AAC 音轨 `-c:a copy` 原样直拷，逐段 audio stream SHA-256 与旧成片一致。",
        f"- 画源：`data/xl/ch{CHAPTER}/segNN/concat.mp4`（未烧字幕的三段拼接源）。",
        "- 成片规格：15.000s / 854×480 / 24fps / h264 yuv420p + AAC 48kHz 2ch。",
        f"- 范围：第{CHAPTER}章本次 **{len(results)}** 段有改动；本批涉及内心独白 **{total_inner}** 条，本次新加括号 **{total_new}** 条，原有括号（跳过）**{total_already}** 条。原 counts：对白 {c['spoken']} 条、手机消息 {c['message']} 条、旧「字幕」旁白 {c['orphan_narration']} 条。`subtitle` 多行 unit 只包内心独白行，其他行原样。",
        "- 未改 `params.subtitleConvention`：本技能只按 `kind:\"inner\"` 补字幕括号，不把旧单整体升级 v2、不改手机消息 kind。",
        "",
        "## 逐段核对",
        "",
        "| 段 | 本次新加括号 | 原有括号 | 本段独白合计 | ASS 行数 | 时长 | 成片大小 旧→新 (B) | 音轨流 SHA-256(前12) | 重抽预览 |",
        "|---|---:|---:|---:|---:|---:|---:|---|---|",
    ]
    for r in results:
        m = r["meta"]
        lines.append(
            f"| {r['segment']:02d} | {r['innerWrapped']} | {r['innerAlready']} | {r['innerTotal']} | {r['assDialogues']} | {m['duration']:.3f}s | {m['oldSizeBytes']}→{m['sizeBytes']} | `{m['audioStreamSha256'][:12]}` | {len(r['assetPreviewNames'])} 张 |"
        )
    lines += [
        f"| **合计** | **{total_new}** | **{total_already}** | **{total_inner}** | **{total_ass}** | {len(results)}×15s | | | |",
        "",
        "## 验证",
        "",
        "- 逐段 `ffprobe`：时长/分辨率/帧率/编码/音轨全部符合上表。",
        "- 逐段 `audio_stream_hash(candidate) == audio_stream_hash(old final)`：AAC 音轨逐包未变（-c:a copy）。",
        "- 逐段解析 ASS：`Dialogue` 纯文本序列 == 更新后 `subtitleTimings[].text` 序列；ASS 带括号行数 == workorder inner 行数。",
        "- 逐段比对 workorder：除 `updatedAt`、新增 `checks[]` 记录、`subtitle`/`subtitleTimings[].text` 之外无任何差异；`dialogues` 原文、prompt、costUsd、attempts 全部未动。",
        f"- 重抽全部字幕中点 QA 帧：逐条看括号是否全角、是否在 854×480 安全区内、有无换行/裁切。各段交付预览在 `assets/renders/ch{CHAPTER}/`；对照拼图在 `{work_rel}/qa/`。",
        f"- 脚本内置 `--check` 已通过；再跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs` 与 `verify-workorder.mjs` 全段复核（摘要存 `{work_rel}/verify-node-summary.txt` 可选）。",
        "",
    ]
    if orphans:
        lines += [
            "## 未改的非独白字幕（例外）",
            "",
            f"- **{len(orphans)} 条旧 `speaker:\"字幕\"` 第三人称旁白**不属于 `kind:\"inner\"`，本次不加括号、不改文本/配音（它们不是角色内心独白）：",
            "",
        ]
        lines += [f"- {x}" for x in orphans]
        lines += ["", "要让它们也变成角色内心独白，需另行确认改写文案与配音，不属于本技能。", ""]
    lines += [
        "## 留档 / 回滚",
        "",
        f"- 旧版按原相对路径备份在 `{backup_rel}/`（mp4 / ass / preview / workorder；有 `subtitle-timings.json` 的段也备份）。",
        f"- 脚本：`{SKILL_REL}`。",
        f"- 回滚：`python -X utf8 {SKILL_REL} --chapter {CHAPTER} --restore`（恢复备份并移除本次报告）。",
        f"- 中间候选与 QA：`{work_rel}/build/`、`{work_rel}/qa/`。",
        "",
    ]
    return "\n".join(lines)


def restore():
    if not BACKUP.exists():
        raise SystemExit("没有备份可恢复: " + str(BACKUP))
    n = 0
    for f in BACKUP.rglob("*"):
        if f.is_file():
            rel = f.relative_to(BACKUP)
            dst = ROOT / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, dst)
            n += 1
    if REPORT.exists():
        REPORT.unlink()
    print(f"RESTORED {n} files from {BACKUP}")


def main():
    ap = argparse.ArgumentParser(description="旧章 kind=inner 内心独白字幕批量加全角括号（只重烧字幕）")
    ap.add_argument("--chapter", type=int, required=True, help="章号 N（读 data/workorders/chN_segSS.json）")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--build", action="store_true", help="只生成候选到 work-dir，不动原交付")
    g.add_argument("--apply", action="store_true", help="先备份，再应用候选并内置核验写报告")
    g.add_argument("--check", action="store_true", help="只复核已应用状态")
    g.add_argument("--restore", action="store_true", help="从 backup-dir 恢复旧版")
    ap.add_argument("--only", default="", help="逗号分隔段号，仅 --build 调试用（--apply 必须全章一致）")
    ap.add_argument("--root", default=None, help="项目根；默认按技能文件位置推")
    ap.add_argument("--work-dir", default=None, help="候选/结果目录；默认 temp/xl-subtitle-parens/chN")
    ap.add_argument("--backup-dir", default=None, help="备份目录；默认 data/xl/chN/_backup_subtitle_v1")
    args = ap.parse_args()
    configure(args.chapter, args.root, args.work_dir, args.backup_dir)
    if args.restore:
        restore()
        return
    if args.build:
        only = [x.strip() for x in args.only.split(",") if x.strip()] if args.only else None
        build_all(only)
        return
    if args.apply:
        if args.only:
            raise SystemExit("--apply 不支持 --only，必须整章一致")
        results = apply_all()
        if not results:
            return
        checked = check_all()
        make_contact_sheet(checked)
        REPORT.write_text(render_report(results), encoding="utf-8", newline="\n")
        print("REPORT", REPORT)
        print(f"DONE {len(results)} segments; {sum(r['innerWrapped'] for r in results)} inner subtitles newly wrapped.")
        return
    if args.check:
        checked = check_all()
        make_contact_sheet(checked)
        print(f"CHECK OK: {len(checked)} segments; {sum(x['innerTotal'] for x in checked)} inner subtitles wrapped.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main()
