#!/usr/bin/env python
"""把一段分镜的原始镜头剪齐、拼成一条成片（片段级）。

用法:
  python tools/stitch-segment.py assets/renders/ch5/raw --out assets/renders/ch5/ch5_seg01_15s.mp4 --per-clip 3

说明:
  - 按文件名排序，每条裁到 --per-clip 秒（MiniMax H3 最短 4s，3s 单元靠裁）
  - 有音轨就一起拼，没音轨只拼画面
  - 结束后用 ffprobe 复核总时长，误差 >0.1s 报错
"""
import argparse
import glob
import json
import os
import shutil
import subprocess
import sys


def find_bin(name):
    env = os.environ.get('FFMPEG_BIN')
    if env:
        cand = os.path.join(env, name + ('.exe' if os.name == 'nt' else ''))
        if os.path.exists(cand):
            return cand
    p = shutil.which(name)
    if p:
        return p
    for root in (r'E:\FFmpeg', os.path.expanduser('~\\AppData\\Local\\Microsoft\\WinGet\\Packages')):
        hits = glob.glob(os.path.join(root, '**', name + '.exe'), recursive=True)
        if hits:
            return hits[0]
    raise SystemExit('找不到 ' + name + '，请设 FFMPEG_BIN 指向 bin 目录')


def probe(path, ffprobe):
    out = subprocess.run(
        [ffprobe, '-v', 'error', '-show_entries', 'format=duration:stream=codec_type',
         '-of', 'json', path],
        capture_output=True, text=True, check=True).stdout
    data = json.loads(out)
    dur = float(data.get('format', {}).get('duration', 0) or 0)
    has_audio = any(s.get('codec_type') == 'audio' for s in data.get('streams', []))
    return dur, has_audio


def main():
    ap = argparse.ArgumentParser(description='片段拼接（裁齐 + concat）')
    ap.add_argument('raw_dir', help='原始镜头目录（按文件名排序）')
    ap.add_argument('--out', required=True, help='输出 mp4 路径')
    ap.add_argument('--per-clip', type=float, default=3.0, help='每条保留秒数，默认 3')
    ap.add_argument('--durations', default=None, help='按顺序指定每条秒数，如 3,3,6,3（优先于 --per-clip）')
    ap.add_argument('--pattern', default='*.mp4', help='只取匹配的文件名，如 s02_*.mp4')
    ap.add_argument('--crf', type=int, default=18)
    args = ap.parse_args()

    clips = sorted(glob.glob(os.path.join(args.raw_dir, args.pattern)))
    if not clips:
        raise SystemExit(f'目录里没有匹配 {args.pattern} 的文件: ' + args.raw_dir)

    ffmpeg = find_bin('ffmpeg')
    ffprobe = find_bin('ffprobe')

    if args.durations:
        cuts = [float(x) for x in args.durations.split(',') if x.strip()]
        if len(cuts) != len(clips):
            raise SystemExit(f'--durations 给了 {len(cuts)} 个，但目录里有 {len(clips)} 条')
    else:
        cuts = [args.per_clip] * len(clips)

    durs = [probe(c, ffprobe) for c in clips]
    for c, (d, _), cut in zip(clips, durs, cuts):
        if d < cut:
            raise SystemExit(f'{os.path.basename(c)} 只有 {d:.2f}s，不够裁到 {cut}s')
    with_audio = all(a for _, a in durs)

    cmd = [ffmpeg, '-y', '-v', 'error']
    for c in clips:
        cmd += ['-i', c]

    n = len(clips)
    fc = ''
    for i in range(n):
        fc += f'[{i}:v]trim=0:{cuts[i]},setpts=PTS-STARTPTS[v{i}];'
        if with_audio:
            fc += f'[{i}:a]atrim=0:{cuts[i]},asetpts=PTS-STARTPTS[a{i}];'
    if with_audio:
        fc += ''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]'
    else:
        fc += ''.join(f'[v{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0[v]'

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    cmd += ['-filter_complex', fc, '-map', '[v]']
    if with_audio:
        cmd += ['-map', '[a]', '-c:a', 'aac', '-b:a', '192k']
    cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', str(args.crf), '-movflags', '+faststart', args.out]

    subprocess.run(cmd, check=True)

    total, _ = probe(args.out, ffprobe)
    expect = sum(cuts)
    print(f'拼接完成：{args.out}')
    print(f'  镜头 {n} 条 ({cuts}) = 期望 {expect:.2f}s｜实际 {total:.2f}s｜音频 {"有" if with_audio else "无"}')
    if abs(total - expect) > 0.1:
        print('  ! 时长与期望偏差超过 0.1s，请检查源片段')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
