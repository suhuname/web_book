# 第十二章 ch12_seg06–27 批量出片报告（2026-12-26）

- 用户指令：「把第十二章剩下的片段都生成了」（沿用最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch12_seg06` – `ch12_seg27`，22 段 × 3 units = 66 条 5 秒 clip / 22 个 15 秒成片。加上首批 seg01–05，第十二章 01–27 全部成片、全部 verified。
- 正文覆盖：从「林晚坐在工位上，一动不动……」到「颁奖典礼。」「下周六。」（第十二章结尾）。
- 章节画布：`proj-053ce4e3` / `canvas-1`（第十二章 · 全章），新增 s06–s27 的 frame/video/final 节点与连线；现共 169 nodes / 226 edges（含 27 个 final、66+15 张首帧、66+15 个 video 等）。
- v2 字幕：内心独白 subtitle / subtitleTimings[].text / ASS 用全角括号（…）；对白不加括号；dialogues[].text 与 prompt 引号原文不带括号。本批无手机消息。
- 工作单：`data/workorders/ch12_seg06.json` … `ch12_seg27.json`，全部 stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 22/22 通过。

## 结果 / 成本

- 入账：frame $0.067 + video $0.627 = **$0.694**（22 段，合计 66 条成功 clip；含重试/重设镜头）。
- 余额：开工前 $24.6055 → 完成后 $23.9075 → 差 $0.698；attempts 入账 $0.694，差 $0.004（全批共用账号；其中 3 张首帧 API lastCostUsd=0 未入账但可能实际计费；不逐项归因）。
- 失败尝试：31 条 attempts status=failed（多数为 content_policy，均未扣费）；重试（成功 unit 的 attemptCount>1）：ch12_seg07 u1 attemptCount=2；ch12_seg08 u1 attemptCount=2；ch12_seg08 u2 attemptCount=2；ch12_seg08 u3 attemptCount=2；ch12_seg09 u3 attemptCount=2；ch12_seg10 u1 attemptCount=2；ch12_seg10 u3 attemptCount=3；ch12_seg11 u3 attemptCount=2；ch12_seg13 u1 attemptCount=2；ch12_seg16 u3 attemptCount=2；ch12_seg18 u2 attemptCount=2；ch12_seg19 u1 attemptCount=2；ch12_seg21 u2 attemptCount=2；ch12_seg22 u1 attemptCount=2；ch12_seg22 u2 attemptCount=2；ch12_seg27 u2 attemptCount=2；ch12_seg27 u3 attemptCount=2。

## 关键异常（详见各段 verify.md）

- **content_policy 大面积**：首轮视频 66 条中 19 条被拒（$0）。按 ch11/ch12 复盘改用「简化中性版 prompt」（短场景句 + action + 合并声线描述）→ 16 条第 2 次通过。仍拒 3 条：seg09 u1、seg11 u2（第 3 次仍 content_policy）；seg10 u3 第 2 次是平台 transient「Cannot verify the original workspace」，第 3 次成功。
- **重设镜头 v2**（按 ch11 seg13 u3 先例，新首帧 + 重新计次，旧 attempts 保留并加 -v1 后缀）：
  - `seg09 u1`：旧镜头 3 次 content_policy → 新镜头 v2 纯画面（无对白/独白 → **少 2 条字幕**），首次成功；
  - `seg11 u2`：旧镜头 3 次 content_policy → 新镜头 v2 顾深站直看着蹲在地上的林晚（**删 2 条内心独白**，保留现场对白「——什么？」「还有十六个小时。」），首次成功。
  - 各新首帧 $0.001（共 +$0.002）；旧首帧 .v1.png、旧 prompt、旧 attempts 均留档。
- **首帧**：初始 63 张 59 成功 + 4 张失败（3 fetch failed + 1 provider_error；$0→重试成功）；seg09 u2/u3 首帧 QC 手位/姿势不符 → 改 framePrompt 重生成（+$0.002，v1 存档）；seg09 u1/seg11 u2 重设镜头新首帧（+$0.002）。另 3 张首帧 API lastCostUsd 报 0（seg11 u2/seg15 u1/seg19 u1 的首轮），workorder 按报告记 0。
- **audio-qc 修复**：seg22 首拼 audio-qc fail（u1 clip 真峰值 +0.4 dBFS）；对三条 clip loudnorm(I=-17,TP=-1.5) 后 volume −1.2 dB → 重拼通过（final −19.9 LUFS 偏轻 warn）。原本音轨留档 `data/xl/ch12/seg22/_backup_raw_audio/`。其他段 audio-qc 多 warn（成片 −18.1~−20.5 LUFS 偏轻；部分相邻 clip 响度差 >3 LU），全通过。
- **首帧/声音**：本批全部为简化中性版 prompt（沿用 seg01–05 回炉后的写法），首帧 1344×756；只写人物说话声 + 音效，无 BGM；原带 AAC 保留。
- **STT 校时**：本地 faster-whisper small 对 66 条 clip 转写。**发现并修正 seg06 u1 实际出声顺序 顾深「林晚——」（0.30–0.64）→ 独白（1.02–4.90）**（原规划相反）→ 已重排 dialogues/subtitle/timings。50 个含台词单元按词级时间自动对齐；8 个用残句/能量人工复核；6 个 STT 失准保留初排（seg08 u1、seg13 u2、seg18 u3、seg19 u1、seg22 u1、seg27 u1）；seg09 u1 无台词（重设镜头 v2 纯画面）。字幕入点按 STT 校准后全部 22 段重烧（RESTITCH）。**未逐条人耳听校回音/混响听感**。
- 未改正文/分镜；未改技能模型/价格策略。

## 逐段

| 段 | 标题 | 字幕条数 | costUsd | 失败尝试 | 备注 |
|---|---|---|---|---|---|
| ch12_seg06 | 《我没事》 | 6 | $0.0315 | 0 | **STT 顺序修正**：u1 实际出声为 顾深「林晚——」（0.30–0.64）→ 林晚内心独白（1.02–4.90），与规划顺序相反 → 已重排 dialogues / sub |
| ch12_seg07 | 《想哭就哭出来》 | 5 | $0.0315 | 1 | u1 首轮 clip content_policy（$0）→ 第 2 次简化中性版通过。u2「林晚。」STT 识别为「凌宛」但时间命中 1.06–1.62（全局 6.06–6.62 |
| ch12_seg08 | 《三个月的努力》 | 6 | $0.0315 | 3 | u1/u2/u3 首轮 clip 全部 content_policy（$0）→ 第 2 次简化中性版全部通过。 |
| ch12_seg09 | 《我在》 | 3 | $0.0345 | 6 | **重设镜头 v2（偏差，重要）**：u1 原镜头经 v1/v2/v3 三次同档尝试均 content_policy（$0；第 1 次为长版，第 2 次简化中性版，第 3 次中性改 |
| ch12_seg10 | 《你应该哭》 | 7 | $0.0315 | 3 | u1/u3 首轮 content_policy → u1 第 2 次通过；u3 第 2 次遭遇平台 transient「Cannot verify the original wor |
| ch12_seg11 | 《重做》 | 6 | $0.0315 | 4 | **重设镜头 v2（偏差，重要）**：u2 原镜头 v1/v2/v3 三次均 content_policy（$0），按先例停用旧镜头「顾深起身伸手」→ 新镜头 v2「顾深站直看着蹲 |
| ch12_seg12 | 《十六个小时，足够了》 | 6 | $0.0315 | 0 | — |
| ch12_seg13 | 《凌晨两点》 | 5 | $0.0315 | 1 | u1 首轮 content_policy → 第 2 次通过。u2 的 STT 两次均失准 → 保留初排；u3 用复听残句的时间 0.00–4.88（全局 10.02–14.88） |
| ch12_seg14 | 《暖橙和靛蓝》 | 6 | $0.0315 | 0 | — |
| ch12_seg15 | 《早已同步》 | 4 | $0.0305 | 0 | — |
| ch12_seg16 | 《再调大两个像素》 | 6 | $0.0315 | 1 | u3 首轮 content_policy → 第 2 次通过。 |
| ch12_seg17 | 《就是这双眼睛》 | 4 | $0.0315 | 1 | — |
| ch12_seg18 | 《我们能赶上吗》 | 7 | $0.0315 | 2 | u2 首轮 content_policy → 第 2 次通过。u1 用能量段 + 有提示 STT 定 顾深 2.45–2.95 / 嗯 3.80–4.05；u2 前句 STT 0– |
| ch12_seg19 | 《因为是你做的》 | 6 | $0.0305 | 1 | u1 首轮 content_policy → 第 2 次通过。u1 STT 只部分命中 → 保留初排时间；其余按 STT。 |
| ch12_seg20 | 《你这盏灯亮着》 | 3 | $0.0315 | 0 | — |
| ch12_seg21 | 《我会陪着你》 | 6 | $0.0315 | 1 | u2 首轮 content_policy → 第 2 次通过。 |
| ch12_seg22 | 《天亮了》 | 5 | $0.0315 | 2 | u1/u2 首轮 content_policy → 第 2 次通过。 |
| ch12_seg23 | 《同时笑了起来》 | 6 | $0.0315 | 1 | — |
| ch12_seg24 | 《那颗星星》 | 5 | $0.0315 | 0 | — |
| ch12_seg25 | 《换了一种方式亮着》 | 5 | $0.0315 | 2 | — |
| ch12_seg26 | 《作品已接收》 | 4 | $0.0315 | 0 | — |
| ch12_seg27 | 《颁奖典礼》 | 8 | $0.0315 | 2 | u2/u3 首轮 content_policy → 第 2 次通过。u1 STT 失准 → 保留初排。 |

- 详细逐段 verify：`data/xl/ch12/seg06/verify.md` … `seg27/verify.md`；台账：`data/xl/ledger.csv`；进度表：`data/xl/PROGRESS.md`。
