# -*- coding: utf-8 -*-
"""xl-flow-run 本地语音抽检/转写（不联网、不收费）。
用法: python flow_audio.py --mode stt|vad --jobs jobs.json --out out.json
jobs: [{"key":"ch14_seg07:u1","wav":"C:/..."}]
stt=词级时间戳（无 initial_prompt，避免静音复读提示词）；vad=Silero VAD 过滤复听（faster-whisper 内置，不额外装包）。
"""
import argparse
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")


def find_model():
    env = os.environ.get("XL_WHISPER_MODEL")
    if env:
        return env
    hub = Path(os.path.expanduser("~")) / ".cache/huggingface/hub"
    for name in ("models--Systran--faster-whisper-small", "models--Systran--faster-whisper-medium"):
        root = hub / name / "snapshots"
        if root.exists():
            snaps = sorted([p for p in root.iterdir() if p.is_dir()], key=lambda p: p.stat().st_mtime, reverse=True)
            if snaps:
                return str(snaps[0])
    return "small"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["stt", "vad"], required=True)
    ap.add_argument("--jobs", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    here = Path(args.jobs).resolve()
    jobs = json.loads(here.read_text(encoding="utf-8-sig"))
    out_path = Path(args.out)
    out = json.loads(out_path.read_text(encoding="utf-8-sig")) if out_path.exists() else {}
    from faster_whisper import WhisperModel

    model = WhisperModel(find_model(), device="cpu", compute_type="int8", cpu_threads=8)
    for job in jobs:
        key = job["key"]
        wav = job["wav"]
        segs_iter, info = model.transcribe(
            wav,
            language="zh",
            beam_size=5,
            best_of=5,
            word_timestamps=(args.mode == "stt"),
            vad_filter=(args.mode == "vad"),
            condition_on_previous_text=False,
        )
        segs = []
        for s in segs_iter:
            row = {
                "start": round(float(s.start), 3),
                "end": round(float(s.end), 3),
                "text": s.text.strip(),
                "avg_logprob": round(float(s.avg_logprob), 3),
                "no_speech_prob": round(float(s.no_speech_prob), 3),
            }
            if args.mode == "stt":
                row["words"] = [
                    {"start": round(float(w.start), 3), "end": round(float(w.end), 3), "word": w.word}
                    for w in (s.words or [])
                ]
            segs.append(row)
        out[key] = {
            "mode": args.mode,
            "language": info.language,
            "language_probability": round(float(info.language_probability), 3),
            "duration": round(float(info.duration), 3),
            "segments": segs,
        }
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{args.mode.upper()} {key} segs={len(segs)}", flush=True)


if __name__ == "__main__":
    main()
