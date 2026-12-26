# ch12_seg03 《……不知道》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T19:23:33.973Z
- 工作单：`data/workorders/ch12_seg03.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch12/ch12_seg03_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0325 = attempts 合计 $0.0325；frame $0.004 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 11 条 | 4 frame success + 3 clip success；失败尝试已记录 |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表 `data/xl/ch12/seg03/review/seg_sheet30.jpg` |
| 声音 / 字幕 | PASS | 字幕 4 条烧入（v2：独白全角括号）；inner/现场对白逐字入 prompt/subtitle；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM） |
| audio-qc | 见 checks | final 15s            -19.6        -5.4（warn 不 fail） |
| 章节画布 | PASS | proj-053ce4e3 / canvas-1，节点 s03-final（成片已挂） |

## 偏差 / 备注

- frame u3 attempt 1: fetch failed；clip u1 attempt 1: content_policy_violation；clip u1 attempt 2: content_policy_violation；clip u1 attempt 1: content_policy_violation
- **偏差（重要）**：u1 原计划含内心独白「我的声音开始发紧。」；旧镜头方案 2 次 content_policy（未扣费）→ 重设镜头为过肩近景 + 新首帧（旧 `u1_f.v1.png` 留档）→ 第 1 次仍 content_policy → 按 ch11 seg13 u3 先例减负，**删去该条内心独白**，保留现场对白「怎么了？」「……不知道。」→ 成功。最终该 unit 少 1 条字幕（2 条而非 3 条）。
- STT 校时：新镜头 u1「怎么了？」0.05–1.79、「……不知道。」2.65–4.13；u2/u3 亦按词级时间戳校正。
- 批量验收：2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸 + 本地 faster-whisper small STT 文本/词级时间戳校时（同音误识如「截稿/结岗」不计 fail）。未人耳逐条听校；回音/混响听感未自动量化。
- audio-qc：每段成片 integrated 偏轻（−18.5 ~ −20.2 LUFS，warn，不 fail）；真峰值均 ≤ −3.4 dBFS。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
