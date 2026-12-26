# ch10_seg01 组合路线
- 目标：新段 — 第十章 片段01《有什么不一样了》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认档；内心独白直接写进 prompt（画外音、嘴唇闭合不对口型），不启用 generateAudio；无独立验声 / 接缝需求。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「试下生成第十章的第一个片段」→ 按最低价档继续，不升档。
- 声音：2026-12-25 晚新规——只写人物说话声（林晚内心独白）+ 音效，不写背景音乐；成片保留 HappyWan 原带 AAC，不另配乐。

## 实际执行结果（2026-12-25）

- 完成：stage=verified；3/3 PASS；cost $0.041（首帧 $0.003 + 视频 4×$0.0095：u1 重试 1 次）；route 已消费完，next=[]。
- 返工：u1 v1 因内心独白时嘴唇随声音张合 → `xl-clip-review` FAIL（归因 prompt）→ 回 `xl-unit-plan` 强化闭唇 + negative 加口型词 → 复用首帧 → `xl-video-gate` → `xl-happywan` 第 2 次（$0.0095）→ u1 v2 PASS；u2/u3 保留。v1 留档 `assets/renders/ch10/seg01/raw/u1.v1.mp4`。
- 成片：15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；3 条 ASS（STT 对齐 0.60–4.66 / 6.02–9.90 / 10.58–14.78）；audio-qc warn（final −18.8 LUFS）；章节画布 proj-2532c180 / canvas-1 挂 `s01-final`（asset-bb794f1d）。
- 余额：26.437→26.393（delta $0.044；本单 attempts $0.041，差额 $0.003 为并行 s02 首帧 + 取整，costAudit.matched=false）；详见 verify.md。
