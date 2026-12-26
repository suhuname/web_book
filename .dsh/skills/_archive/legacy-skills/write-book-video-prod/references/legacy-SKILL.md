---
name: write-book-video-prod
description: 影视化出片制片 — 把《星落之城》的 15 秒分镜翻译成 AI 视频「生成单元」，用素材层 / 关键帧层 / 单元层 / 试拍四道闸门，保证每条付费生成一次过；只制片，不改正文、不改分镜
modeSlugs:
  - code
  - ask
  - architect
---

# write-book-video-prod 出片制片技能

## 技能触发条件

### 显式触发

| 触发方式 | 示例 |
|---------|------|
| **显式技能调用** | `/write-book-video-prod` |

### 隐式触发

| 需求类型 | 触发关键词 |
|---------|-----------|
| **出片** | 生成视频、出片、跑视频、AI 视频、即梦/可灵/Seedance/Vidu/Wan 出片、批量出片 |
| **省钱/一次过** | 一次过、别返工、模型贵、积分、预算、重试、失败率 |
| **单元与关键帧** | 生成单元、镜头表、shotlist、首帧、尾帧、关键帧、参考图、垫图、锁定图 |
| **素材** | 角色一致性、定场图、资产清单、manifest |

> **分工**：写/改正文 → `write-book-content`；15 秒拆片分镜 → `write-book-storyboard`；**把分镜变成能付钱生成的单元** → 本技能。本技能不写正文、不改分镜。

---

## 一、核心概念（先理解再动手）

| 概念 | 定义 | 为什么重要 |
|------|------|-----------|
| **生成单位（segment）** | 一个 15 秒分镜片段 = 一条视频，模型自己切 3–5 个镜头 | 拆得越碎越不连贯；15 秒整段喂，动作和光线才是连续的 |
| **定妆图（portrait）** | 每个角色的 3:4 全身定妆图 | 人物一致性靠它传给模型的 `reference_image`，不靠首帧 |
| **视觉基调（tone）** | 本章的镜头/光/色/雨/城市/运镜约定 | 每段生成都要随提示词一起发给模型，保证全片一个调子 |
| **拆条模式（fallback）** | 3–6 秒单元 + 首帧 + 剪辑拼 | 只在 15 秒反复出不来时回退用 |

**「一次过」的定义**：每个 15 秒片段一条过（最多重试 1 次）。

---

## 二、目录与文件

```text
assets/                         # 所有付费生成前的素材（规范见 assets/README.md）
├── manifest.json               # 素材总账：图片编号→角色、场景、道具、统一风格、负向词
├── luts/lut_reference.png
├── characters/<slug>/lock_<variant>_<view>.png
├── scenes/<slug>/establish_<n>.png
├── props/<slug>.png
├── role/                       # 定妆图（3:4）生成目录：<角色>_全身*.png
├── keyframes/ch<N>/s<NN>_u<U>_f.png | _l.png
└── renders/ch<N>/              # 成片：raw/ 原始单元 + ch<N>_seg<段>_<秒>s.mp4

data/shots/                     # 单元级镜头表（build-shotlist 产出）
├── ch<N>.plan.json             # 单元分组（可人工改，改完重跑 build）
├── ch<N>.shotlist.json         # 机器读
├── ch<N>.shotlist.csv          # 人读 / 表格工具
├── ch<N>.prompts.md            # 逐单元可复制提示词
└── ch<N>.ledger.csv            # 生成台账（log-attempt 追加）
```

---

## 三、工作流（Phase 0–8）

### Phase 0 — 记忆加载

1. 读 `.dsh/skills/write-book-video-prod/memory/INDEX.md`
2. 读 `references/platform-matrix.md`（选定平台与档位）
3. 读 `references/prompt-rules.md`（模板与负向词）
4. 读 `references/checklists.md`（当前该过哪道闸门）
5. 要真出片时读 `references/segment-sop.md`（单片段出片 SOP，含实测参数与坑）
6. **有台词的章节必读** `references/dialogue-in-video.md`（台词写进 soundscape，由模型直接说，不做后期配音）

### Phase 1 — 一段一条 15 秒（默认路线）

