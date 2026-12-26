# ch11_seg01 《迟迟没有迈出脚步》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T14:28:05.699Z
- 工作单：`data/workorders/ch11_seg01.json`
- 结论：**PASS**（3/3 PASS；validate-workorder + verify-workorder 均通过）
- 用户授权：2026-12-25「你试下生成第十一章的第一个片段」

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch11/ch11_seg01_15s.mp4`（1,799,381 B，sha256 0867cdbc05ab1681…）；ffprobe video 15.000 / audio 15.000 / 2ch / 48000Hz；不另配乐、不 -an，原带音轨保留 |
| 最低价档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 opendesign:nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.06 = attempts 合计 $0.06；budgetUsd $0.0315（基准）；hardCapUsd $0.06（用满）。明细：首帧 3×$0.001 + 视频 6×$0.0095（v1 3 条旧措辞 + v2 3 条新规回炉）= $0.06 |
| 实际花费 / costAudit | matched=false（并行花费污染） | $25.9889 → $25.5944，delta $0.3945；本单内部 = $0.06（attempts 9 条）；差额来自另一 session 的 ch10 seg03–23 批量 + ch11_seg02 并行花费，不可归因本单 |
| attempts | PASS | 9 条：frame success 3（$0.001×3）+ clip success 3（v1，$0.0095×3）+ clip success 3（v2，$0.0095×3）；attemptCount 均 2（第 2 次尝试），无失败尝试 |
| 首帧 | PASS | 3 张 v1 accepted 1344×756 16:9（nano-banana-3-lite @ lin_cf）；v2 复用未重做 |
| 片段 | PASS | 3/3 pass；u1 中景写字楼下仰头看玻璃门、捏包带迟疑；u2 近景抬眼望楼上→垂眼；u3 脸部近景目光低垂→缓缓闭眼→眉头轻蹙 |
| 内心独白（新规 + 晚新规声线） | PASS | 三条均林晚第一人称 `kind:"inner"`（共 57 字 ≤70）；prompt 含固定声线短语 + voice-cast「内心独白声线」原句（更轻更内收、气声更多、更慢更小；回音明显更重、空灵空间混响、尾音余响；双唇紧合、嘴唇静止不对口型）+ 原文；negative 含背景音乐、配乐、BGM + 口型类词，未压回音/混响 |
| STT 抽听 | PASS | 本地 faster-whisper small（v2）：u1 [0.00–4.76]「周一早上,我站在公司楼下,迟迟没有卖出脚步。」（迈→卖 同音误识）；u2 [0.48–4.66]「昨晚我几乎一夜没睡,脑子里反复回放那句话。」；u3 [0.00–4.92]「他说,我找了你三年,每一个字都刻在我脑海里。」逐字命中 |
| 字幕 | PASS | 3 条 ASS（0:00:00.32→0:00:04.86 / 0:00:05.62→0:00:09.74 / 0:00:10.20→0:00:14.94，两位厘秒）；按 v2 STT + 0.02s RMS 活动段对音校正；preview 3 张肉眼核字幕完整不压脸 |
| 音轨 QC | PASS（warn 1） | audio-qc：u1 −15.8 / u2 −19.3 / u3 −19.9 / final −17.9 LUFS，真峰值 −5.0 / −7.8 / −6.8 / −5.2 dBFS；**warn：u1 → u2 响度差 3.5 LU > 3**（未归一化/未叠乐）；final 在 −18~−14 内 |
| clip-review 听感 warn | warn | 内心独白回音／混响尾音衰减粗略测量 v1→v2 无显著差异（u1 0.5→−1.1 / u2 1.8→1.7 / u3 −0.3→0.6 dB 高于底噪）；prompt 已含原句（软约束）；无现场对白可比；attempt 2/3 + hardCap 用满，不再重跑 |
| 章节画布 | PASS | **第十一章新建** `data/xl/ch11/canvas.json` → proj-e2eaf005 / canvas-1（第十一章 · 全章）；节点 ref-lin_cf（x80）/ s01-frame-u1..3（x676, y 80/421/762）/ s01-video-u1..3（x1292）/ s01-final（x1908, y80，asset `assets/videos/ch11_seg01_15s-f4b3af.mp4` / asset-2c0113e5）；同画布另有另一 session 的 seg02 节点（s02-*），未相扰 |

## 过程要点

- 内容：ch_11 开篇两个自然段 → 周一清晨星澜文化写字楼下；u1「周一早上，我站在公司楼下，迟迟没有迈出脚步。」u2「昨晚我几乎一夜没睡，脑子里反复回放那句话。」u3「他说，我找了你三年。每一个字都刻在我脑海里。」（周明「早啊，林晚！」等对白留给 seg02，15 秒不塞三条对白）。
- **v1 → v2 回炉**：v1 三条视频 21:56–22:03 生成；22:05 另一 session 落地 2026-12-25 晚「内心独白声线」新规（voice-cast 原句 + check-prompts/verify-workorder 断言 回音/混响 + 更轻/更内收/气声）。本段未交付 → 按新规重写 prompts.md + units[].prompt（固定声线短语后紧接原句），同步 canvas 节点 s01-video-u{1,2,3} 的 prompt（改 prompt 后必须同步节点，否则重跑仍用旧词），首帧复用（$0），同档重跑 3 条（$0.0285，attempt 2/3，硬顶用满）。v1 raw/成片/字幕/预览留档 `data/xl/ch11/seg01/_backup_v1/`、`assets/renders/ch11/seg01/raw/u{1,2,3}.v1.mp4`；clips[] v1 记 reject。
- 事故：回炉后第一次「collect」脚本看到节点 completed 直接接管旧资产、没有重提交，clips-result 写回 v1 jobId（假进度）；改为显式 POST run + 断言新 asset.relativePath ≠ 旧 asset 后才收。教训：**重跑节点不看 status，直接 run 并断言新 asset**。
- 口型：三条均画外独白；5fps 25 格 mouth sheet 复核闭唇无对口型（u2 亦通过）；首帧/视频 vision 复核无字、服装对（低马尾/白T/米色亚麻衬衫）。
- 声音：只写人物说话声（林晚内心独白，画外音）+ 音效；negative 压配乐未压回音；audioPolicy=subtitle-only 不设 generateAudio；原带 AAC 保留。
- 未改正文/分镜；未改技能版本/模型/价格策略。与另一 session 的 ch10 seg03–23 批量、ch11_seg02 并行制作；共享文件（ledger/PROGRESS/STATUS）按 id upsert，未覆盖他人记录。

## 自动检查

```
== validate-workorder: ch11_seg01 ==

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

## 人工复核

- 预览：`assets/renders/ch11/ch11_seg01_15s_preview.png`、`..._preview_u1/u2/u3.png`（3 条字幕完整、白字黑描边、不压脸）。
- 接触表：`data/xl/ch11/seg01/review/seg_sheet30.jpg`、`u{1,2,3}_sheet10.jpg`、`u{1,2,3}_mouth25.jpg`（5fps 25 格）、`u{1,2,3}_t0..t5.jpg`。
- STT：`temp/xl-batch/run/ch11_seg01/audio/stt.json`；摘要 `data/xl/ch11/seg01/review/audio-stt-v2.txt`；v1 旧摘要 `audio-stt.txt`。
- 留档：`data/xl/ch11/seg01/_backup_v1/`（v1 成片/ass/preview/review/subtitle-timings/stitch-probe）。
