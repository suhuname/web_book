# ch13_seg10 组合路线
- 目标：新段 — 第十三章 片段10《他怎么这么淡定》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 / 内心独白）+ 旁白 + 音效直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-26「现在继续生成第十三章后五个片段」→ 按最低价档生成 ch13 seg06–10，不升档。新典礼定妆沈瑶黑色西装裙 / 周明典礼西装已由 xl-role-lock 补（各 $0.001，已登记 manifest）。
- 声音（2026-12-26 v3）：旁白 vs 内心独白按归属四问分开——内心独白只写角色此刻知道的心里话 / 念头（第一人称，字幕 `（…）`，固定声线 +「内心独白声线」原句，回音／混响更重）；旁白写未发生 / 未知 / 人物当前状态描述（第三人称，字幕 `【…】`，独立「旁白声线」画外念出，不是角色声线、不套内心独白声线）；现场对白定声线干声无回音。只写人物说话声 + 旁白 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。
- 章节画布：第十三章章节画布（data/xl/ch13/canvas.json，proj-04fd4431 / canvas-1）；本段新节点 s10-frame-u{K} / s10-video-u{K} / s10-final，段块 y0=9980；参考图全章共用 ref-lin_gala / ref-gu_suit / ref-su_daily + 新增 ref-shen_gala / ref-zhou_gala。
