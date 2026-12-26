# ch7_seg15 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-24T19:34:45.940Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch7/seg15/u1_f.png 1344×756；u2：1344×756；u3：1344×756；16:9 |
| 素材锁 | PASS | u1: gu_sport+lin_sport；u2: gu_sport+lin_sport；u3: gu_sport+lin_sport（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；台词前有固定声线短语（软约束） |
| 预算 | PASS | 已花 $0.003（3 张首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
