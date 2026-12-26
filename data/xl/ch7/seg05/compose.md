# ch7_seg05 组合路线
- 目标：新段 — 第七章 片段05《他是老板》，15 秒 = 3×5 秒 HappyWan Lite 480P，默认字幕档。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认字幕档，无原声 / 环境音 / 接缝需求；05 起按 `data/xl/voice-cast.md` 在 unit prompt 的引号台词前逐字复用固定声线短语（软约束，不改 audioPolicy）。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「继续生成第七章 片段5」→ 按前段同档同预算执行。
