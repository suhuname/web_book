# ch14_seg07 《正常上下班》全链验证（xl-verify-evolve · v5b）

- 验证时间：2026-12-26T17:33:27.802Z
- 工作单：`data/workorders/ch14_seg07.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder exit0；结论：通过（警告 0 项））
- 规则：**v5（2026-12-26）**——旁白只上字幕【…】不念；现场对白逐字 + 音效；inner 画外林晚原声；只追加字幕显示层换行，不改原文。未回改旧段、未改技能硬规则。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0–5 / 5–10 / 10–15；每 unit durationSec=5；`data/xl/ch14/seg07/trim/concat.mp4` 与 `list.txt` |
| 成片 15.000s / 854×480 / 24fps / 360 帧 h264 yuv420p + AAC stereo 48000Hz 15.000s | PASS | `assets/renders/ch14/ch14_seg07_15s.mp4`；原带 HappyWan 音轨保留，AAC 128k 重编码，不另配乐、不 `-an` |
| 价格档 | PASS | 新视频仅 opendesign:happywan-lite / 480p / 16:9 / 5s，$0.0095/条；沿用既有 accepted 首帧，不新增首帧付款 |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.0030 + video $0.0285；budgetUsd $0.0315（本批首帧已付，仅记录） / hardCapUsd $0.06；未超 cap |
| attempts | 6 条 | 6 条 = 首帧 3 条成功（$0.0030）+ 视频 3 条成功（$0.0285）；无失败、无拒收、无重试。入账顺序按生成完成顺序（clips u2/u3/u1），仍为每 unit 一次。 |
| 首帧 | PASS | 3 张 accepted，沿用既有付费首帧；工作单原始 attempt 状态历史不改写 |
| 片段 / 人工复核 | PASS | 终版 clips u1/u2/u3 均 pass；逐条接触表 + ffprobe + 目视 + STT/VAD 后终版 3/3；`data/xl/ch14/seg07/review.md`、`stt-summary.txt` |
| 字幕 / ASS | PASS | 5 条实际烧录字幕与 subtitleTimings 对应，事件全 Default、未使用 Elevated；仅 seg07 u3 沈瑶长问句在 ASS 显示层逗号后换 2 行（预览 u5），dialogues/timings 原文不动。 |
| STT / 声音硬项 | PASS | 全部为现场对白，无 narration / inner：u1 林晚「我们——」+「我们就是正常上下班——」，u2 沈瑶「正常上下班？」+「你早上从顾总车上下来我看见了。」，u3 沈瑶「还有，他今天中午又给你带了那家你最爱吃的艇仔粥，当我看不见？」。STT 终版 3/3 unit 命中（u1 局部 1.86–4.76；u2 局部 0–1.12、1.70–4.02；u3 局部 0–4.88）；「艇仔粥／当我看不见」被同音误识，语义完整，以定稿为准不改稿。 |
| audio-qc | PASS（warn 保留） | 成片 integrated −19.4 LUFS / true peak −4.7 dBFS（通过，1 warn：整体偏轻，低于建议 −18~−14）。原带 clips EBU：u1 −20.1/−6.9、u2 −19.0/−4.3、u3 −19.1/−6.3（I/TP dBFS）。 |
| 章节画布 | PASS | `data/xl/ch14/canvas.json` → s07-final；独立只读 canvas-check-v5b 核 asset id/bytes/SHA-256 本地匹配，210 nodes / 294 edges，旧终版未覆盖 |
| 成本对账 | matched=false（规则严格比较） | 见下「成本审计」 |

## 偏差 / 证据 / 备注

- 林晚 u1 的两句按词界拆成 1.86–2.30 与 2.30–4.76；沈瑶 u2/u3 三句也按字幕排布拆分，本段共 5 条 spoken 字幕 / 3 个现场 unit。白字黑描边实测正常。
- 本段终版工作单 checks 20 条：19 pass、1 warn、0 条历史拒收 fail 留档（不删除、不改写成 pass；终版验收与 verify 通过基于终版 clips 与实际成片，不掩盖已付费拒收）。verify 工具提示：无。
- STT 为 faster-whisper small 抽检，用于校时与验声证据，不是真人听审/音色鉴定；同音误识不改定稿。Silero VAD 对 narration-only 终版 5 unit 全 0 段。原始字词与声学指标见 `temp/xl-ch14-v5b/stt/stt.json`、`temp/xl-ch14-v5b/logs/voice-qc.json`、`voice-spectral-qc.json`、`ebu-final.txt`、`vad-check-v5b.json`。
- 字幕换行 17/17 张终版成片抽帧已人工目视，记录 `temp/xl-ch14-v5b/final-review/SUBTITLE_VISUAL_CHECK.md` 与预览 SHA manifest。ASS 通用样式里保留未引用的 Elevated 定义，无任何事件使用它；所有事件 Default。
- 自动验证原始输出：`temp/xl-ch14-v5b/logs/validate-ch14_seg07.log`、`verify-ch14_seg07.log`。验证只读复核，未重新生成、重烧、调响度或改稿。

## 成本审计（共享余额差 ≠ 单段花费）

共享账号余额读数：开工前 $21.654（2026-12-26T16:32:48.888Z）→ 核验前 $21.4925（2026-12-26T17:32:00.307Z），整批差 $0.1615。按规则 matched=|deltaUsd−attemptsSumUsd|<0.0005：false（delta 是批次级读数，不归给单段）。整批 workorders attempts 累计 $0.1765（0.0150 已付首帧 + 0.1615 新视频），余额差恰好等于新视频 17 次付费生成 $0.1615，不含余额快照前已付首帧 $0.015；差 $-0.0150 即已付首帧。batchMatched=false（|0.1615−0.1765|>0.0005），另记 deltaEqualToIncrementalClipAttempts=true。逐段成本以 attempts 合计与 workorder.costUsd 为准，不用共享余额差报单段花费。

## 自动检查

```
结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
