# ch11_seg02 · 花钱前闸门（xl-video-gate，按单元流水）

- 时间：2026-12-25T14:33:23.822Z
- 结论：**PASS**（3/3 单元过闸）

## 检查结果

| 检查项 | 结果 | 证据 |
|---|---|---|
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 / maxRetriesPerUnit 2 |
| 数量 / 时长 | PASS | 3 units ×5s = 15s；0-5 / 5-10 / 10-15 连续 |
| 首帧 | PASS | u1: 1344×756；u2: 1344×756；u3: 1344×756；16:9；逐张看过（vision 复核：脸/服装/站位/光色/无字）；u2 第 1 次 OpenDesign media generation timed out（无输出未扣费，attempts 留证），第 2 次同档成功 |
| 素材锁 | PASS | 每 unit refs = lin_cf + zhouming；assets/role/林晚_全身_采风.png + assets/role/周明_全身.png（深灰西装/白衬衫黑领带/圆框黑边眼镜/胸口工牌） |
| 提示词+声音 | PASS | 3 条 5s 自包含；u1 楼下：周明现场对白 ×3 + 林晚「……早。」（固定声线短语 + 逐字原文 + 干声、无回音）；u2 电梯：林晚第一人称内心独白 kind=inner，固定声线 +「内心独白声线」原句（更轻更内收、气声更多 + 回音明显更重/空灵空间混响）+ 原文 + 画外音/嘴唇闭合不对口型，negative 加张嘴/口型类；u3 电梯：周明现场对白 ×3（干声无回音）；只写人物说话声 + 音效，无背景音乐；三条 negative 含背景音乐、配乐、BGM 且不压回音/混响/回声/旁白 |
| 预算 | PASS | 已花 $0.002 首帧（u1 $0.001 + u2 $0.001 + u3 take costUsd $0）+ 3×$0.0095=$0.0285 → 预计合计 $0.0305 ≤ hardCapUsd $0.06（基准 budgetUsd $0.0315） |
| 状态 | PASS | 3 units 全 frame_ready → gate_pass；无 blocked |

## 下一花费用款

- 3 条 HappyWan Lite 480P 5 秒：3 × $0.0095 = **$0.0285**（首次预算内）。
- 之后若 1 条 reject：允许同档重试最多 2 次（含首次总尝试 ≤3）；每次重跑前再过闸；到硬顶或 3 次仍失败 → 停手报告，不升档。

## u2 改词后复闸（2026-12-25T14:44:41.979Z）

- 背景：u2 视频 2 次 content_policy_violation（未扣费，att-clip-u2-1 / -2），回 xl-unit-plan 改温和同义措辞（去重复口型细节与“气声更多”，改“气息更柔、安静放松”）；u1/u3 已成功不动。
- 复闸：u2 frame_ready（首帧复用 accepted）→ PASS；prompt 保留「更轻、更内收」+「回音明显更重／空灵的空间混响」+「嘴唇闭合、不对口型」+ 独白原文；negative 含配乐负向、不压回音／旁白，含闭嘴口型类；subtitle-only 不设 generateAudio。
- 预算：已花 $0.021（首帧 $0.002 + u1/u3 视频 $0.019；失败尝试 $0）+ 本次 $0.0095 = $0.0305 ≤ hardCapUsd $0.06；u2 attemptCount=2 → 这是第 3 次/最后一次同档尝试，仍失败则 blocked 停手。
