# ch10_seg02 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T12:04:56.036Z
- 结论：**PASS**（3/3 单元逐单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1：assets/keyframes/ch10/seg02/u1_f.png 1344×756；u2：1344×756；u3：1344×756（v2，重做后 accepted）；16:9 |
| 素材锁 | PASS | u1: lin_cf+gu_office；u2: lin_cf+gu_office；u3: lin_cf+gu_office（assets/role 定妆） |
| 提示词 | PASS | 3 条 5s 自包含；无画面文字要求；subtitle-only；u1/u3 林晚第一人称内心独白（kind=inner）；u2 林晚、顾深现场对白逐字正文（kind=spoken）；原文 + 固定声线短语 + 画外音/嘴唇闭合不对口型进 prompt；negative 压配乐 |
| 声音 | PASS | 只写人物说话声（林晚、顾深现场对白 + 林晚内心独白，画外音）+ 音效（茶水间空调低鸣、筷子/餐盒细响、椅子挪动、脚步、手机落地闷响）；不写背景音乐；subtitle-only 不设 generateAudio |
| 预算 | PASS | 已花 $0.004（首帧 3 张 $0.003 + u3 首帧 v1 重做 $0.001）+ 3×$0.0095=$0.0285 → 合计 $0.0325 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315，超 $0.001 是 u3 首帧同档重做，在硬顶内） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 首帧验收留档

- u1、u2 首帧 v1 accepted：人物/服装/位置/无字 都对（u1 茶水间双人吃外卖 + 林晚看手机；u2 两人对视）。
- u3 首帧 v1 REJECT（归因 frame）：顾深垂下的右手里握着黑色手机，不是「手机从裤袋滑落」的起点 → 改 u3.framePrompt（双手空着、手机刚离裤袋悬在半空向下坠落）+ frameNegativePrompt 加「手里拿着手机、手持手机」等 → v2 accepted。留档 `assets/keyframes/ch10/seg02/u3_f.v1.png`、`data/xl/ch10/seg02/review/frame_u3_v1.jpg`；attempts 记 att-frame-u3-1 failed / att-frame-u3-2 success。

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。
