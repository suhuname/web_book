# ch13_seg08 · 花钱前闸门（xl-video-gate，v3，按单元流水）

- 时间：2026-12-26T09:31:02.807Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过 |
| 素材锁 | PASS | u1: lin_gala+shen_gala；u2: lin_gala；u3: lin_gala+shen_gala（assets/role 定妆） |
| 提示词 + v3 声音 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；v3 归属四问：inner 只写人物此刻已知的心里话（固定声线 + 内心独白声线原句 + 原文 + 闭唇不对口型）；narration 旁白 = 第三人称、独立旁白声线原句「旁白，沉稳清晰的叙述声…」+「画外旁白，叙述者声音，不是任何角色…」+ 原文；spoken 逐字；negative 压配乐、不压旁白 / 回音 |
| v3 字幕 | PASS | 内心独白 subtitle / subtitleTimings[].text 用全角圆括号（…）；旁白用全角方头括号【…】、speaker 旁白；对白不加括号；dialogues[].text 与 prompt 引号原文不带括号；本批无手机消息 |
| 声音类别 | PASS | 人物说话声（现场对白 / 内心独白）+ 旁白（独立旁白声线画外）+ 音效；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## u2 回炉改词后复闸（2026-12-26T09:41:10.743Z）

- 第 1 次尝试 content_policy_violation（未扣费）→ 回 xl-unit-plan 改词（简化中性版 prompt，首帧复用）→ 静态复闸 PASS（同档第 2 次尝试）。

## u2 第 3 次尝试前回炉（2026-12-26T09:44:13.332Z）

- 第 2 次仍 content_policy_violation（未扣费）→ 极简中性版 prompt，首帧复用，同档第 3 次尝试。