```bash
# 报价，不花钱（一条 15s / 480P / 定妆图参考 ≈ ¥2.40）
python tools/gen-segment-video.py ch5 --seg 5 --dry-run
# 正式生成
python tools/gen-segment-video.py ch5 --seg 5
# 整章
python tools/gen-segment-video.py ch5 --all --budget 40
```

一条 = 分镜里的一个 15 秒片段，**不再拆 3–6 秒小段**。工具自动拼提示词：

1. 本章 `## 二、视觉基调` 的全部条目（画幅/镜头/质感/光/色/雨/城市/运镜）
2. 该片段的分镜原文（含 `0-3秒 / 3-6秒 …` 五段与台词原话）
3. `overall_soundscape`（该段音效）+ `non_diegetic_music: none`
4. 参考图 = 该段出场角色的**定妆图**（`assets/role/<角色>_全身*.png`）

模型自己决定切镜与表演。**不做首帧、不纠结首尾帧**——人物像不像靠定妆图，镜头怎么切交给模型。

> 15 秒里模型会自己切 3–5 个镜头（ch5 实测：五段分镜全部拍到）。这就是要的连贯性。

### Phase 2 — 看片（人工）

生成完直接看这 15 秒，只查四件事：

| 查什么 | 不合格怎么办 |
|---|---|
| 五段是否都拍到（开场/中段/结尾） | 提示词里给该段补一句更具体的动作或光位，重出 |
| 人物像不像定妆图 | 检查参考图是否配对（manifest 里图片编号错就会挂错人） |
| 台词听不听得见 | 看 prompt 里引号是否完整；必要时把台词写进 soundscape |
| 有没有穿帮字/多余人 | 重出，或在 prompt 里压掉 |

**同一条最多 2 次**；两次不过就退回下面的「拆条模式」。

### Phase 2L — 拆条模式（仅回退用）

某条 15 秒怎么都出不来（连续穿帮、人物反复走形）时，才退回老办法：

```bash
node tools/build-shotlist.js ch5            # 分镜 → 3–6 秒单元
node tools/build-shotlist.js ch5 --split-flagged
```

按「一个连续镜头 + 一个主动作」拆成 3–6 秒单元，逐条出片再拼回 15 秒。**只在回退时用。**

打开 `data/shots/ch5.plan.json`，逐段判断三种情况：

| 情况 | 处理 |
|------|------|
| 两个节拍是**同一条连续运镜**（如"光带→横移上床"） | 保留合并，没问题 |
| 两个节拍**换了景别**（"特写手机"→"中景她坐起"） | 拆成两条，或把两条动作改写成一条连续运镜 |
| 整段本来就该**一镜到底**（跟拍、延时、长镜） | 合并成一条 10–15 秒，动作改写成连续描述 |

懒人做法（安全但单元多）：

```bash
node tools/build-shotlist.js ch5 --split-flagged   # 自动把多机位单元拆成单节拍
```

### Phase 3 — 素材层（G0）

**3.1 定妆图（3:4 统一规格）**

- 规格：**3:4 竖版、1380×1840、纯白无缝背景、全身正面**；老角色锁脸（face ref 0.92），新角色走文生图
- 登记表：`data/shots/portraits.json`（name / out / ref_face / ref_strength / prompt）
- 生成：`python tools/gen-portrait.py <key>`（输出到 `assets/role/`，自动校验 3:4）
- 生成后到 `assets/manifest.json` 登记为该角色的锁 → `node tools/check-assets.js chN --gate g0`

**3.2 场景与道具**

- 场景：每场景 2–3 张定场图（无人物、广角、单向光）
- 道具：纸箱、工卡、帆布包、速写本、单反、肠粉碟……
- 每出一张立刻登记 `assets/manifest.json`（没登记＝没做）

### Phase 4 — 关键帧（仅拆条模式）

> 默认路线**不需要关键帧**：定妆图直接当参考图传给模型。只有退回拆条模式时才做首帧。

按 `data/shots/ch5.prompts.md` 逐条出首帧：以「定场图 + 角色锁定图」图生图，**不要文生图裸写**。

**服装锁定（必做，血泪教训）**：

1. 每个有人物的首帧，参考图必须挂**两张**：`角色_面部_正面.jpg`（锁脸）+ **同服装的全身定妆图**（锁衣服），`ref_mode=character_reference`，strength 0.92–0.96。
2. 提示词里把服装逐字写一遍（如"白色纯棉T恤，外搭米色亚麻衬衫不系扣"），并加一句"服装与参考图完全一致，不得更换上衣"。
3. 同一场戏/相邻片段的服装描述**复制粘贴**，不要每次重写；跨段验收要看"上一段的衣服"是否还在。

