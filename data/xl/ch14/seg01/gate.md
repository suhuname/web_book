# ch14_seg01 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-26T13:14:18.635Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过 |
| 素材锁 | PASS | u1: lin_home；u2: lin_home；u3: lin_home（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；v3 四类发声：inner（固定声线 + 内心独白声线原句 + 原文，闭唇）；narration（独立旁白声线 + 叙述者不是任何角色 + 原文，人物闭唇）；spoken（逐字）；message（顾深本音画外）；negative 压配乐、不压旁白 |
| v3 字幕 | PASS | 内心独白 subtitle / subtitleTimings[].text 用全角括号（…）；旁白用全角方头括号【…】；对白与顾深手机消息不加括号；dialogues[].text 与 prompt 引号原文不带括号 |
| 声音 | PASS | 只写人物说话声（现场对白 + 林晚第一人称内心独白 + 顾深手机消息本音画外音）+ 旁白（独立叙述者声线）+ 音效；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
