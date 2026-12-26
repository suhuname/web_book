# ch11_seg01 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T13:49:41.848Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过（vision 复核：脸/服装/站位/光色/无字） |
| 素材锁 | PASS | u1: lin_cf；u2: lin_cf；u3: lin_cf（assets/role/林晚_全身_采风.png 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；三条均为林晚第一人称内心独白（kind=inner）；原文 + 固定声线短语 + 画外音/嘴唇闭合不对口型进 prompt；negative 压配乐 + 闭唇口型类词 |
| 声音 | PASS | 只写人物说话声（林晚内心独白，画外音）+ 音效（清晨街道车流、玻璃门开合、风声、脚步与低语）；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧 3×$0.001）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## 复闸 v2（内心独白声线新规） · xl-video-gate

- 时间：2026-12-25T14:10:17.023Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过（vision 复核：脸/服装/站位/光色/无字） |
| 素材锁 | PASS | u1: lin_cf；u2: lin_cf；u3: lin_cf（assets/role/林晚_全身_采风.png 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；三条均为林晚第一人称内心独白（kind=inner）；原文 + 固定声线短语 + 画外音/嘴唇闭合不对口型进 prompt；negative 压配乐 + 闭唇口型类词 |
| 声音 | PASS | 只写人物说话声（林晚内心独白，画外音）+ 音效（清晨街道车流、玻璃门开合、风声、脚步与低语）；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.0315（首帧 3×$0.001）+ 3×$0.0095=$0.0285 → 合计 $0.06 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
