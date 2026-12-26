# 第十二章 ch12_seg01–05 批量出片报告（2026-12-26）

- 用户指令：「生成第十二章的内容，先生成前5个片段」（授权最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch12_seg01` – `ch12_seg05`，5 段 × 3 units = 15 条 5 秒单元 / 5 个 15 秒成片。
- 正文覆盖：从「截稿日前一天。」到「而截稿时间是明天下午五点。」；5 段 beats/prompts/units 新写 `data/xl/ch12/seg01–05/`。
- 成片：`assets/renders/ch12/ch12_seg01_15s.mp4` … `ch12_seg05_15s.mp4`（+ .ass + preview*.png）。全 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、烧字幕、无 BGM。
- 工作单：`data/workorders/ch12_seg01.json` … `ch12_seg05.json`，stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 5/5 通过。
- 章节画布：`proj-053ce4e3` / `canvas-1`（第十二章 · 全章），新增 s01–s05 的 frame/video/final 节点与 ref-lin_cf / ref-gu_office。
- v2 字幕：内心独白 subtitle / subtitleTimings[].text / ASS 均用全角括号（…）；对白不加括号；dialogues[].text 与 prompt 引号原文不带括号。本批无手机消息。

## 结果 / 成本

- 入账：frame $0.016 + video $0.1425 = **$0.1585**（5 段合计）。
- 余额：开工前 $24.765 → 完成后 $24.6055（差 $0.1595）；同一账号跨会话共用，余额差含并行段与失败尝试的可能延迟入账，不逐项归因。
- 失败尝试：ch12_seg01 u1 clip attempt 1: content_policy_violation；ch12_seg01 u3 clip attempt 1: content_policy_violation；ch12_seg03 u3 frame attempt 1: fetch failed；ch12_seg03 u1 clip attempt 1: content_policy_violation；ch12_seg03 u1 clip attempt 2: content_policy_violation；ch12_seg03 u1 clip attempt 1: content_policy_violation；ch12_seg04 u1 frame attempt 1: fetch failed；ch12_seg05 u3 clip attempt 1: content_policy_violation。
- 重试：ch12_seg01 u1 attemptCount=2；ch12_seg01 u3 attemptCount=2；ch12_seg03 u1 attemptCount=2；ch12_seg05 u3 attemptCount=2。
- 验收：按 2fps 10 格接触表（每单元 10 帧，`data/xl/ch12/segSS/review/seg_sheet30.jpg`）+ ffprobe 规格 + 静态闸（xl-video-gate 全 pass）。**已做 STT 校时**：本地 faster-whisper small 转写 15 条 clip 的音频，按词级时间戳校正 subtitleTimings；未逐条人耳听校回音/混响听感。
- **STT 发现并修正**：ch12_seg02 u2 实际出声顺序为「……嗯？」（5.05–6.36）→ 内心独白「我面前的屏幕忽然闪了一下，黑了。」（6.97–9.84），与规划初排相反 → 已同步 dialogues / subtitle / subtitleTimings，ASS 按实际顺序烧录。
- **偏差**：ch12_seg03 u1 原计划含内心独白「我的声音开始发紧。」；旧镜头方案 2 次 content_policy → 重设镜头（过肩近景 + 新首帧）→ 第 1 次仍拒 → 减负后**删去该条内心独白**、保留现场对白「怎么了？」「……不知道。」→ 成功。最终该 unit 少 1 条字幕（2 条而非 3 条），字幕总数 28 条（原规划 29 条）。其余对白/独白均由 STT 命中。
- **content_policy 回炉**：首轮 15 条 clip 成功 11 / 失败 4（seg01 u1、u3；seg03 u1；seg05 u3；均 $0）→ 简化中性版 prompt 后 seg01 u1、u3、seg05 u3 成功；seg03 u1 旧镜头方案再拒 2 次后按 ch11 先例重设镜头（新首帧 $0.001），新镜头方案第 1 次仍拒 → 减负删 1 条独白后成功。所有失败尝试已记 attempts（costUsd 0，旧 attempt 改名保留）。
- **首帧**：15 张首轮成功 13、fetch failed 2（seg03 u3、seg04 u1；$0）→ 同档重试成功；seg03 u1 重设镜头新首帧 1 张 $0.001（旧 `u1_f.v1.png` 留档）。frame 成本 $0.016。
- audio-qc：5 段 final integrated 偏轻（seg01 −18.5、seg02 −19.4、seg03 −19.6、seg04 −19.4、seg05 −20.2 LUFS；warn，不 fail）；真峰值 −3.4 ~ −6.8 dBFS；成片均 h264 854×480 24fps + AAC 48k stereo，15.000s。
- 声音：林晚第一人称内心独白（画外音、嘴唇闭合不对口型、固定声线 + 更轻更内收 + 更重回音／混响）；首轮长版用 voice-cast「内心独白声线」原句，回炉后 4 个 unit 按 ch11 复盘改简化中性版（去长段口型细节，保留固定声线短语 + 更轻更内收 + 重混响 + 原文）；现场对白干声无回音；只写人物说话声+音效，不写 BGM；保留 HappyWan 原带 AAC。
- 未改正文/分镜；未改技能模型/价格策略。

## 逐段

| 段 | 标题 | 台词+独白字数 | costUsd | 失败尝试 |
|---|---|---|---|---|
| ch12_seg01 | 《截稿日前一天》 | 70 | $0.0315 | 2 |
| ch12_seg02 | 《差不多了》 | 46 | $0.0315 | 0 |
| ch12_seg03 | 《……不知道》 | 34 | $0.0325 | 4 |
| ch12_seg04 | 《你听到风扇声了吗》 | 56 | $0.0315 | 1 |
| ch12_seg05 | 《越快越好》 | 70 | $0.0315 | 1 |

- 详细逐段 verify：`data/xl/ch12/seg01/verify.md` … `seg05/verify.md`；台账：`data/xl/ledger.csv`；进度表：`data/xl/PROGRESS.md`。

---

- 后续 seg06–27（22 段）批次报告：[BATCH_REPORT_06-27.md](BATCH_REPORT_06-27.md)（2026-12-26，22/22 verified）。
