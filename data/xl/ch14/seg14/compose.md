# ch14_seg14 组合路线
- 目标：新段 — 第十四章 片段14《楼下等你》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 + 林晚第一人称内心独白 + 旁白 + 顾深手机消息本音画外音）直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-26「生成第十四章的全部片段」→ 按最低价档生成 ch14 seg01–32，不升档。沿用既有定妆（林晚采风通勤 / 居家 / 白裙、顾深深灰西装 / 深蓝衬衫、沈瑶、周明），不再花定妆钱。
- 声音（2026-12-26 v3）：内心独白只留林晚当下真正的念头/情绪/判断，字幕用全角括号（…）；人物状态/动作/全知叙事改为第三人称旁白（kind=narration，speaker=旁白），字幕用全角方头括号【…】，独立旁白声线画外念出；顾深手机消息 = 发送者本音画外念出（干声、无回音、字幕不加括号，kind=message）；只写人物说话声 + 旁白 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。
- 章节画布：第十四章章节画布（data/xl/ch14/canvas.json，建章时写入）；本段新节点 s14-frame-u{K} / s14-video-u{K} / s14-final，段块 y0=14380；参考图全章共用 ref-lin_cf / ref-lin_home / ref-lin_white / ref-gu_suit / ref-gu_office / ref-shen / ref-zhou。

## v5 转换（2026-12-26）
- 用户：「继续生成第十四章的下五个片段」→ ch14 seg12–16 按 v5 继续（seg01–11 已完成不回改；本目录 v3 历史内容保留）。
- 目标：沿用既有 accepted 首帧（$0.003/段），把 v3 计划转成 v5：`params.subtitleConvention=v5`；旁白 3 条只上字幕【…】、不念（5 秒 / 15 秒 prompt 去掉旁白原文 / 标签 / 声线句）；顾深手机消息 1 条只上字幕「顾深：我在楼下等你。」、不念（5 秒 / 15 秒 prompt 去掉消息原文 / 标签 / 朗读声线；v5 消息卡带前缀、名字加粗）；不写背景音乐；成片保留原带 AAC。
- 当前：stage=frames（v5 重过闸前）；route=[xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]；next=[xl-video-gate]。
- 成本：已花 $0.003（首帧）；hardCapUsd $0.06 / 段。
