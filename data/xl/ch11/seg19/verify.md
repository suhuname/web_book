# ch11_seg19 《我不会跑》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T17:02:34.343Z
- 工作单：`data/workorders/ch11_seg19.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch11/ch11_seg19_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 10 条 | 3 frame success + 3 clip success；失败尝试已记录 |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表 `data/xl/ch11/seg19/review/seg_sheet30.jpg` |
| 声音 / 字幕 | PASS | 字幕 5 条烧入；inner/现场对白逐字入 prompt/subtitle；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM）；短信为消息字幕 |
| audio-qc | 见 checks | final 15s            -21.8        -7.3（warn 不 fail） |
| 章节画布 | PASS | proj-e2eaf005 / canvas-1，节点 s19-final（成片已挂） |

## 偏差 / 备注

- frame u3 attempt 1: OpenDesign media generation timed out；frame u3 attempt 2: fetch failed；clip u3 attempt 1: content_policy_violation；clip u3 attempt 2: content_policy_violation
- 批量验收：按 2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸；未逐句 STT 听校。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
