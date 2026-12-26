# ch10_seg01 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T11:40:54.448Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch10/seg01/u1_f.png 1344×756；u2：1344×756；u3：1344×756；16:9 |
| 素材锁 | PASS | u1: lin_cf；u2: lin_cf+gu_office；u3: gu_office（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；三条均为林晚第一人称内心独白（kind=inner）；原文 + 固定声线短语 + 画外音/嘴唇闭合不对口型进 prompt |
| 声音 | PASS | 只写人物说话声（林晚内心独白，画外音）+ 音效（办公区空调低鸣、键盘、脚步、手机轻震等）；不写背景音乐；negativePrompt 含「背景音乐、配乐、BGM」；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（3 张首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## u1 复闸 · 第 2 次尝试（xl-video-gate）

- 时间：2026-12-25T11:54:36.817Z
- 结论：**PASS**（只放行 u1；u2/u3 已 PASS 保留，不重跑）。
- v1 reject 归因 prompt：内心独白有声音/文案命中，但约 3.5–4.4s 嘴唇随独白张合 → v2 强化「全程闭嘴、不做口型」，negative 加张嘴/对口型类词；首帧复用不重生成。
- 预算：已花 $0.0315 + u1 第 2 次 $0.0095 = $0.041 ≤ hardCapUsd $0.06；仍可再重试 1 次（attemptCount 2 → 3 上限）。