过 5 项检查才进视频：脸 / 服装 / 光位 / 构图 / 道具；跨段还要多一项：**与上一段服装一致**。

### Phase 5 — 提示词（仅拆条模式）

> 默认路线不用手工编译提示词：`gen-segment-video.py` 直接拿分镜原文 + 视觉基调拼。

`build-shotlist` 已经把提示词里的时间码、台词、字幕、音效剥干净了。人工只做三件事：

1. 合并单元改写成一条连续运镜
2. 过长（>180 字）的删形容词，保留：镜头 + 动作 + 场景光 + 参考图编号
3. **把台词补回去**：`build-shotlist` 为了编译干净会剥掉对白，但生成时必须写进 `overall_soundscape`（见 Phase 7 与 `references/dialogue-in-video.md`）——`prompts.md` 每条单元下方已经列好该单元该说的话，直接抄进去

### Phase 6 — 闸门

```bash
node tools/check-assets.js ch5              # G0 + G1 全量
node tools/check-assets.js ch5 --gate g0    # 只看素材
```

- **G1 pilot（1 段）**：挑台词最多的一段（双人对话）出 15 秒，五段都拍到、人物像、台词听得见。
- **G2 单章样片**：4 段连看（首段 / 对白段 / 环境段 / 结尾段），不跳戏。
- **G3 批量**：整章按段生成；台账通过率 ≥70% 才继续下一章。

### Phase 7 — 生成与台账

出片主线（ch5 片段 01 已跑通）：**首帧 → shots.json（含台词）→ batch → 裁切拼接 → 台账**。完整命令与坑见 [`references/segment-sop.md`](references/segment-sop.md)，台词做法见 [`references/dialogue-in-video.md`](references/dialogue-in-video.md)。

**shots.json 里的每一条有台词的镜头，`soundscape` 必须长这样**（否则成片就是没人说话的默片）：

```json
"soundscape": "观景台的人群低语、快门声、玻璃外的风声；男生（22岁男性，年轻清亮，语速偏快，带点笑）：\"哈哈，那我们都一样。\""
```

**默认 480P**（¥0.64/条/4s）；768P（¥1.04）只在用户批准「验收版」时用。

```bash
# 1) 报价，不花钱
E:\Project\.venv\Scripts\python.exe E:\Project\video_gen\main.py batch \
  "E:\Project\web_book_new\data\shots\ch5_seg01.shots.json" --dry-run
# 2) 正式生成（MiniMax-H3-Lite 480P，约 ¥0.64/条/4s）
E:\Project\.venv\Scripts\python.exe E:\Project\video_gen\main.py batch \
  "E:\Project\web_book_new\data\shots\ch5_seg01.shots.json" --budget 8
# 3) 裁齐并拼成片段（3s 单元；平台最小 4s，实际返回 4.46s）
python tools/stitch-segment.py assets/renders/ch5/raw \
  --out assets/renders/ch5/ch5_seg01_15s.mp4 --per-clip 3
# 4) 记账
node tools/log-attempt.js ch5 s01-u1 --model MiniMax-H3-Lite --dur 4 --res 480P \
  --status pass --reason "生成4.46s，剪辑裁到3s" --file assets/renders/ch5/raw/s01_u1.mp4
```

**铁律：同一条最多 2 次**；两次不过 → 回关键帧层改首帧 / 改动作 / 拆镜头，不许继续刷。

### Phase 8 — 落盘与记忆

1. 更新 memory（段数、单元数、通过率、失败原因、平台参数）
2. 更新 `memory/INDEX.md`
3. 若发现平台能力变化，回填 `references/platform-matrix.md`

---

## 四、铁律（违反即返工）

