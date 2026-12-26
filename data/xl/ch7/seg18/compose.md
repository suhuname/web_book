# ch7_seg18 组合路线
- 目标：新段 — 第七章 片段18《比从前更没有勇气》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认字幕档；按 data/xl/voice-cast.md 把固定声线短语逐字写进引号台词前的 prompt（软约束，不改 audioPolicy）。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「第7章已经生成到片段5了，把后续片段也生成了，同时把第八章的内容也做了」→ 按最低价档继续，不升档。
