# ch15_seg24 组合路线
- 目标：新段 — 第十五章 片段24《这条路终于有人一起走了》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 + 林晚第一人称内心独白）直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-26「生成第十五章的全部片段」→ 按最低价档生成 ch15 全部 29 段（seg01–seg29），不升档。
- 声音（2026-12-26 v2）：内心独白字幕用全角括号（…）包住（括号只进 subtitle / subtitleTimings[].text / ASS，不进 dialogues[].text 与 prompt 引号原文）；现场对白 = 固定声线 + 干声无回音；内心独白 = 固定声线 + 脸颊闭合不对口型 + 更轻更内收 + 更重回音／混响（简化中性版，同 ch13 回炉后口径）；只写人物说话声 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。本章无手机消息。
- 章节画布：第十五章章节画布（data/xl/ch15/canvas.json，建章时写入）；本段新节点 s24-frame-u{K} / s24-video-u{K} / s24-final，段块 y0=25380；参考图全章共用 ref-lin_white / ref-gu_gray / ref-lin_office / ref-gu_suit。
- 造型：约会复用 林晚白裙 / 顾深浅灰衬衫；周一办公室复用 林晚职场 / 顾深浅灰西装。不新生成定妆。
