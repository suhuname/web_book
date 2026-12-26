# ch10_seg20 组合路线
- 目标：新段 — 第十章 片段20《从来没有人这样等过》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；对白与林晚内心独白直接写进 prompt（内心独白画外音、嘴唇闭合不对口型），不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「把第十章剩余的片段都生成了」→ 按最低价档继续，不升档。
- 声音：只写人物说话声（对白 + 第一人称内心独白）+ 音效，不写背景音乐；成片保留 HappyWan 原带 AAC，不另配乐。
- 章节画布：`data/xl/ch10/canvas.json` → proj-2532c180 / canvas-1；本段新节点 s20-frame-u{K} / s20-video-u{K} / s20-final，段块 y0=20980。
