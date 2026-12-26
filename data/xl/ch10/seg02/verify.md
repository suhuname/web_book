# ch10_seg02 《那天是个周末》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T12:16:00.885Z
- 工作单：`data/workorders/ch10_seg02.json`
- 结论：**PASS**（3/3 PASS；validate-workorder + verify-workorder 均通过）
- 用户授权：2026-12-25「生存第10章的第二个片段」

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch10/ch10_seg02_15s.mp4`（1,663,185 B，sha256 409a837561617811…）；ffprobe video 15.000 / audio 15.000 / 2ch / 48000Hz；不另配乐、不 -an，原带音轨保留 |
| 最低价档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 opendesign:nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0325 = attempts 合计 $0.0325；budgetUsd $0.0315（基准）；hardCapUsd $0.06。明细：首帧 4×$0.001（含 u3 首帧 v1 重做 1 次 $0.001）+ 视频 3×$0.0095 = $0.0325 |
| 实际花费 / costAudit | PASS；matched=true | $26.396 → $26.3635，delta $0.0325 = attemptsSum $0.0325；全章开工 $26.437 − 本单+seg01 $0.0735 = $26.3635（实测一致） |
| attempts | PASS | 7 条：frame success 3 + frame failed 1（u3 首帧 v1 reject，$0.001 仍计入）+ clip success 3；重做 1 次（首帧） |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9；u3 v1 REJECT → 改 framePrompt/frameNegativePrompt 后 v2 accepted（留档 `assets/keyframes/ch10/seg02/u3_f.v1.png`）；u1/u2 首次 accepted |
| 片段 | PASS | 3/3 pass；u1 茶水间吃外卖 + 林晚看手机独白；u2 林晚/顾深两处对白并撑桌起身；u3 顾深走过、手机离袋落地脚边、她低头看 |
| 内心独白（新规） | PASS | u1/u3 林晚第一人称 `kind:"inner"` 共 2 条（均含「我」）；原文进 prompt/subtitle；固定声线短语 + 画外音 + 嘴唇闭合不对口型；u2 林晚、顾深 `kind:"spoken"` 逐字正文 2 条；合计 66 字（≤70）；negative 含背景音乐、配乐、BGM |
| STT 抽听 | PASS | 本地 faster-whisper small：u1 [0.00–3.08]+[3.50–4.86]「那天是个周末,项目进入最后冲刺,」/「我和顾生来公司加班。」；u2 [0.00–2.74]「方案基本定了,下周就可以出中稿。」+ [3.36–4.54]「进度比我预期的快。」（加 initial_prompt 复听命中「嗯」2.76–2.96s）；u3 [0.44–4.80]「他起身去接水时,手机从口袋里滑落,掉在我脚边。」。同音误识：顾深→顾生、终稿→中稿；成片抽听四句都在 |
| 字幕 | PASS | 4 条 ASS（0:00:00.20→0:00:04.95 / 5.30→7.55 / 7.78→9.90 / 10.40→14.90，两位厘秒）；按 STT + 0.02s RMS 活动段对音校正；preview_u1..u4 肉眼核字幕完整不压脸 |
| 音轨 QC | PASS（warn 1） | audio-qc：u1 −18.7 / u2 −19.9 / u3 −19.6 / final −19.4 LUFS，真峰值 −6.6 / −7.4 / −8.2 / −6.6 dBFS；final 略低于建议 −18~−14 → warn，未改音量/未叠乐 |
| 章节画布 | PASS | `data/xl/ch10/canvas.json` → proj-2532c180 / canvas-1；新节点 s02-frame-u1..3 / s02-video-u1..3 / s02-final；s02-final 挂成片 asset `assets/videos/ch10_seg02_15s-b3373b.mp4`（asset asset-c225347c）；复用 ref-lin_cf / ref-gu_office；未新建分段 project、未覆盖 seg01 节点 |

## 过程要点

- 接 seg01：正文「那天是个周末。」→ 周末下午茶水间面对面吃外卖；u1 林晚内心独白「那天是个周末。项目进入最后冲刺，我和顾深来公司加班。」；u2 林晚对白「方案基本定了，下周就可以出终稿。」/ 顾深「嗯，进度比我预期的快。」；u3 林晚内心独白「他起身去接水时，手机从口袋里滑落，掉在我脚边。」段尾钩子=手机落地留在她脚边；屏幕保持暗屏，壁纸照片留给 seg03。
- 首帧返工：u3 v1 写「裤袋边露出手机、正滑出」→ 生成成顾深右手垂着握住手机（起点不符）→ **REJECT 归因 frame**（不改台词/单元结构/预算）。改 framePrompt：「双手空着、自然垂在身体两侧，没有拿手机；手机刚离裤袋、悬在裤袋与地面之间的半空中、向下坠落」+ frameNegativePrompt 加「手里拿着手机、手持手机、手中握手机、手机在手里、双手拿着东西」；同步画布节点 s02-frame-u3，v2 accepted（手机悬空、她低头看）。旧图与失败 attempt 留档；u1/u2 首帧不重做。
- 口型：u1/u3 内心独白用正面闭唇约束 + negative 口型类词，8fps 嘴部特写复核（u1_mouth_zoom、u3_lin_mouth_zoom）：u1 仅轻微自然唇动未见随独白说话，u3 全程闭合；u2 林晚、顾深开口说话口型与两段对白对应，末尾顾深撑桌起身。
- 字幕：STT small 默认首轮 u2 漏「嗯」→ 加 initial_prompt 复听命中 2.76–2.96s；u1/u2 的 Whisper 默认 0.0 起点偏早，用 0.02s 帧 RMS 活动段回推：u1 0.24–4.92、u2 林晚 0.38–2.38、顾深 2.84–4.58（含尾音至 4.92）、u3 0.44–4.88 → subtitleTimings 0.20–4.95 / 5.30–7.55 + 7.78–9.90 / 10.40–14.90。成片 STT 抽听 u3 [10.54–14.90] 完整命中，四句都在。
- 声音：全部 prompt 只写人物说话声（对白 + 内心独白，固定声线短语）+ 音效，不写背景音乐并在 negative 压「背景音乐、配乐、BGM」；audioPolicy=subtitle-only 不设 generateAudio；原带 AAC 保留，未另配乐。
- 未改正文/分镜；未改技能版本、模型或价格策略。与 ch10_seg01 并行制作（另一条线）；本单未碰 seg01 节点/台账。

## 自动检查

```
== validate-workorder: ch10_seg02 ==

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

## 人工复核

- 预览：`assets/renders/ch10/ch10_seg02_15s_preview.png`、`..._preview_u1.png` / u2 / u3 / u4（4 条字幕完整、白字黑描边、不压脸）。
- 接触表：`data/xl/ch10/seg02/review/seg_sheet30.jpg`、`u1_sheet10.jpg`、`u2_sheet10.jpg`、`u3_sheet10.jpg`；嘴部 8fps：`u1_mouth_zoom.jpg`、`u2_lin_mouth_zoom.jpg`、`u2_gu_mouth_zoom.jpg`、`u3_lin_mouth_zoom.jpg`；u3 首帧留档 `frame_u3_v1.jpg`。
- STT：`temp/xl-batch/run/ch10_seg02/audio/stt.json`、`stt-final.json`；摘要 `data/xl/ch10/seg02/review/audio-stt.txt`。
- 首帧返工：`assets/keyframes/ch10/seg02/u3_f.v1.png`（rejected）→ `u3_f.png`（accepted v2）；工作单 attempts att-frame-u3-1 failed / att-frame-u3-2 success。
