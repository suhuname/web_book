# ch7_seg05 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-24T18:45:25.738Z
- 结论：**PASS**（3/3 单元逐单元过闸；首帧已 accepted 的单元立刻提交视频）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch7/seg05/u1_f.png 1344×756；u2：u2_f.png 1344×756；u3：u3_f.png 1344×756；16:9 |
| 素材锁 | PASS | 林晚 → assets/role/林晚_全身_采风.png；苏漫 → assets/role/苏漫_全身.png |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only（2 句台词后期字幕）；05 声线软约束：u2 引号台词前逐字复用 voice-cast 林晚/苏漫固定声线短语 |
| 预算 | PASS | 已花 $0.003（3 张首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 流水记录

- 首帧 3 张并发、一次成功：u1 job 48e11948… 56.1s；u2 9acd4c4a… 58.1s；u3 d736b822… 52.1s（各 $0.001）。
- 首帧目视：脸 / 服装 / 站位 / 光色符合；u3 prompt 把视线方向改为“苏漫身后窗玻璃上的雨痕”，对齐实际首帧的窗位（景别 / 动作不变）。
- 逐单元 gate pass → 立即提交 video-u1 / u2 / u3（$0.0095 ×3）。

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
