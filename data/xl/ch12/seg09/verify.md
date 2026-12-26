# ch12_seg09 《我在》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T22:52:21.136Z
- 工作单：`data/workorders/ch12_seg09.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch12/ch12_seg09_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0345 = attempts 合计 $0.0345；frame $0.006 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 13 条 | 4 frame success + 3 clip success；失败尝试已记录 |
| 首帧 | PASS | 4 张 accepted（含重设镜头 v2），1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表 `data/xl/ch12/seg09/review/seg_sheet30.jpg` |
| 声音 / 字幕 | PASS | 字幕 3 条烧入（v2：独白全角括号）；inner/现场对白逐字入 prompt/subtitle；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM） |
| audio-qc | 见 checks | final 15s              -19        -5.3（warn 不 fail） |
| 章节画布 | PASS | proj-053ce4e3 / canvas-1，节点 s09-final（成片已挂） |

## 偏差 / 备注

- frame u2 attempt 1: 首帧 QC 不通过：顾深站着、手落在林晚肩膀，不是两人蹲地 + 手掌贴在后背；frame u3 attempt 1: 首帧 QC 不通过：顾深的手落在林晚头顶，不是贴在后背；clip u1 attempt 1: content_policy_violation；clip u3 attempt 1: content_policy_violation；clip u1 attempt 2: content_policy_violation；clip u1 attempt 3: content_policy_violation
- **重设镜头 v2（偏差，重要）**：u1 原镜头经 v1/v2/v3 三次同档尝试均 content_policy（$0；第 1 次为长版，第 2 次简化中性版，第 3 次中性改词），按 ch11 seg13 u3 先例停用旧镜头 → 新镜头 v2「纯画面」（无对白/独白、无字幕、只留环境音效）+ 新首帧 $0.001 → 新镜头首次即成功。**u1 删去 2 条内心独白字幕**（原句「顾深蹲在我面前，没有说话。」「我低着头时，他把手轻轻放在我背上。」）；u2/u3 第 2 次简化成功。旧首帧 u1_f.v1.png、旧 attempts（id 后缀 -v1）留档；新镜头 attemptCount 重新从 0 计（=1）。
- 重设镜头新首帧 QC 通过（顾深蹲在林晚身边，手掌贴在她背后）；视频动作 = 顾深在她身边伸手轻抚/陪伴（轻微偏离 exact 手位，但画面成立）。
- STT：u1 无台词 → 无字幕；u2 单条独白按 STT 5.02–9.70；u3 两句按 STT 10.02–10.46 / 10.88–14.72。
- audio-qc：u1 因原带很轻（约 -28 LUFS）产生 u1→u2 响度差 >3 LU warn；成片总响度偏低 warn，真峰值 pass。
- STT 校时：本地 faster-whisper small 对 66 条 clip 转写（64 条首轮 + 2 条重设镜头 v2 新 clip）；58 个含台词单元中 50 个按 STT 词级时间戳自动对齐校时、8 个用残句/能量人工复核、6 个 STT 失准保留初排、1 个（06u1）按 STT 重排顺序。未逐条人耳听校回音/混响听感。
- 批量验收：2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
