# ch12_seg04 组合路线
- 目标：新段 — 第十二章 片段04《你听到风扇声了吗》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 + 林晚第一人称内心独白）直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-26「生成第十二章的内容，先生成前5个片段」→ 按最低价档生成 ch12 seg01–05，不升档。
- 声音（2026-12-26 v2）：内心独白字幕用全角括号（…）包住（括号只进 subtitle / subtitleTimings[].text / ASS，不进 dialogues[].text 与 prompt 引号原文）；现场对白 = 固定声线 + 干声无回音；内心独白 = 固定声线 + voice-cast「内心独白声线」原句（更轻更内收、气声更多、语速更慢，回音／混响明显更重）；只写人物说话声 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。本批 5 段无手机消息。
- 章节画布：第十二章章节画布（data/xl/ch12/canvas.json，建章时写入）；本段新节点 s04-frame-u{K} / s04-video-u{K} / s04-final，段块 y0=3380；参考图全章共用 ref-lin_cf / ref-gu_office。
