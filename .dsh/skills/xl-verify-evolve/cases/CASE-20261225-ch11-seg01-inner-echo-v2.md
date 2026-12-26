# CASE-20261225 · ch11_seg01《迟迟没有迈出脚步》第十一章首段 + 内心独白声线回炉 v2

- 范围：第十一章首段 `ch11_seg01`《迟迟没有迈出脚步》；3×5s HappyWan Lite 480P；授权 2026-12-25「你试下生成第十一章的第一个片段」。
- 结果：3/3 PASS；cost $0.06（首帧 3×$0.001 + 视频 6×$0.0095：v1 3 条 + v2 3 条）= hardCap $0.06 用满；budgetUsd $0.0315。
- 内容：ch_11 开篇两个自然段 → 周一清晨星澜文化写字楼下，林晚站在台阶前仰头看玻璃门、右手捏包带、脚步迟疑；三条林晚第一人称内心独白（画外音、嘴唇闭合不对口型）：u1「周一早上，我站在公司楼下，迟迟没有迈出脚步。」/ u2「昨晚我几乎一夜没睡，脑子里反复回放那句话。」/ u3「他说，我找了你三年。每一个字都刻在我脑海里。」；周明「早啊，林晚！」等对白留给 seg02（15 秒不塞 3 条对白）。共 57 字 ≤70。
- **偏差 1（跨 session 新规撞车）**：本段 v1 三条视频 21:56–22:03 生成；22:05 另一 session 落地 2026-12-25 晚「内心独白声线」新规（voice-cast 新增原句 + check-prompts/verify-workorder 断言 回音/混响 + 更轻/更内收/气声）。本段未交付 → 按新规回炉：prompts.md + units[].prompt 固定声线短语后紧接 voice-cast 原句；**同步 canvas 节点 s01-video-u{1,2,3} 的 prompt**（不同步则重跑仍用旧词）；首帧复用（$0），同档重跑 3 条（$0.0285，attempt 2/3）。v1 留档 `data/xl/ch11/seg01/_backup_v1/`、`raw/u{1,2,3}.v1.mp4`，clips[] v1 记 reject。**教训：并行 session 下，技能文件可能在本会话进行中被改（SKILL.md version / mtime）；动笔前重读技能版本与 voice-cast mtime，别用开场加载的旧版。**
- **偏差 2（假进度事故，已修）**：回炉后第一次 collect 脚本看到节点 data.status=completed 就「接管旧资产」没有 POST run，clips-result 写回 v1 的 jobId（看起来完成实际是旧片）。修：对「要重跑」的节点直接 POST run，完成后断言 `asset.relativePath !== 旧 asset`；否则报错。教训：重跑不要用「节点 status == completed 就收」做幂等判断，幂等键该是本轮 jobId / 新 asset。
- 观察 3：**回音／混响无可测差异** —— 尾音 0.26s 高于底噪粗测 v1→v2：u1 0.5→−1.1 / u2 1.8→1.7 / u3 −0.3→0.6 dB；prompt 已含原句但 HappyWan Lite 未见明显混响尾音。无现场对白可比（全段独白）；attempt 2/3 + hardCap 用满不再重跑，记 warn。候选：xl-clip-review 的「听不出区别记 warn」在纯独白段缺参考时如何判，可考虑写进 review-checklist（待复现）。
- 观察 4：audio-qc **warn：u1 −15.8 → u2 −19.3 响度差 3.5 LU**（final −17.9 LUFS、真峰值 −5.2 dBFS，落在 −18~−14 内）；未归一化未叠乐。
- 口型：5fps 25 格 mouth sheet 复核三条闭唇无对口型；首帧/视频 vision 复核无字、服装对。
- 字幕：STT small v2 3/3 命中（u1「迈→卖」同音误识）；subtitleTimings 0.32–4.86 / 5.62–9.74 / 10.20–14.94（RMS 活动段校正）；preview 3 张核字幕完整不压脸。
- 章节画布：**第十一章新建** `data/xl/ch11/canvas.json` → proj-e2eaf005 / canvas-1（第十一章 · 全章）；节点 ref-lin_cf / s01-frame-u1..3（y 80/421/762）/ s01-video-u1..3 / s01-final（x1908, y80，asset `assets/videos/ch11_seg01_15s-f4b3af.mp4` / asset-2c0113e5）；同画布另一 session 并行做 seg02（s02-*），PUT 用 expectedRevision 重试，未相扰。
- 是否触发技能进化：记录 2 条观察（跨 session 读技能版本；重跑节点幂等键）待复现再提案；本段未改任何技能/模型/价格。
