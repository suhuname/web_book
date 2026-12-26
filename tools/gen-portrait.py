#!/usr/bin/env python
"""定妆图生成（3:4 竖版）— 读 data/shots/portraits.json，调 model_video 的 ark_caller。

用法:
  python tools/gen-portrait.py linwan            # 生成单个角色
  python tools/gen-portrait.py xiannan dachujie  # 依次生成多个
  python tools/gen-portrait.py --list            # 列出登记表

约定:
  - 统一 3:4（默认 1380x1840，纯白背景、全身正面）
  - 有 ref_face 的角色走「角色参考」锁脸；没有就走文生图（新角色）
  - 输出到项目 role/ 目录，文件名取登记表里的 out
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTRY = os.path.join(ROOT, 'data', 'shots', 'portraits.json')
MODEL_VIDEO_SRC = os.environ.get('MODEL_VIDEO_SRC', r'E:\Project\model_video\src')


def load_registry():
    with open(REGISTRY, 'r', encoding='utf-8') as f:
        return json.load(f)


def main():
    args = [a for a in sys.argv[1:] if a.strip()]
    if not args or args[0] in ('-h', '--help'):
        print(__doc__)
        return 0
    reg = load_registry()
    if args[0] == '--list':
        for key, c in reg['characters'].items():
            print(f"{key:10s} {c['name']:8s} -> {c['out']}")
        return 0

    sys.path.insert(0, MODEL_VIDEO_SRC)
    import ark_caller as ark
    from PIL import Image

    size = reg.get('size', '1380x1840')
    out_dir = os.path.join(ROOT, reg.get('out_dir', 'role'))
    os.makedirs(out_dir, exist_ok=True)

    failed = []
    for key in args:
        c = reg['characters'].get(key)
        if not c:
            print(f'! 登记表里没有 {key}')
            failed.append(key)
            continue
        kwargs = dict(
            prompt=c['prompt'],
            size=size,
            n=1,
            save_dir=out_dir,
            name_tag=os.path.splitext(c['out'])[0],
            overwrite=True,
            max_pixels=None,
        )
        if c.get('ref_face'):
            ref = os.path.join(ROOT, c['ref_face'])
            if not os.path.exists(ref):
                print(f'! {key} 的面部参考图不存在: {ref}，退回文生图')
            else:
                kwargs.update(ref_image=[ref], ref_mode='character_reference',
                              ref_strength=c.get('ref_strength', 0.92))
        print(f'\n=== 生成 {c["name"]}（{size}）===')
        data = ark.generate_image(**kwargs)
        paths = (data or {}).get('local_paths') or []
        if not paths:
            print(f'! {key} 生成失败')
            failed.append(key)
            continue
        src = paths[0]
        final = os.path.join(out_dir, c['out'])
        if os.path.abspath(src) != os.path.abspath(final):
            os.replace(src, final)
        with Image.open(final) as im:
            ratio = im.width / im.height
            ok = abs(ratio - 0.75) < 0.01
            print(f'已保存 {final}  {im.width}x{im.height}  3:4 {"✓" if ok else "✗"}')
        if not ok:
            failed.append(key)

    if failed:
        print('\n未达标: ' + ', '.join(failed))
        return 1
    print('\n全部完成。下一步：把 role/ 里的图登记到 assets/manifest.json')
    return 0


if __name__ == '__main__':
    sys.exit(main())
