# ch14_seg15 · 花钱前闸门（xl-video-gate，v5 复闸，按单元流水）
- 时间：2026-12-26T18:40:05.371Z
- 结论：**PASS**（3/3 单元逐单元过闸；v5：旁白只上字幕、不念；顾深手机消息只上字幕卡、不念；现场对白照旧）
- 说明：本轮计划原为 v3（旧规旁白画外念出、手机消息本音画外念出）；2026-12-26 v5 新规下逐条核对并改写 prompt（旁白只上字幕【…】、不念；顾深手机消息只上字幕「顾深：原文」、不念；现场对白保留干声逐字）后**重新过闸**，旧的 v3 gate 检查记录保留为历史，原 prompt 快照在 temp/xl-ch14-v5c/logs/prompts-before.txt。
## 检查结果
| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；沿用 accepted（未重做） |
| 素材锁 | PASS | u1: lin_cf+gu_office；u2: lin_cf+gu_office；u3: lin_cf+gu_office（assets/role 定妆） |
| v5 提示词 | PASS | 3 条 5s 自包含 u1(444字) / u2(503字) / u3(595字)；无画面可读文字要求；subtitle-only；旁白只上字幕【…】、不念：prompt 无旁白原文 / 「旁白 / 叙述者」朗读句；现场对白逐字 + 固定声线（干声无回音）；纯字幕/无人声单元明写「全程无人物说话声，无人声」；音效；negative 压配乐（背景音乐、配乐、BGM），不压回音 |
| v5 字幕 | PASS | 旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】，仅后期字幕、不念；现场对白不加括号；dialogues[].text 与 prompt 引号原文不带括号；subtitleTimings 暂保留初排显示时段（出片后按实测人声 / 亮屏校时） |
| 声音 | PASS | 人物说话声 = 现场对白（干声无回音）+ 音效；旁白不进 prompt / delivery / voiceCast、不验声、不念；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.003（首帧 $0.003）+ 3×$0.0095=$0.0285 → 合计 $0.0315 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |
## 下一花费用款
- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次（每 unit attemptCount<3）；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
