# ch8_seg01 组合路线
- 目标：新段 — 第八章 片段01《余温》，15 秒 = 3×5 秒 HappyWan Lite 480P。
- 当前：stage=init；next=[xl-storyboard-beats]；blockedReason 无
- route：[xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, xl-firstframe, xl-video-gate, xl-happywan, xl-clip-review, xl-stitch, xl-production-log, xl-verify-evolve]
- 跳过 / 不加：xl-dialogue-voice / xl-ambient-sound / xl-clip-bridge —— subtitle-only 默认字幕档，无原声 / 环境音 / 接缝需求；台词前逐字复用 voice-cast 声线短语（软约束）。
- 交接条件：每步完成用 route-step 弹队首；xl-video-gate 未 pass 不排 xl-happywan；预算按 xl-unit-plan（budgetUsd $0.0315 / hardCapUsd $0.06），同条最多 2 次重试。
- 用户授权：2026-12-25「第7章已经生成到片段5了，把后续片段也生成了，同时把第八章的内容也做了」→ 按最低价档继续，不升档。

## v2 返工 · 旁白改人物独白（2026-12-25 晚）

- 用户授权：2026-12-25 晚「你试下给第八章的第一个片段里面旁白换成人物独白，字幕也同步替换」。
- 范围：只做 ch8_seg01。按 2026-12-25 晚新规，把 4 条第三人称旁白字幕改成林晚第一人称内心独白（画外音，林晚固定声线念出，嘴唇闭合不对口型）；「别想了。」保持林晚现场对白逐字不动。
- 路线：`xl-storyboard-prompts → xl-unit-plan → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`。
- 首帧沿用 v1（不重做、不花钱）；只重生成 3 条 5 秒视频（3×$0.0095 = $0.0285，第 2 次尝试，硬顶内），再重拼 15 秒、重烧 5 条字幕（含 4 条内心独白）。
- 旧 v1 留档：`data/xl/ch8/seg01/_backup_v1/`、`assets/renders/ch8/seg01/raw/u{1,2,3}.v1.mp4`。
- 本次不改正文、不改技能版本 / 模型 / 价格策略。

### 实际执行结果（2026-12-25 晚）

- 完成：stage=verified；3/3 PASS（warn 2）；route 已消费完，next=[]；costUsd $0.06（= hardCap，用满）：v1 $0.0315 + v2 3×$0.0095=$0.0285；首帧 $0 复用。
- 并发失败：20:29 三条并行提交 429 `tier_limit_exceeded`「This workspace plan does not include this model. No charge.」（同时段第十章并发 8 个 frame job）→ 记 infra failure cost 0 / 不计 attemptCount → 20:40 起串行重试成功（u1 20:43、u2 20:49、u3 20:52；期间 OpenTV server 被重启，重新 npm start 后从断点续跑）。
- 字幕：STT+RMS 重定后按成片 STT 二次校准，5 条（$0 重烧）：0.54–4.16 / 4.90–7.46 / 7.46–10.04 / 11.80–12.88 / 13.42–14.90。
- 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；audio-qc u1 −18.6 / u2 −16.6 / u3 −21.0 / final −17.9 LUFS，warn：u2→u3 响度差 4.4 LU；口型 warn：u1 1.21–1.88s、u3 3.54–4.84s 自然唇动（与语音无关，v1 同量级）。
- 章节画布 proj-456ac12a / canvas-1：video-u1..3 prompt 同步并重跑（takeHistory 2）；s01-final 换成 v2 成片 asset（asset-b14d3d82 / assets/videos/ch8_seg01_15s-5d5020.mp4）。
- 留档：`_backup_v1/`、`raw/u{1,2,3}.v1.mp4`；详见 `verify.md` / `review.md`。
