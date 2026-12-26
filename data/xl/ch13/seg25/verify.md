# ch13_seg25 《咖啡厅那天》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T14:18:34.038Z
- 工作单：`data/workorders/ch13_seg25.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg25_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS（工作单 params） | 工作单 params 为 opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0325 = frame $0.004 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 7 条 | frame success 3 + clip success 3；failed attempts 1 条 |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；2fps 10 格接触表 + t0..t4 抽帧；`data/xl/ch13/seg25/review.md` |
| 声音 / 字幕 | PASS | 4 条字幕；v3：内心独白（）/旁白【】/现场对白无括号；STT 逐 unit 复听（含 9 条重生成），subtitleTimings 按词级校正；原带 AAC，无背景音乐；negative 含背景音乐、配乐、BGM |
| audio-qc | 见 checks | audio-qc：u1 clip              -19.1        -5.7；u2 clip              -19.6        -4.9；u3 clip              -19.2        -4.6；final 15s            -19.3        -2.6；⚠ 成片 integrated -19.3 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s25-final；成片仅挂 outputAsset、不重新生成 |

## 偏差 / 备注

- 失败 attempts：frame u2 attempt 1: 首帧 QC 不通过（归因 frame）：前景林晚的背影被画成裸肩、长披发，不是深蓝礼服低马尾（该 unit 只带顾深参考）。旧候选 temp/xl-ch13-rem/rejected/ch13_seg25_u2_frame_v1.jpg。。

- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT。未逐条人工听校回音/混响听感；试听以用户为准。
- STT：seg19 u3「顾深——」识别成同音「顾生」（nsp 0.007）与 seg31 u2 短句「你看。」0.32s 已人工按词级校正并记 warn。
- 成本审计：开工前余额 $23.504（共享账号，2026-12-26T11:22:19Z）→ 收尾 21.83；期间同账号有并行 ch14 消耗，单段 matched 仅作参考；本段 attempts 合计 = costUsd，重试实感支付另见余额逐次核对。详见 BATCH_REPORT_11-38.md。
- v3 归属以各 unit dialogues[].kind 为准。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 1 项）
```
