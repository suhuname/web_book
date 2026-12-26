# ch7_seg02 · 花钱前闸门（xl-video-gate）

- 时间：2026-12-24T17:07:22.440Z
- 结论：**PASS**（可以提交 HappyWan Lite）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | videoModel=opendesign:happywan-lite，resolution=480p，durationSec=5，aspectRatio=16:9 |
| 数量 / 时长 | PASS | 3 units × 5s，0-5 / 5-10 / 10-15 连续 = 15s |
| 首帧 | PASS | u1 首帧：assets/keyframes/ch7/seg02/u1_f.png — 1344×756，1236KB，16:9 ✓ |
| 首帧 | PASS | u2 首帧：assets/keyframes/ch7/seg02/u2_f.png — 1344×756，1643KB，16:9 ✓ |
| 首帧 | PASS | u3 首帧：assets/keyframes/ch7/seg02/u3_f.png — 1344×756，1677KB，16:9 ✓ |
| 素材锁 | PASS | 林晚 → assets/role/林晚_全身_采风.png（白T+米色亚麻衬衫）；顾深 → assets/role/顾深_全身_夜间办公.png（深蓝衬衫） |
| 提示词 | PASS | 3 条 5s 自包含 prompt；无画面文字要求；无原声对白要求 |
| 预算 | PASS | 已花 $0.003（3 张首帧） + 3×$0.0095 = $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；attemptCount=0；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## 重试闸门 · u2 retry 1/2（2026-12-24T17:20:01.818Z）

- 结论：**PASS**
- 原因：v1 顾深转头露侧脸 → reject；v2 首帧已重生（1344×756，16:9），prompt 强化「后脑勺正对镜头、头一动不动、绝不扭头不露侧脸」；negative 加 转头/回头/侧脸。
- 成本：已花 $0.0325（含 u2 首帧重做 $0.001 + v1 视频 $0.0095）+ 本轮 $0.0095 = $0.042 ≤ hardCapUsd $0.06；超出计划 $0.0315 的部分属于同档重试预算。
