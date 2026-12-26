# ch11_seg15 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T15:55:12.643Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过 |
| 素材锁 | PASS | u1: lin_cf+gu_lightgray；u2: lin_cf+gu_lightgray；u3: lin_cf+gu_lightgray（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；内心独白 kind=inner（固定声线 + 内心独白声线原句 + 原文，嘴唇闭合不对口型）；现场对白 kind=spoken；短信 kind=message（后期字幕，无语音）；negative 压配乐 |
| 声音 | PASS | 只写人物说话声（现场对白 + 林晚第一人称内心独白，画外音）+ 音效；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## u1 重设镜头后复闸（2026-12-25T16:50:51.713Z）

- 原镜头方案 3 次 content_policy_violation（均未扣费）→ 按 ch9_seg09 先例回 xl-unit-plan 重设 u1：中景（雨夜路边，顾深撑伞站在林晚面前）；新首帧（1344×756）+ 简化中性 prompt；对话/字幕保留（非对白独白改中性同义句）。
- 复闸 PASS：新首帧 accepted；已花 $0.023（含新首帧 $0.001）+ $0.0095 = $0.0325 ≤ hardCapUsd $0.06；新镜头方案重新计次第 1 次。
