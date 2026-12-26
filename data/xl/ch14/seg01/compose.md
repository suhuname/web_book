# ch14_seg01 组合路线
- 目标：新段 — 第十四章 片段01《第五天》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；人物说话声（现场对白 + 林晚第一人称内心独白 + 旁白 + 顾深手机消息本音画外音）直接写进 prompt，不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-26「生成第十四章的全部片段」→ 按最低价档生成 ch14 seg01–32，不升档。沿用既有定妆（林晚采风通勤 / 居家 / 白裙、顾深深灰西装 / 深蓝衬衫、沈瑶、周明），不再花定妆钱。
- 声音（2026-12-26 v3）：内心独白只留林晚当下真正的念头/情绪/判断，字幕用全角括号（…）；人物状态/动作/全知叙事改为第三人称旁白（kind=narration，speaker=旁白），字幕用全角方头括号【…】，独立旁白声线画外念出；顾深手机消息 = 发送者本音画外念出（干声、无回音、字幕不加括号，kind=message）；只写人物说话声 + 旁白 + 音效，不写背景音乐；成片保留 HappyWan 原带 AAC。
- 章节画布：第十四章章节画布（data/xl/ch14/canvas.json，建章时写入）；本段新节点 s01-frame-u{K} / s01-video-u{K} / s01-final，段块 y0=80；参考图全章共用 ref-lin_cf / ref-lin_home / ref-lin_white / ref-gu_suit / ref-gu_office / ref-shen / ref-zhou。

## 2026-12-26 深夜 · 用户点名局部返工（u3 → v5）
- 触发：用户发来 ch14_seg01 u3 预览「这个片段重新生成，规则已经改了，手机消息不用念出来」。
- 范围：只改 u3；u1/u2 沿用（仍按 v3）。params.subtitleConvention 仍是 v3；只在 u3 写 unit 级 `subtitleConvention:"v5"`（覆盖 params，xl-verify-evolve v13）。
- u3 新口径（v5）：顾深第二条消息只上字幕 `顾深：不急，慢慢来。`（不念）；旁白只上字幕 `【林晚还没来得及回复，第二条消息就追了过来。】`（不念）；prompt 去掉消息原文 / 旁白原文 / 声线朗读句，只留画面 + 音效；全程无人物对白与人声，她闭唇不开口。
- route：[xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]；next=[xl-video-gate]。
- 预算：已花 $0.0315；u3 第 2 次尝试（原 attempt 1）→ +$0.0095 = $0.041 ≤ hardCap $0.06；首帧沿用 u3_f.png 不重做；旧 clip 留档 assets/renders/ch14/seg01/raw/u3.v1.mp4。
