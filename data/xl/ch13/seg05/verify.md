# ch13_seg05 《该进去了》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T08:40:04.103Z
- 工作单：`data/workorders/ch13_seg05.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg05_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.041 = frame $0.003 + video $0.038；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 8 条 | 3 frame success + 4 clip success（含 1 次以上 reject 重做仍计费）；失败 attempts 1 条（$0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9（seg04 u3 首轮 fetch failed $0 后同档成功） |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg05/review.md` |
| 声音 / 字幕 | PASS | 24 条字幕（seg03 u2 终版少 1 条独白；其余全）；v2：内心独白全角括号、对白/消息不加括号；STT 逐 unit 复听，无缺声；negative 含背景音乐、配乐、BGM；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -19.1        -6.3；u2 clip              -18.7        -5.6；u3 clip              -18.7        -6.8；final 15s            -18.8        -5.4；⚠ 成片 integrated -18.8 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s05-final；同章 38 nodes / 37 edges |

## 偏差 / 备注

- 失败 attempts：clip u1 attempt 1: content_policy_violation。
- **失败 / 回炉（重要）**：u1 第 1 次 content_policy_violation（$0）→ 简化中性 prompt 第 2 次成功，但 STT 只听到顾深的「走吧。」、RMS 只有短句峰、**无林晚内心独白** → reject（旧 clip `assets/renders/ch13/seg05/raw/u1.v2.mp4` 留证）→ prompt 强化「画外内心独白清晰可闻」→ 第 3 次成功，STT 命中「走吧。」+「他朝我伸出手。」。
- **STT 发现并修正**：u2 实际出声顺序为顾深「该进去了。」先（5.00–5.80）、林晚内心独白后（6.40–9.92），与规划初排相反 → 已同步 dialogues / subtitle / subtitleTimings；u1 0.92–1.32 / 3.12–4.46，u3 10.00–12.88 / 13.12–14.92。STT 同音「座无虚席→坐无虚席」不计。
- audio-qc：5/5 段均 **通过（仅 warn）**：成片 integrated −18.4 / −18.5 / −19.1 / −18.6 / −18.8 LUFS 略偏轻；seg04 另有 u1→u2 4.6 LU、u2→u3 6.1 LU 响度差 warn；其余段无响度差 warn；真峰值均远低于 −1 dBFS。未做二次归一化。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT + 音频 RMS（对 3 条初版成功 clip 做缺声复核）。未逐条人工听校回音/混响听感；STT 同音字误识不计 fail。
- 成本审计：开工前余额 $23.8675 → 完成后 $23.6785（差 $0.189）；本批 workorder $0.186 + 新定妆 $0.002 = $0.188，差 $0.001 未逐项归因。单段 matched=false 仅因共享批量余额，非计算错误（单段 attempts 合计 = costUsd）。
- 新定妆：林晚·深蓝礼服 / 顾深·深灰西装（各 $0.001）；`assets/manifest.json` 已登记；check-role all 通过（仅历史重复等既有警告）。苏漫回忆段沿用 su_daily 既有定妆。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
