#!/usr/bin/env python
"""按「一段一条 15 秒」出片：分镜原文 + 视觉基调 + 定妆图参考，交给模型发挥。

用法:
  python tools/gen-segment-video.py ch5 --seg 5 --dry-run
  python tools/gen-segment-video.py ch5 --seg 5
  python tools/gen-segment-video.py ch5 --all --budget 40

与旧流程的区别:
  - 不拆 3–6 秒单元、不做首帧/尾帧
  - 一条 15 秒，提示词就是分镜里的五段式原文（含台词）
  - 角色一致性靠 manifest 里的定妆图（reference_image），其余交给模型
"""
import argparse
import json
import os
import re
import sys

ROOT = r'E:\Project\web_book_new'
VIDEO_GEN = r'E:\Project\video_gen'
sys.path.insert(0, os.path.join(VIDEO_GEN, 'src'))

import minimax_caller as caller  # noqa: E402


def parse_storyboard(path):
    md = open(path, encoding='utf-8').read()
    # 视觉基调
    tone = []
    sec = md.split('## 二、视觉基调')[1].split('\n## ')[0]
    for line in sec.splitlines():
        line = line.strip()
        if line.startswith('- **'):
            tone.append(re.sub(r'\*\*', '', line[2:]).strip())
    # 片段
    segs = {}
    for m in re.finditer(r'^###\s*片段\s*(\d+)[｜|]\s*([^\n（(]*)[（(][^）)]*[）)]\s*\n([\s\S]*?)(?=^###\s*片段|^##\s)', md, re.M):
        seg = int(m.group(1))
        title = m.group(2).strip()
        block = re.search(r'```text\n([\s\S]*?)```', m.group(3))
        if not block:
            continue
        segs[seg] = {'title': title, 'prompt': block.group(1).replace('\n', '').strip()}
    return tone, segs


def load_manifest():
    return json.load(open(os.path.join(ROOT, 'assets', 'manifest.json'), encoding='utf-8'))


VARIANT_HINTS = {
    '运动': ['运动', '登山', '徒步', '跑步', '跑五公里', '山', '石阶'],
    '夜间办公': ['夜', '深夜', '加班', '办公室'],
    '采风': ['采风', '周末', '街', '巷'],
    '入职': ['入职', '会议', '公司'],
}


def pick_lock(c, prompt):
    """按提示词里的场景词选服装版本（运动/夜间办公/采风…），选不到就用第一张全身图。"""
    locks = [l for l in (c.get('locks') or []) if l.get('file', '').startswith('assets/role/')]
    if not locks:
        locks = [l for l in (c.get('locks') or []) if l.get('view') == 'full'] or (c.get('locks') or [])
    if not locks:
        return None
    best, best_score = locks[0], 0
    for l in locks:
        variant = l.get('variant') or ''
        score = 0
        for key, words in VARIANT_HINTS.items():
            if key and key in variant:
                score = sum(1 for w in words if w in prompt)
        if score > best_score:
            best, best_score = l, score
    return best.get('file')


def resolve_refs(image_ids, manifest, prompt=''):
    """图片N → 定妆图路径（优先 assets/role 的 3:4 全身图，按场景选服装版本）。"""
    out, missing = [], []
    for cid in image_ids:
        c = (manifest.get('characters') or {}).get(str(cid))
        if not c:
            missing.append(cid)
            continue
        rel = pick_lock(c, prompt)
        path = os.path.join(ROOT, rel) if rel else None
        if path and os.path.exists(path):
            out.append(path)
        else:
            missing.append(cid)
    # 去重保序
    seen, uniq = set(), []
    for p in out:
        if p not in seen:
            seen.add(p)
            uniq.append(p)
    return uniq, missing


def extract_sound(prompt):
    m = re.search(r'音效[：:](.*)$', prompt)
    return m.group(1).strip('。 ') if m else '自然环境声，与画面动作对应'


def build_prompt(tone, seg_prompt):
    tone_text = '；'.join(t.replace('**', '') for t in tone)
    # 字幕不进生成：模型会把字幕文字直接烧进画面（实测）
    body = re.sub(r'字幕(（[^）]*）)?："[^"]*"', '', seg_prompt)
    body = re.sub(r'音效[：:].*$', '', body).strip()
    body = re.sub(r'[；;]\s*$', '', body)
    sound = extract_sound(seg_prompt)
    return (
        f'integrated_multimodal_description: 统一视觉基调：{tone_text}。{body}\n'
        f'overall_soundscape: {sound}\n'
        f'non_diegetic_music: none'
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('chapter')  # ch5
    ap.add_argument('--seg', type=str, default=None, help='片段号，支持 5 / 3-19 / 3,5,7')
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--model', default='MiniMax-H3-Lite')
    ap.add_argument('--res', default='480P')
    ap.add_argument('--duration', type=int, default=15)
    ap.add_argument('--budget', type=float, default=30.0)
    ap.add_argument('--out-dir', default=None)
    ap.add_argument('--show-prompt', action='store_true')
    args = ap.parse_args()

    num = args.chapter.replace('ch', '')
    sb = os.path.join(ROOT, 'data', f'storyboard_ch{num}.md')
    tone, segs = parse_storyboard(sb)
    manifest = load_manifest()
    out_dir = args.out_dir or os.path.join(ROOT, 'assets', 'renders', f'ch{num}', 'by_segment')
    os.makedirs(out_dir, exist_ok=True)

    targets = []
    if args.all:
        targets = sorted(segs)
    elif args.seg:
        for part in str(args.seg).split(','):
            part = part.strip()
            if '-' in part:
                a, b = part.split('-', 1)
                targets.extend(range(int(a), int(b) + 1))
            elif part:
                targets.append(int(part))
        targets = [t for t in targets if t in segs]
    if not targets:
        print('要么 --seg N（可用 3-19 或 3,5,7），要么 --all')
        return 2

    spent = 0.0
    for seg in targets:
        info = segs[seg]
        ids = sorted({int(x) for x in re.findall(r'图片(\d+)', info['prompt'])})
        refs, missing = resolve_refs(ids, manifest, info['prompt'])
        prompt = build_prompt(tone, info['prompt'])
        est = caller.estimate_cost(model=args.model, resolution=args.res, duration=args.duration, image_count=len(refs))
        print(f'--- seg{seg:02d} {info["title"]} | 参考图 {len(refs)} 张 {missing if missing else ""} | 预计 ¥{est["total"]:.2f}')
        if args.show_prompt:
            print(prompt)
            print('refs:', refs)
        if spent + est['total'] > args.budget:
            print('  超出预算，停止')
            break
        result = caller.generate_video(
            prompt, reference_images=refs, model=args.model, resolution=args.res,
            duration=args.duration, ratio='16:9', out_name=f'ch{num}_seg{seg:02d}',
            out_dir=out_dir, max_cost=est['total'] + 0.01, dry_run=args.dry_run,
        )
        print('   ', result.get('status'), result.get('path') or '(dry-run)')
        if not args.dry_run:
            spent += result.get('cost', {}).get('total', 0) if isinstance(result.get('cost'), dict) else est['total']
    if not args.dry_run:
        print(f'合计花费 ¥{spent:.2f}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
