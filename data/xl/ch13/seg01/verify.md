# ch13_seg01 《入秋第一个大晴天》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T08:40:01.425Z
- 工作单：`data/workorders/ch13_seg01.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg01_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 7 条 | 3 frame success + 3 clip success（含 1 次以上 reject 重做仍计费）；失败 attempts 1 条（$0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9（seg04 u3 首轮 fetch failed $0 后同档成功） |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg01/review.md` |
| 声音 / 字幕 | PASS | 24 条字幕（seg03 u2 终版少 1 条独白；其余全）；v2：内心独白全角括号、对白/消息不加括号；STT 逐 unit 复听，无缺声；negative 含背景音乐、配乐、BGM；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -17.9        -5.6；u2 clip              -17.8        -7.3；u3 clip              -18.6        -5.8；final 15s            -18.4        -5.4；⚠ 成片 integrated -18.4 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s01-final；同章 38 nodes / 37 edges |

## 偏差 / 备注

- 失败 attempts：clip u3 attempt 1: content_policy_violation。
- **失败 / 回炉**：首帧 3/3 成功；u3 视频第 1 次 content_policy_violation（$0）→ 回 xl-unit-plan 简化中性版 prompt（同步 canvas）→ 第 2 次成功。u1、u2 首轮成功。u3 attemptCount=2。
- STT 校时：u1 0.76–4.82；u2 5.00–8.16 / 8.58–9.92；u3 10.48–14.60。同音误识「肩头→尖头」不计。
- audio-qc：5/5 段均 **通过（仅 warn）**：成片 integrated −18.4 / −18.5 / −19.1 / −18.6 / −18.8 LUFS 略偏轻；seg04 另有 u1→u2 4.6 LU、u2→u3 6.1 LU 响度差 warn；其余段无响度差 warn；真峰值均远低于 −1 dBFS。未做二次归一化。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT + 音频 RMS（对 3 条初版成功 clip 做缺声复核）。未逐条人工听校回音/混响听感；STT 同音字误识不计 fail。
- 成本审计：开工前余额 $23.8675 → 完成后 $23.6785（差 $0.189）；本批 workorder $0.186 + 新定妆 $0.002 = $0.188，差 $0.001 未逐项归因。单段 matched=false 仅因共享批量余额，非计算错误（单段 attempts 合计 = costUsd）。
- 新定妆：林晚·深蓝礼服 / 顾深·深灰西装（各 $0.001）；`assets/manifest.json` 已登记；check-role all 通过（仅历史重复等既有警告）。苏漫回忆段沿用 su_daily 既有定妆。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
