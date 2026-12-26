# ch8_seg01 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-24T19:34:46.886Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch8/seg01/u1_f.png 1344×756；u2：1344×756；u3：1344×756；16:9 |
| 素材锁 | PASS | u1: lin_home；u2: gu_sport+lin_sport；u3: lin_home（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；台词前有固定声线短语（软约束） |
| 预算 | PASS | 已花 $0.003（3 张首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06 |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## v2 复闸 · 旁白改林晚第一人称内心独白（xl-video-gate，2026-12-25 晚）

- 时间：2026-12-25T12:28:44.056Z
- 结论：**PASS**（3 条全量重跑：u1/u2/u3 的 prompt 都改，三条平分 4 条内心独白）。
- 首帧复用 v1 的 3 张 accepted（1344×756，16:9），不重做首帧、不花首帧费。
- 提示词：u1「团建回来的那个周末，我过得有些心不在焉。」/ u2「那个拥抱的画面总会不自觉地浮现在我脑海里」+「白水寨的山风中，顾深的手臂环在我腰间」/ u3「但我的心跳不听话。」（均为林晚·内心独白，画外音、嘴唇闭合不对口型）；u3 保留现场对白「别想了。」逐字。每条 prompt 含固定声线短语 + 音效，negative 含「背景音乐、配乐、BGM」，无「旁白」负向。
- 预算：已花 $0.0315 + 3×$0.0095 = **$0.06** ≤ hardCapUsd $0.06（第 2 次尝试；正好用满硬顶，若失败停手不再花）；budgetUsd $0.0315 为首次基础计划，重试按规则可在 hardCapUsd 内超出。
- 状态：3 units frame_ready → gate_pass；subtitle-only 不设 generateAudio。
