# ch14_seg09 《一幅画》全链验证（xl-verify-evolve · v5b）

- 验证时间：2026-12-26T17:33:29.095Z
- 工作单：`data/workorders/ch14_seg09.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder exit0；结论：通过（警告 0 项））
- 规则：**v5（2026-12-26）**——旁白只上字幕【…】不念；现场对白逐字 + 音效；inner 画外林晚原声；只追加字幕显示层换行，不改原文。未回改旧段、未改技能硬规则。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0–5 / 5–10 / 10–15；每 unit durationSec=5；`data/xl/ch14/seg09/trim/concat.mp4` 与 `list.txt` |
| 成片 15.000s / 854×480 / 24fps / 360 帧 h264 yuv420p + AAC stereo 48000Hz 15.000s | PASS | `assets/renders/ch14/ch14_seg09_15s.mp4`；原带 HappyWan 音轨保留，AAC 128k 重编码，不另配乐、不 `-an` |
| 价格档 | PASS | 新视频仅 opendesign:happywan-lite / 480p / 16:9 / 5s，$0.0095/条；沿用既有 accepted 首帧，不新增首帧付款 |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.0030 + video $0.0285；budgetUsd $0.0315（本批首帧已付，仅记录） / hardCapUsd $0.06；未超 cap |
| attempts | 6 条 | 6 条 = 首帧 3 条成功（$0.0030）+ 视频 3 条成功（$0.0285）；无失败、无拒收、无重试。 |
| 首帧 | PASS | 3 张 accepted，沿用既有付费首帧；工作单原始 attempt 状态历史不改写 |
| 片段 / 人工复核 | PASS | 终版 clips u1/u2/u3 均 pass；逐条接触表 + ffprobe + 目视 + STT/VAD 后终版 3/3；`data/xl/ch14/seg09/review.md`、`stt-summary.txt` |
| 字幕 / ASS | PASS | 3 条实际烧录字幕与 subtitleTimings 对应，事件全 Default、未使用 Elevated；无需强制换行的超宽字幕；3 条字幕逐张目视正常。 |
| STT / 声音硬项 | PASS | narration-only u1/u2 仅字幕【】不念：u1 STT 低置信「好」（−1.500/0.517）、u2 返回 0 段，Silero VAD 均 0 段，不构成朗读人声。现场对白 u3 新来的设计师「林姐和顾总，站在一起就是一幅画。」STT 命中（局部 1.20–3.70，即全局 11.20–13.70）；STT 同音「临姐」不改定稿「林姐」。前景左侧女声开口，背景林晚未开口。无 inner。 |
| audio-qc | PASS（warn 保留） | 成片 integrated −25.3 LUFS / true peak −7.4 dBFS（通过，2 warn：整体偏轻；u2→u3 响度差 8.9 LU >3）。原带 clips EBU：u1 −30.8/−8.0、u2 −29.1/−7.3、u3 −20.2/−7.8。旁白/纯环境多条偏轻原样记录，不压响度、不丢音轨。 |
| 章节画布 | PASS | `data/xl/ch14/canvas.json` → s09-final；独立只读 canvas-check-v5b 核 asset id/bytes/SHA-256 本地匹配，210 nodes / 294 edges，旧终版未覆盖 |
| 成本对账 | matched=false（规则严格比较） | 见下「成本审计」 |

## 偏差 / 证据 / 备注

- 无拒收、无重试、无脚本改写定稿。
- 本段终版工作单 checks 20 条：19 pass、1 warn、0 条历史拒收 fail 留档（不删除、不改写成 pass；终版验收与 verify 通过基于终版 clips 与实际成片，不掩盖已付费拒收）。verify 工具提示：无。
- STT 为 faster-whisper small 抽检，用于校时与验声证据，不是真人听审/音色鉴定；同音误识不改定稿。Silero VAD 对 narration-only 终版 5 unit 全 0 段。原始字词与声学指标见 `temp/xl-ch14-v5b/stt/stt.json`、`temp/xl-ch14-v5b/logs/voice-qc.json`、`voice-spectral-qc.json`、`ebu-final.txt`、`vad-check-v5b.json`。
- 字幕换行 17/17 张终版成片抽帧已人工目视，记录 `temp/xl-ch14-v5b/final-review/SUBTITLE_VISUAL_CHECK.md` 与预览 SHA manifest。ASS 通用样式里保留未引用的 Elevated 定义，无任何事件使用它；所有事件 Default。
- 自动验证原始输出：`temp/xl-ch14-v5b/logs/validate-ch14_seg09.log`、`verify-ch14_seg09.log`。验证只读复核，未重新生成、重烧、调响度或改稿。

## 成本审计（共享余额差 ≠ 单段花费）

共享账号余额读数：开工前 $21.654（2026-12-26T16:32:48.888Z）→ 核验前 $21.4925（2026-12-26T17:32:00.307Z），整批差 $0.1615。按规则 matched=|deltaUsd−attemptsSumUsd|<0.0005：false（delta 是批次级读数，不归给单段）。整批 workorders attempts 累计 $0.1765（0.0150 已付首帧 + 0.1615 新视频），余额差恰好等于新视频 17 次付费生成 $0.1615，不含余额快照前已付首帧 $0.015；差 $-0.0150 即已付首帧。batchMatched=false（|0.1615−0.1765|>0.0005），另记 deltaEqualToIncrementalClipAttempts=true。逐段成本以 attempts 合计与 workorder.costUsd 为准，不用共享余额差报单段花费。

## 自动检查

```
结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