1. **一段一条 15 秒**：默认按分镜片段整段生成，让模型自己切镜；不拆 3–6 秒小段（拆条只在回退时用）。
2. **一单元不切镜**（仅拆条模式）：提示词里出现"切""闪回""转场"＝没翻译好，退回 Phase 2L 的拆分。
3. **定妆图先行**：每个角色的定妆图必须存在并登记在 manifest；生成时作为 `reference_image` 传给模型。不做首帧、不纠结首尾帧。
4. **参考图编号**：每条提示词必须带 `图片N`，靠编号防换脸。
5. **文字后期**：Logo、招牌、字幕、命名框一律后期贴。
6. **台词必须进生成（不做后期配音）**：有台词的单元，必须把对白写进 `overall_soundscape`——`角色（音色描述）："台词"`，让模型直接生成人声与口型；成片里听不到对白＝这条没做完。只有画外音/旁白（画面里不露脸说话的人）才留后期。**不要再用"后期配音"当默认方案。**
7. **默认 480P，高清要批准**：480P 定构图与验收；768P/2K 只在用户明确要求「验收版」时出，并在台账标注。
8. **失败 2 次停手**：改关键帧，不硬刷。
9. **锁定图冻结**：改名/重做＝换人，全章返工。
10. **一图一事**：定场图不放人，人物图不放场景。
11. **台账必记**：不记 seed / 参数 / 失败原因，下一章还会踩同一个坑。
12. **闸门未绿不花钱**：`check-assets` 退出码非 0 时不许开始生成。

---

## 五、交付自查

- [ ] **`python tools/gen-segment-video.py chN --seg N --dry-run` 报价正确**（一条 15s ≈ ¥2.40）
- [ ] 每段提示词里含本章视觉基调 + 分镜原文（含台词）
- [ ] 参考图挂的是该段出场角色的定妆图（`assets/role/*_全身*.png`）
- [ ] 15 秒里五段都拍到、台词能听见（`volumedetect` 约 -14 ~ -30 dB）
- [ ] G0：角色锁定图、场景定场图、LUT 全部登记且文件存在
- [ ] G1：`check-assets` 退出码 0（无待改写、无缺帧）
- [ ] pilot 3 条通过，且记录了模型 / 时长 / 分辨率 / seed / 结果
- [ ] 台账 `ledger.csv` 有本次全部尝试
- [ ] memory 已记、INDEX 已更新

---

## 六、约束

1. **不改正文**（`data/chapters/*.json`）、**不改分镜**（`data/storyboard_ch*.md`）——分镜给人看，单元给模型看，两者是翻译关系，不是替代关系。
2. **固定规格不得擅自变更**：16:9、单条 3–15 秒、一镜一动作；要改先与用户确认。
3. **manifest 是唯一事实来源**：素材路径、统一风格、负向词都从它读，不在提示词里另写一份。
4. **平台参数随时变动**：`references/platform-matrix.md` 里的价与时长只是量级参考，每次批量前用平台当前页面复核。
5. **不自动花钱**：任何实际生成动作（提交任务、消耗积分）必须先得到用户确认。

---

## 七、命令速查

| 命令 | 作用 |
|------|------|
| `python tools/gen-segment-video.py ch5 --seg 5 [--dry-run]` | **默认路线**：一段一条 15 秒，分镜原文 + 视觉基调 + 定妆图参考 |
| `python tools/gen-segment-video.py ch5 --all --budget 40` | 整章按段生成 |
| `node tools/build-shotlist.js ch5` | 拆条模式：分镜 → plan + shotlist + csv + prompts |
| `node tools/build-shotlist.js ch5 --split-flagged` | 把多机位单元自动拆成单节拍 |
| `node tools/build-shotlist.js ch5 --force` | 丢弃人工 plan，重新按默认分组（慎用） |
| `node tools/check-assets.js ch5` | G0 + G1 闸门 |
| `node tools/check-assets.js ch5 --gate g0` | 只看素材层 |
| `node tools/log-attempt.js ch5 <unit> --model .. --status ..` | 记一条生成尝试 |
| `python tools/gen-portrait.py <key>` | 生成 3:4 定妆图到 `assets/role/`（读 `data/shots/portraits.json`） |
| `python tools/stitch-segment.py assets/renders/ch5/raw --out .. --per-clip 3` | 把原始镜头裁齐并拼成片段（自动复核总时长） |
| `E:\Project\.venv\Scripts\python.exe E:\Project\video_gen\main.py batch <shots.json> [--dry-run]` | 调 video_gen 出片（MiniMax H3） |
| `node tools/check-storyboard.js ch5` | 分镜本身的校验（上游技能） |
