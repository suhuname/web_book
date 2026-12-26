# ch12_seg10 《你应该哭》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T22:52:21.773Z
- 工作单：`data/workorders/ch12_seg10.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch12/ch12_seg10_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 9 条 | 3 frame success + 3 clip success；失败尝试已记录 |
| 首帧 | PASS | 3 张 accepted（含重设镜头 v2），1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表 `data/xl/ch12/seg10/review/seg_sheet30.jpg` |
| 声音 / 字幕 | PASS | 字幕 7 条烧入（v2：独白全角括号）；inner/现场对白逐字入 prompt/subtitle；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM） |
| audio-qc | 见 checks | final 15s            -19.7        -6.5（warn 不 fail） |
| 章节画布 | PASS | proj-053ce4e3 / canvas-1，节点 s10-final（成片已挂） |

## 偏差 / 备注

- clip u1 attempt 1: content_policy_violation；clip u3 attempt 1: content_policy_violation；clip u3 attempt 2: Cannot verify the original workspace. Check access and run again.
- u1/u3 首轮 content_policy → u1 第 2 次通过；u3 第 2 次遭遇平台 transient「Cannot verify the original workspace」→ 第 3 次（补回正确 sfx，其余保持 v2）通过。
- STT 校时：u1 为部分命中（人工采用 0.02–4.08 / 4.20–4.96）；u2/u3 完整命中。
- STT 校时：本地 faster-whisper small 对 66 条 clip 转写（64 条首轮 + 2 条重设镜头 v2 新 clip）；58 个含台词单元中 50 个按 STT 词级时间戳自动对齐校时、8 个用残句/能量人工复核、6 个 STT 失准保留初排、1 个（06u1）按 STT 重排顺序。未逐条人耳听校回音/混响听感。
- 批量验收：2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
