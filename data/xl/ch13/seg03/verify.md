# ch13_seg03 《别紧张》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T08:40:02.790Z
- 工作单：`data/workorders/ch13_seg03.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg03_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 10 条 | 3 frame success + 3 clip success（含 1 次以上 reject 重做仍计费）；失败 attempts 4 条（$0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9（seg04 u3 首轮 fetch failed $0 后同档成功） |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg03/review.md` |
| 声音 / 字幕 | PASS | 24 条字幕（seg03 u2 终版少 1 条独白；其余全）；v2：内心独白全角括号、对白/消息不加括号；STT 逐 unit 复听，无缺声；negative 含背景音乐、配乐、BGM；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -19.9        -6.7；u2 clip              -18.3        -6.4；u3 clip              -18.6        -6.2；final 15s            -19.1        -6.3；⚠ 成片 integrated -19.1 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s03-final；同章 38 nodes / 37 edges |

## 偏差 / 备注

- 失败 attempts：clip u1 attempt 1: content_policy_violation；clip u2 attempt 1: content_policy_violation；clip u3 attempt 1: content_policy_violation；clip u2 attempt 2: content_policy_violation。
- **失败 / 回炉**：u1、u3 第 1 次 content_policy_violation（$0）→ 简化中性版 prompt → 第 2 次成功；u2 第 1、2 次 content_policy_violation（$0）→ 第 3 次尝试前按 ch12 seg03 u1 先例减负：**删去 1 条内心独白「我看到他今天穿了深灰色的西装，系着一条暗蓝色领带。」** 只保留现场对白「你发现了吗？」；同步 dialogues / subtitle / subtitleTimings，prompt 改更短中性版，首帧复用 → 第 3 次成功。最终该 unit 只有 1 条字幕（少 1 条），偏差留档 `seg03/_backup_v2/`。u1/u3 各 attemptCount=2，u2 attemptCount=3。
- STT 校时：u1 0.90–3.58 / 3.60–4.68；u2 7.32–8.32；u3 10.00–10.86 / 11.50–12.42 / 12.44–14.94。STT 将「话到一半」同音写成「画到一半」、u2 结尾问号为半角，不计。
- audio-qc：5/5 段均 **通过（仅 warn）**：成片 integrated −18.4 / −18.5 / −19.1 / −18.6 / −18.8 LUFS 略偏轻；seg04 另有 u1→u2 4.6 LU、u2→u3 6.1 LU 响度差 warn；其余段无响度差 warn；真峰值均远低于 −1 dBFS。未做二次归一化。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT + 音频 RMS（对 3 条初版成功 clip 做缺声复核）。未逐条人工听校回音/混响听感；STT 同音字误识不计 fail。
- 成本审计：开工前余额 $23.8675 → 完成后 $23.6785（差 $0.189）；本批 workorder $0.186 + 新定妆 $0.002 = $0.188，差 $0.001 未逐项归因。单段 matched=false 仅因共享批量余额，非计算错误（单段 attempts 合计 = costUsd）。
- 新定妆：林晚·深蓝礼服 / 顾深·深灰西装（各 $0.001）；`assets/manifest.json` 已登记；check-role all 通过（仅历史重复等既有警告）。苏漫回忆段沿用 su_daily 既有定妆。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
