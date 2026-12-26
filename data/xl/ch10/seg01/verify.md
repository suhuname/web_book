# ch10_seg01 《有什么不一样了》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T12:04:17.083Z
- 工作单：`data/workorders/ch10_seg01.json`
- 结论：**PASS**（3/3 PASS；validate-workorder + verify-workorder 均通过）
- 用户授权：2026-12-25「试下生成第十章的第一个片段」

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch10/ch10_seg01_15s.mp4`（1,576,587 B，sha256 b15bf995db2ccbcd…）；ffprobe video 15.000 / audio 15.000 / 2ch / 48000Hz；不另配乐、不 -an，原带音轨保留 |
| 最低价档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 opendesign:nano-banana-3-lite 1K |
| 成本 / 预算 | PASS（对账差说明见下） | costUsd $0.041 = attempts 合计 $0.041；budgetUsd $0.0315；hardCapUsd $0.06。明细：首帧 3×$0.001 + 视频 3×$0.0095 + u1 重试 1×$0.0095 = $0.041 |
| 实际花费 / costAudit | 本单 $0.041；matched=false（并行干扰） | 26.437→26.393，delta $0.044；差额 $0.003 = 同章 s02 并行首帧 2×$0.001（当时项目 totalCostUsd .043 = 本单 .041 + s02 .002）+ 3 位小数显示取整约 .001；未把并行费用算入本单 |
| attempts | PASS | 7 条：frame 3 success；clip success 3（u1 v2 / u2 / u3）+ clip failed 1（u1 v1 reject，$0.0095 仍计入）；retry 1 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（u1 首帧在 prompt-only 回炉后复用，未新增 $0.001） |
| 片段 | PASS | 3/3 pass；u1 v1 因嘴唇随独白张合 REJECT（归因 prompt，已留档 raw/u1.v1.mp4）；u1 v2 8fps 嘴部接触表全程闭唇 → PASS（warn：目光落杯略弱） |
| 内心独白（新规） | PASS | 3 条 `kind:"inner"`，林晚第一人称，均有 `speaker/text`；prompt 含固定声线短语 + 原文 + 画外音 + 嘴唇闭合不对口型；有音效；negative 含背景音乐、配乐、BGM；negative 不含旁白；audioPolicy=subtitle-only 不设 generateAudio |
| STT 抽听 | PASS | 本地 faster-whisper small：u1 [0.60–4.56]「风波平息后的日子，我的一切似乎恢复了正常。」/ u2 [1.02–4.66]「但我心里清楚，有什么东西不一样了。」/ u3 [0.58–4.70]「可那时的我还不知道，真相远比我想象的更复杂。」；成片 [0.62–4.66]/[6.06–9.90]/[10.66–14.78] 均逐字命中；无持续 BGM 层（0.1s RMS：说话 −15~−25 dBFS，句首/尾 −37~−40） |
| 字幕 | PASS | 3 条 ASS（0:00:00.60→0:00:04.66 / 0:00:06.02→0:00:09.90 / 0:00:10.58→0:00:14.78，两位厘秒）；成片抽听尾音后由 unit 级 STT 尾点延长重烧（$0）；preview_u1/u2/u3 已肉眼核字幕完整不压脸 |
| 音轨 QC | PASS（warn 1） | audio-qc：u1 −18.6 / u2 −18.2 / u3 −18.9 / final −18.8 LUFS，真峰值 −7.3/−7.1/−8.7/−7.2 dBFS；final −18.8 略低于建议 −18~−14 → warn，未改音量/未叠乐 |
| 章节画布 | PASS | `data/xl/ch10/canvas.json` → proj-2532c180 / canvas-1；s01-final 挂最新成片 asset `assets/videos/ch10_seg01_15s-f1a9e5.mp4`（asset asset-bb794f1d）；片段节点沿用 ch10_seg01 旧脚本 frame-u*/video-u*；未新建分段 project、未碰并行 s02 节点 |

## 过程要点

- 先做 ch10 开篇 15s：『风波平息后的日子，我的一切似乎恢复了正常。』→『但我心里清楚，有什么东西不一样了。』→『可那时的我还不知道，真相远比我想象的更复杂。』（第三句为第一人称改写，事实/情绪不变）。
- v1 u1 有独白声音，STT 逐字命中；但 8fps 嘴部特写给到约 3.5–4.4s 嘴唇随独白张合 → 判 REJECT，归因 prompt。回 `xl-unit-plan` 强化闭唇约束并去掉呼气，声音段改标画外音并加口型 negative；首帧复用；复闸后 u1 第 2 次 $0.0095 → v2 PASS。u2/u3 未重做。
- 成片 3 条独白均为林晚固定声线短语软约束（女声、文案逐字命中）；未与参考声纹做相似度比对。
- 未改正文/分镜、未改技能/模型/价格策略。同章 ch10_seg02 正在并行制作（非本单）；本单不干预其节点/台账。

## 自动检查

```
== validate-workorder: ch10_seg01 ==

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

## 人工复核

- 预览：`assets/renders/ch10/ch10_seg01_15s_preview.png`、`..._preview_u1.png` / u2 / u3（三句字幕完整、不压脸、白字黑描边）。
- 接触表：`data/xl/ch10/seg01/review/seg_sheet30.jpg`、`u1_v2_mouth_zoom.jpg`、`u1_v2_face25.jpg`、v1 留档 `u1_v1_mouth_zoom.jpg`。
- STT：`temp/xl-batch/run/ch10_seg01/audio/stt.json`、`stt-final.json`；摘要 `data/xl/ch10/seg01/review/audio-stt.txt`。
