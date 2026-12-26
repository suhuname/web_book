# ch11_seg22 组合路线
- 目标：新段 — 第十一章 片段22《早点休息，明天见》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 + 林晚第一人称内心独白）直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「生成第十一章剩下的片段」→ 按最低价档继续，不升档。
- 声音（2026-12-25 晚新规）：现场对白 = 固定声线 + 干声无回音；内心独白 = 固定声线 + voice-cast「内心独白声线」原句（更轻更内收、气声更多、语速更慢，回音／混响明显更重）；短信 = 消息字幕（无语音）；只写人物说话声 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。
- 章节画布：第十一章章节画布 proj-e2eaf005 / canvas-1（data/xl/ch11/canvas.json）；本段新节点 s22-frame-u{K} / s22-video-u{K} / s22-final，段块 y0=23180；参考图全章共用 ref-lin_cf / ref-gu_lightgray / ref-lin_home（本段新增）。
