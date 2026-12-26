# ch13_seg04 《确实很配》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T08:40:03.443Z
- 工作单：`data/workorders/ch13_seg04.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg04_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0505 = frame $0.003 + video $0.0475；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 10 条 | 3 frame success + 5 clip success（含 1 次以上 reject 重做仍计费）；失败 attempts 2 条（$0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9（seg04 u3 首轮 fetch failed $0 后同档成功） |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg04/review.md` |
| 声音 / 字幕 | PASS | 24 条字幕（seg03 u2 终版少 1 条独白；其余全）；v2：内心独白全角括号、对白/消息不加括号；STT 逐 unit 复听，无缺声；negative 含背景音乐、配乐、BGM；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -19.2        -8.8；u2 clip              -23.8        -4.7；u3 clip              -17.7        -4.9；final 15s            -18.6        -4.5；⚠ 成片 integrated -18.6 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u1 → u2 响度差 4.6 LU > 3；⚠ u2 → u3 响度差 6.1 LU > 3；结论：通过（警告 3 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s04-final；同章 38 nodes / 37 edges |

## 偏差 / 备注

- 失败 attempts：frame u3 attempt 1: fetch failed；clip u1 attempt 1: content_policy_violation。
- **失败 / 回炉（重要）**：u1 第 1 次 content_policy_violation（$0）→ 简化中性 prompt 第 2 次成功，但 **STT + RMS 复核发现该 clip 只有环境声/短噪声，缺整句内心独白** → xl-clip-review reject（归因 prompt 声音缺失；旧 clip 改名 `assets/renders/ch13/seg04/raw/u1.v2.mp4` 留证）→ prompt 强化「画外内心独白清晰可闻、缓慢完整」→ 第 3 次成功，STT 命中整句。u3 第 1 次成功但同样缺两条内心独白人声 → reject（旧 clip `u3.v1.mp4`）→ 同法改 prompt → 第 2 次成功，STT 命中两句。u2 首轮成功。
- STT 校时：u1 0.00–4.70；u2 7.44–9.60；u3 10.00–11.42 / 11.64–14.88。STT 同音「顾深→顾身」不计。
- **audio-qc**：final −18.6 LUFS（偏轻 warn）；u1→u2 响度差 4.6 LU、u2→u3 6.1 LU（warn）；真峰值 −4.5 dBFS 通过。
- audio-qc：5/5 段均 **通过（仅 warn）**：成片 integrated −18.4 / −18.5 / −19.1 / −18.6 / −18.8 LUFS 略偏轻；seg04 另有 u1→u2 4.6 LU、u2→u3 6.1 LU 响度差 warn；其余段无响度差 warn；真峰值均远低于 −1 dBFS。未做二次归一化。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT + 音频 RMS（对 3 条初版成功 clip 做缺声复核）。未逐条人工听校回音/混响听感；STT 同音字误识不计 fail。
- 成本审计：开工前余额 $23.8675 → 完成后 $23.6785（差 $0.189）；本批 workorder $0.186 + 新定妆 $0.002 = $0.188，差 $0.001 未逐项归因。单段 matched=false 仅因共享批量余额，非计算错误（单段 attempts 合计 = costUsd）。
- 新定妆：林晚·深蓝礼服 / 顾深·深灰西装（各 $0.001）；`assets/manifest.json` 已登记；check-role all 通过（仅历史重复等既有警告）。苏漫回忆段沿用 su_daily 既有定妆。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
