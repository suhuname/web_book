# assets 目录规范

> 所有「付钱生成视频之前」的素材都放这里。目录结构、命名规则一旦定下**不再改**——视频模型靠的是同一批参考图，改名等于换人。

## 目录结构

```text
assets/
├── manifest.json          # 素材总账：图片编号 → 角色/服装/锁定图、场景定场图、道具、统一风格与负向词
├── luts/
│   └── lut_reference.png  # 全片调色基准（一张，所有场景对照它）
├── characters/
│   └── <slug>/            # 拼音，如 linwan / gushen / suman
│       ├── lock_face.jpg              # 面部基准（定妆基准）
│       ├── lock_full.jpg              # 全身
│       ├── lock_full_<variant>.jpg    # 某套服装的全身（文艺/职场/牛仔/运动…）
│       ├── lock_side.jpg              # 侧 3/4（补齐后加）
│       ├── lock_back.jpg              # 背面（背影镜头用）
│       └── lock_expr<1-3>.jpg         # 表情（补齐后加）
├── scenes/
│   └── <slug>/            # 如 chuzuwu / xilan / laoxiguan / changfendian / guangzhouta
│       └── establish_<n>.png          # 定场图：无人物、广角、单向光
├── props/
│   └── <slug>.png         # 纸箱 / 工卡 / 帆布包 / 速写本 / 单反 / 肠粉碟 …
└── keyframes/
    └── ch<N>/
        ├── s01_u1_f.png   # 首帧
        └── s01_u1_l.png   # 尾帧（不要求首尾帧的单元可缺）
```

另有两个生成目录（同属 assets）：

- `assets/role/`：定妆图（3:4、1380×1840），由 `tools/gen-portrait.py` 产出
- `assets/renders/ch<N>/`：成片与原始单元（`raw/s01_u1.mp4` → `ch5_seg01_15s.mp4`）

## 命名规则

| 类型 | 规则 | 例 |
|---|---|---|
| 角色目录 | 姓名全拼，小写 | `linwan` |
| 锁定图 | `lock_<view>[_<variant>].<ext>`，view = face/full/side/back/expr | `lock_full_literary.jpg` |
| 变体名 | 与 `write-book-storyboard` 的服装方案对应（如 文艺/职场/牛仔/运动） | `lock_full_office.jpg` |
| 场景目录 | 场景名全拼 | `laoxiguan` |
| 定场图 | `establish_<n>.png`，n 从 1 开始 | `establish_1.png` |
| 关键帧 | `s<段号两位>_u<单元号>_f/l.png` | `s05_u2_f.png` |

## 三条纪律

1. **入库即冻结**：锁定图选定后不再重做、不再改名。需要新服装＝新 variant，不覆盖旧的。
2. **一图一事**：定场图里不放人物，人物图里不放场景；混在一起的图会让模型在视频里"粘"住背景。
3. **文字不进图**：Logo、招牌、字幕、"人间星火"命名框一律后期贴，生成图里出现文字＝废图。

## 素材登记

生成完一张，立刻在 `manifest.json` 对应条目里登记路径；没登记＝没做。`node tools/check-assets.js ch5` 会按 manifest 查全不全。

## 当前已入库（2026-11-17）

从既有角色库 `E:/Project/model_video/role` 冻结入库 17 张：林晚（面部 + 文艺/职场/牛仔/运动四套全身）、顾深、苏漫、沈瑶、周明、程昱、顾母（各面部 + 全身）。

**第五章定妆图（3:4，1380×1840，纯白底全身正面）** 生成在 `assets/role/` 目录，并登记进 manifest：

| 图片 | 角色 | 文件 |
|---|---|---|
| 图片1 | 林晚（采风 H：白 T＋米色亚麻衬衫＋帆布包） | `assets/role/林晚_全身_采风.png` |
| 图片10 | 西安男生（浅灰连帽卫衣＋大双肩包＋单反） | `assets/role/西安男生_全身.png` |
| 图片11 | 肠粉店大姐（枣红围裙＋深蓝碎花＋盘发） | `assets/role/肠粉店大姐_全身.png` |

仍缺：场景定场图（出租屋/老西关/肠粉店/广州塔）、LUT 基准图、全部关键帧。

> `assets/role/` 是**定妆图生成目录**（可读、可换），`assets/characters/` 是**冻结副本**（只读）。要改形象＝新 variant，不动已冻结的图。
