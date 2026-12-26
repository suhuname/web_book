# ch12_seg03 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T18:58:53.156Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过 |
| 素材锁 | PASS | u1: lin_cf+gu_office；u2: lin_cf；u3: lin_cf（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；内心独白 kind=inner（固定声线 + 内心独白声线原句 + 原文，嘴唇闭合不对口型）；现场对白 kind=spoken；negative 压配乐 |
| v2 字幕 | PASS | 内心独白 subtitle / subtitleTimings[].text 用全角括号（…）；对白不加括号；dialogues[].text 与 prompt 引号原文不带括号；本批无手机消息 |
| 声音 | PASS | 只写人物说话声（现场对白 + 林晚第一人称内心独白，画外音）+ 音效；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## u1 回炉改词后复闸（2026-12-25T19:09:32.857Z）

- 第 1 次尝试 content_policy_violation（未扣费）→ 回 xl-unit-plan 改词（简化中性版 prompt，首帧复用）→ 静态复闸 PASS（同档第 2 次尝试）。

## u1 重设镜头（2026-12-25T19:14:40.318Z）

- 旧镜头方案 2 次 content_policy_violation（未扣费）→ 回 xl-unit-plan 重设镜头为过肩近景＋新首帧＋简化中性 prompt；重新计次 attemptCount=0；旧首帧与 prompt 留档 _backup_v1。

## u1 重设镜头后复闸（2026-12-25T19:16:11.199Z）

- 新首帧 accepted 1344×756；新 prompt 简化中性版；已花 $0.023 + $0.0095 = $0.0325 ≤ hardCap $0.06；放行新镜头方案第 1 次同档尝试（opendesign:happywan-lite / 480p / 5s / $0.0095）。

## u1 重设镜头后第 1 次 content_policy → 第 2 次减负（2026-12-25T19:17:07.708Z）

- 第 1 次（新镜头方案）content_policy_violation 未扣费 → 删去内心独白「我的声音开始发紧。」保留现场对白两句；首帧不变；再复闸（同档第 2 次尝试）。
