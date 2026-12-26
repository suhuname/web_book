# ch7_seg04 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-24T18:27:25.443Z
- 结论：**PASS**（3/3 单元逐单元过闸；哪个首帧 accepted 就立刻提交哪个视频，不等全齐）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch7/seg04/u1_f.png 1344×756；u2：u2_f.png 1344×756；u3：u3_f.png 1344×756；16:9 |
| 素材锁 | PASS | 林晚 → assets/role/林晚_全身_采风.png；苏漫 → assets/role/苏漫_全身.png |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only（5 句台词后期字幕） |
| 预算 | PASS | 已花 $0.003（3 张首帧；另 u1 首帧 fetch failed 未扣费的重试不计钱）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 流水记录

- 首帧 3 张并发：u1 第一次 job fetch failed（$0，同 prompt 重试成功）；u1 成功 job a0c76136… 18:26:04Z；u2 71f3b0a7…；u3 dca37a53…。
- u1 accepted 后立刻 gate → 提交 video-u1（18:26:52Z）；u2/u3 accepted 后立刻 gate → 提交 video-u2/u3（18:27:07Z）。三视频并发。
