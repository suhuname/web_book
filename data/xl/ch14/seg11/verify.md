# ch14_seg11 《同一个格子间》全链验证（xl-verify-evolve · v5b）

- 验证时间：2026-12-26T17:33:30.363Z
- 工作单：`data/workorders/ch14_seg11.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder exit0；结论：通过（警告 0 项））
- 规则：**v5（2026-12-26）**——旁白只上字幕【…】不念；现场对白逐字 + 音效；inner 画外林晚原声；只追加字幕显示层换行，不改原文。未回改旧段、未改技能硬规则。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0–5 / 5–10 / 10–15；每 unit durationSec=5；`data/xl/ch14/seg11/trim/concat.mp4` 与 `list.txt` |
| 成片 15.000s / 854×480 / 24fps / 360 帧 h264 yuv420p + AAC stereo 48000Hz 15.000s | PASS | `assets/renders/ch14/ch14_seg11_15s.mp4`；原带 HappyWan 音轨保留，AAC 128k 重编码，不另配乐、不 `-an` |
| 价格档 | PASS | 新视频仅 opendesign:happywan-lite / 480p / 16:9 / 5s，$0.0095/条；沿用既有 accepted 首帧，不新增首帧付款 |
| 成本 / 预算 | PASS | costUsd $0.041 = frame $0.0030 + video $0.0380；budgetUsd $0.0315（本批首帧已付，仅记录） / hardCapUsd $0.06；未超 cap |
| attempts | 7 条 | 7 条 = 首帧 3 条成功（$0.0030）+ 视频 4 次付费生成（$0.0380）。最终采用 u1 att1、u2 att1、u3 att2；u3 att1 已付费但验收拒收，成本留存，实际拒收重试 1 次。 |
| 首帧 | PASS | 3 张 accepted，沿用既有付费首帧；工作单原始 attempt 状态历史不改写 |
| 片段 / 人工复核 | PASS | 终版 clips u1/u2/u3 均 pass；逐条接触表 + ffprobe + 目视 + STT/VAD 后终版 3/3；`data/xl/ch14/seg11/review.md`、`stt-summary.txt` |
| 字幕 / ASS | PASS | 3 条实际烧录字幕与 subtitleTimings 对应，事件全 Default、未使用 Elevated；仅 seg11 u1 inner 在 ASS 显示层逗号后换 2 行（预览 u1），次行以整句及）收尾，无字面反斜杠；原文/timings 不改。 |
| STT / 声音硬项 | PASS | u1/u3 为林晚画外内心独白（inner），终版确有连续可懂人声、内容完整、非环境拟音且林晚画面闭唇：u1「还有他偶尔发来的消息，只有三两个字，却能让我开心一整天。」STT 局部 0–4.88（即全局 0.00–4.88）三小句全覆盖；u3 retry「可因为身边多了一个人，我的一切都变得不一样了。」STT 局部 0–4.84（全局 10.00–14.84）全中，avg_logprob −0.301、no_speech_prob 0.010。u2 为 narration-only：【明明还是同一条上下班的路，同一个格子间。】只上字幕不念，STT 仅低置信「好」（−1.504/0.584）、Silero VAD 0 段。 |
| audio-qc | PASS（warn 保留） | 成片 integrated −18.6 LUFS / true peak −4.6 dBFS（通过，3 warn：整体偏轻；u1→u2 响度差 12.8 LU >3；u2→u3 响度差 11.2 LU >3）。终版原带 EBU：u1 −17.2/−4.5、u2 −30.0/−7.5、u3 retry −18.8/−7.7。u2 旁白不念仅余环境声，保留原带不加响亮化。 |
| 章节画布 | PASS | `data/xl/ch14/canvas.json` → s11-final；独立只读 canvas-check-v5b 核 asset id/bytes/SHA-256 本地匹配，210 nodes / 294 edges，旧终版未覆盖 |
| 成本对账 | matched=false（规则严格比较） | 见下「成本审计」 |

## 偏差 / 证据 / 备注

- 偏差：u3 att1 技术验声拒收——应听到林晚画外 inner，旧 raw STT 仅低置信「下礼拜」（avg_logprob −1.746、no_speech_prob 0.483），Silero VAD 0 段，约仅 4% 帧高于底噪 ≥10 dB（其余成功 inner 为 35%–59%），判漏声。旧 raw 留档 assets/renders/ch14/seg11/raw/u3.v1.mp4，旧候选/结果 temp/xl-batch/run/ch14_seg11/videos/u3.v1.mp4 与 clips-result-u3.v1.json；脚本 temp/xl-ch14-v5b/reject-seg11-u3.mjs。重试 job 8b475718-3e89-4bfe-9a2b-ed24c0aa1563 约 166s，终版入账 att-clip-u3-2 并写回 raw/u3.mp4。声线听感保留项：与同角色干声参考相比，本批 inner 整体更响（RMS −19.08~−17.39 对比 −20.07；本段 u1 EBU −17.2 对比干声 −20.1）；本批质心 386~502 Hz 偏暗仅弱辅助，不能鉴定气声/混响。u1 无长静隙，尾窗余能代理不适用；u3 retry 词尾 4.84s 后 50–150ms 残余 −38.65 dBFS≈底噪 −38.78，衰减 19.57 dB，不支持「明显更重混响」。无真人听审，硬项通过但「更轻／气声更多／明显重混响」未被客观一致证实，保留为听感风险，不宣称专业听审通过。
- 本段终版工作单 checks 22 条：20 pass、1 warn、1 条历史拒收 fail 留档（不删除、不改写成 pass；终版验收与 verify 通过基于终版 clips 与实际成片，不掩盖已付费拒收）。verify 工具提示：无。
- STT 为 faster-whisper small 抽检，用于校时与验声证据，不是真人听审/音色鉴定；同音误识不改定稿。Silero VAD 对 narration-only 终版 5 unit 全 0 段。原始字词与声学指标见 `temp/xl-ch14-v5b/stt/stt.json`、`temp/xl-ch14-v5b/logs/voice-qc.json`、`voice-spectral-qc.json`、`ebu-final.txt`、`vad-check-v5b.json`。
- 字幕换行 17/17 张终版成片抽帧已人工目视，记录 `temp/xl-ch14-v5b/final-review/SUBTITLE_VISUAL_CHECK.md` 与预览 SHA manifest。ASS 通用样式里保留未引用的 Elevated 定义，无任何事件使用它；所有事件 Default。
- 自动验证原始输出：`temp/xl-ch14-v5b/logs/validate-ch14_seg11.log`、`verify-ch14_seg11.log`。验证只读复核，未重新生成、重烧、调响度或改稿。

## 成本审计（共享余额差 ≠ 单段花费）

共享账号余额读数：快照 before $21.654（2026-12-26T16:32:48.888Z）→ 核验前 $21.4925（2026-12-26T17:32:00.307Z），整批差 $0.1615。按规则 matched=|deltaUsd−attemptsSumUsd|<0.0005：false（delta 是批次级读数，不归给单段）。整批 workorders attempts 累计 $0.1765（0.0150 已付首帧 + 0.1615 新视频），余额差恰好等于新视频 17 次付费生成 $0.1615，不含余额快照前已付首帧 $0.015；差 $-0.0150 即已付首帧。batchMatched=false（|0.1615−0.1765|>0.0005），另记 deltaEqualToIncrementalClipAttempts=true。逐段成本以 attempts 合计与 workorder.costUsd 为准，不用共享余额差报单段花费。

## 自动检查

```
结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
