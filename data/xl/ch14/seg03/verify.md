# ch14_seg03 《猜的》全链验证（xl-verify-evolve，v5）

- 验证时间：2026-12-26T15:51:00.176Z
- 工作单：`data/workorders/ch14_seg03.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）
- 规则：**v5（2026-12-26）**——旁白只上字幕【…】、不念；现场对白逐字 + 音效；不改旧 v3/v4 单与旧成片。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch14/ch14_seg03_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K（沿用 accepted） |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 7 条 | 3 frame success + 3 clip success；失败 attempts 1 条 |
| 首帧 | PASS | 3 张 accepted（`assets/keyframes/ch14/seg03/u1..3_f.png`） |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch14/seg03/review.md` |
| v5 声音 / 字幕 | PASS | 旁白 2 条只上字幕、不念（subtitle / subtitleTimings / ASS 用【】，prompt 无旁白原文 / 「旁白 / 叙述者」声线句）；现场对白 3 条逐字：林晚「你怎么知道我今天想喝这个？」 / 顾深「猜的。」 / 顾深「猜对了就赚到了。」；negative 含背景音乐、配乐、BGM；原带 AAC |
| STT 抽检 | 见 review.md / stt-summary.txt | 旁白只上字幕不出声；现场对白与逐字文本比对结果见 `data/xl/ch14/seg03/stt-summary.txt` |
| audio-qc | 见 checks | audio-qc：u1 clip              -38.3       -20.9；u2 clip                -19        -6.3；u3 clip              -16.7        -3.4；final 15s            -18.6        -3.5；⚠ 成片 integrated -18.6 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u1 → u2 响度差 19.3 LU > 3；结论：通过（警告 2 项）（warn 不 fail） |
| 章节画布 | PASS | data/xl/ch14/canvas.json → s03-final（v5 成片）；仅章节画布 |

## 偏差 / 备注

- 失败 attempts：clip u3 attempt 1: job error: job error: fetch failed。
- warn：xl-happywan(warn): u3 attempt 1 失败：error / job error: fetch failed；job 2ce65b47-9863-4073-8815-775a951720c8 totalCostUsd $0（平台记录）；attemptCount=1<3，回 xl-video-gate 复闸后同档重试。
- xl-stitch-audio(warn): audio-qc：u1 clip              -38.3       -20.9；u2 clip                -19        -6.3；u3 clip              -16.7        -3.4；final 15s            -18.6        -3.5；⚠ 成片 integrated -18.6 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u1 → u2 响度差 19.3 LU > 3；结论：通过（警告 2 项）
- v5 转换：本段原 v3 计划（2026-12-26 21:12Z）按新规改写 prompt（去旁白原文 / 声线句）并重过 gate；首帧 / 对白 / 字幕文本 / subtitleTimings 时段不变（STT 校时除外）；旧 v3 check 记录保留为历史。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + audio-qc + faster-whisper STT 逐字抽检。
- 成本审计：开工前余额 $21.8145 → 完成后 $21.664（差 $0.1505）；本批 5 段 workorder 合计 $0.167。同一时段有并发其他花费（seg01 返工 / 衣橱候选），余额差不是本批独占，matched=false 原样记录；本批逐段 attempts 自洽并以 job totalCostUsd 为据。
- 本批沿用既有定妆，不新增 role-lock 花费；seg02 u2 旧 v3 clip（$0.0095）作废留档 raw/u2.v1.mp4 并入账。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
