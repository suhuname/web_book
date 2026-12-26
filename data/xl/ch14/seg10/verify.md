# ch14_seg10 《空气都是甜的》全链验证（xl-verify-evolve · v5b）

- 验证时间：2026-12-26T17:33:29.739Z
- 工作单：`data/workorders/ch14_seg10.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder exit0；结论：通过（警告 0 项））
- 规则：**v5（2026-12-26）**——旁白只上字幕【…】不念；现场对白逐字 + 音效；inner 画外林晚原声；只追加字幕显示层换行，不改原文。未回改旧段、未改技能硬规则。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0–5 / 5–10 / 10–15；每 unit durationSec=5；`data/xl/ch14/seg10/trim/concat.mp4` 与 `list.txt` |
| 成片 15.000s / 854×480 / 24fps / 360 帧 h264 yuv420p + AAC stereo 48000Hz 15.000s | PASS | `assets/renders/ch14/ch14_seg10_15s.mp4`；原带 HappyWan 音轨保留，AAC 128k 重编码，不另配乐、不 `-an` |
| 价格档 | PASS | 新视频仅 opendesign:happywan-lite / 480p / 16:9 / 5s，$0.0095/条；沿用既有 accepted 首帧，不新增首帧付款 |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.0030 + video $0.0285；budgetUsd $0.0315（本批首帧已付，仅记录） / hardCapUsd $0.06；未超 cap |
| attempts | 6 条 | 6 条 = 首帧 3 条成功（$0.0030）+ 视频 3 条成功（$0.0285）；无失败、无拒收、无重试。入账顺序 u1/u3/u2。 |
| 首帧 | PASS | 3 张 accepted，沿用既有付费首帧；工作单原始 attempt 状态历史不改写 |
| 片段 / 人工复核 | PASS | 终版 clips u1/u2/u3 均 pass；逐条接触表 + ffprobe + 目视 + STT/VAD 后终版 3/3；`data/xl/ch14/seg10/review.md`、`stt-summary.txt` |
| 字幕 / ASS | PASS | 3 条实际烧录字幕与 subtitleTimings 对应，事件全 Default、未使用 Elevated；仅 seg10 u3 inner 在 ASS 显示层首个逗号后换 2 行（预览 u3）；首行（、次行……），定稿/timings 原文不动。 |
| STT / 声音硬项 | PASS | 3/3 unit 为林晚画外内心独白（inner），终版确有连续、可懂人声且完整，非环境拟音、林晚画面闭唇：u1「我觉得一切都美好得不像真的。」STT 1.56–4.54（「得」同音误识为「的」）；u2「那几天，我觉得连空气都是甜的。」STT 局部 0.64–1.28 + 1.92–3.54，即全局 5.62–8.54；u3「早晨那杯温度刚好的拿铁，午休时恰好路过的他，下班顺路送我的车……」STT 三个小句覆盖局部 0–4.92，即全局 10.00–14.92（个别同音字不改稿）。本段无 narration。 |
| audio-qc | PASS（warn 保留） | 成片 integrated −18.7 LUFS / true peak −6.1 dBFS（通过，1 warn：整体仍略低于 −18 建议下界）。原带 clips EBU：u1 −19.1/−8.8、u2 −18.8/−7.5、u3 −18.4/−6.2；全部 I<−18 的记录边界。 |
| 章节画布 | PASS | `data/xl/ch14/canvas.json` → s10-final；独立只读 canvas-check-v5b 核 asset id/bytes/SHA-256 本地匹配，210 nodes / 294 edges，旧终版未覆盖 |
| 成本对账 | matched=false（规则严格比较） | 见下「成本审计」 |

## 偏差 / 证据 / 备注

- 声线听感保留项（硬项 PASS，不等于主观声线已被证明）：本批 inner 整体 RMS −19.08~−17.39 dBFS 均比同角色现场干声参考 07u1 −20.07 更响；本批 inner EBU −19.1~−17.2 LUFS 也不比干声 −20.1 更低；本批 inner 频谱质心 386~502 Hz 全低于干声 567 Hz，仅作偏暗、内收的弱辅助，不能鉴定气声或混响。尾窗余能代理（仅辅助，不是混响/气声鉴定）：10u1 词尾 4.54s 后 50–150ms 残余 −28.90 dBFS，比本人声均值 −18.33 低 10.57 dB，高于底噪 8.95 dB；同角色干声参考 07u1 词尾 4.76s 后残余 −35.26 dBFS，比人声均值 −20.07 低 15.19 dB、仅高于底噪 3.22 dB。两相对照，10u1 尾窗更持久，弱偏正向但非混响唯一证据。10u2 第一处短停（局部 1.28s 后）残余 −21.09 dBFS 仅低于本人声均值 −17.46 3.63 dB，可为呼气或余响；句尾 3.54s 后残余 −34.29 dBFS，比人声低 16.83 dB。10u3 未检到可用的 ≥180ms 词间停顿，尾窗代理不适用。本地无真人听审及专业混响工具，不能声称「更轻／气声更多／明显重混响」已客观验证或专业听审通过；保留为听感风险披露。
- 本段终版工作单 checks 20 条：19 pass、1 warn、0 条历史拒收 fail 留档（不删除、不改写成 pass；终版验收与 verify 通过基于终版 clips 与实际成片，不掩盖已付费拒收）。verify 工具提示：无。
- STT 为 faster-whisper small 抽检，用于校时与验声证据，不是真人听审/音色鉴定；同音误识不改定稿。Silero VAD 对 narration-only 终版 5 unit 全 0 段。原始字词与声学指标见 `temp/xl-ch14-v5b/stt/stt.json`、`temp/xl-ch14-v5b/logs/voice-qc.json`、`voice-spectral-qc.json`、`ebu-final.txt`、`vad-check-v5b.json`。
- 字幕换行 17/17 张终版成片抽帧已人工目视，记录 `temp/xl-ch14-v5b/final-review/SUBTITLE_VISUAL_CHECK.md` 与预览 SHA manifest。ASS 通用样式里保留未引用的 Elevated 定义，无任何事件使用它；所有事件 Default。
- 自动验证原始输出：`temp/xl-ch14-v5b/logs/validate-ch14_seg10.log`、`verify-ch14_seg10.log`。验证只读复核，未重新生成、重烧、调响度或改稿。

## 成本审计（共享余额差 ≠ 单段花费）

共享账号余额读数：快照 before $21.654（2026-12-26T16:32:48.888Z）→ 核验前 $21.4925（2026-12-26T17:32:00.307Z），整批差 $0.1615。按规则 matched=|deltaUsd−attemptsSumUsd|<0.0005：false（delta 是批次级读数，不归给单段）。整批 workorders attempts 累计 $0.1765（0.0150 已付首帧 + 0.1615 新视频），余额差恰好等于新视频 17 次付费生成 $0.1615，不含余额快照前已付首帧 $0.015；差 $-0.0150 即已付首帧。batchMatched=false（|0.1615−0.1765|>0.0005），另记 deltaEqualToIncrementalClipAttempts=true。逐段成本以 attempts 合计与 workorder.costUsd 为准，不用共享余额差报单段花费。

## 自动检查

```
结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
