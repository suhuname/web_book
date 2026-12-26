# ch11_seg03 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T15:12:03.680Z
- 结论：**PASS**（3/3 单元逐单元过闸）
- 用户授权：2026-12-25「生成第十一章的第3个片段」→ 最低价档 HappyWan Lite 480P / 5s。

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1/u2/u3 = assets/keyframes/ch11/seg03/u{1,2,3}_f.png；逐张目检 1344×756（16:9）、nano-banana-3-lite、人物服装光色正确、无文字水印 |
| 素材锁 | PASS | 林晚 lin_cf → assets/role/林晚_全身_采风.png；顾深 gu_lightgray → assets/role/顾深_全身_浅灰衬衫.png（本次 xl-role-lock 新定妆，check-role PASS） |
| 提示词 | PASS | 3 条 5s 自包含；不切镜；负面含背景音乐、配乐、BGM，不含回音/混响/回声，也不含旁白 |
| 声音 | PASS | subtitle-only 不设 generateAudio：u1/u3 林晚画外第一人称内心独白（固定声线 + voice-cast 内心独白声线原句 + 原文 + 嘴唇闭合不对口型 + 更重回音/混响）；u2 顾深「早。」、林晚「……早。」现场对白（固定声线 + 干声无回音）；三条均有音效、无背景音乐 |
| 预算 | PASS | 已花 $0.003（首帧 3×$0.001，2 次首帧失败均 $0 未扣费）；三条视频 3×$0.0095=$0.0285，预计合计 $0.0315 = budgetUsd ≤ hardCapUsd $0.06；新定妆 $0.001 另记角色账，不进 workorder.costUsd |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**。
- 之后若 1 条 reject：允许同档重试最多 2 次；每次重跑前再过闸；到硬顶或 3 次尝试仍失败 → 停手报告。

## 首帧异常留痕（不阻断）

- 首帧首轮 u1/u2 fetch failed、u3 timeout（3 次均无输出、$0）；u2/u3 随后的同档同配置重试成功。
- u1 在并行期间被外部改成未授权的 nano-banana-2 text-to-image（1K/2K），已取消/还原；最终由本流程 ebbb381b 以 opendesign:nano-banana-3-lite / image-to-image / 1K 成功（$0.001）。详 workorder.checks[firstframe-anomaly-ch11_seg03]。

## u1 改词后复闸（2026-12-25T15:16:42.783Z）

- 背景：u1 视频第 1 次 content_policy_violation（未扣费，att-clip-u1-1 / job ac35a2be… / task vwt_def1dbed…），回 xl-unit-plan 改温和同义措辞（去“气声更多/牙齿不外露/双唇从始至终紧合、嘴唇静止”等，改“气息更柔 / 嘴唇闭合、不对口型、全程不张嘴”）；u2/u3 已成功不动。
- 复闸：u1 frame_ready（首帧 accepted 复用 1344×756，不需重做）→ PASS；prompt 保留「更轻、更内收」+「回音明显更重／空灵的空间混响／尾音余响」+「嘴唇闭合、不对口型、全程不张嘴」+ 独白原文；negative 含配乐负向、不压回音／旁白，含闭嘴口型类；subtitle-only 不设 generateAudio；画布节点 s03-video-u1.prompt 已同步为 v2。
- 预算：已花 $0.022（首帧 $0.003 + u2/u3 视频 $0.019；u1 首败 $0）+ 本次 $0.0095 = $0.0315 = budgetUsd $0.0315 ≤ hardCapUsd $0.06；u1 attemptCount=1 → 这是第 2 次同档尝试（仍余 1 次）。
