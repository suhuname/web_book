# 第十三章 ch13_seg01–05 批量出片报告（2026-12-26）

- 用户指令：「生成第十三章前五个片段」（授权最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch13_seg01` – `ch13_seg05`：5 段 × 3 units = 15 条 5 秒单元 / 5 个 15 秒成片。
- 正文覆盖：从「颁奖典礼那天，广州迎来了入秋后第一个大晴天。」到「宴会厅里座无虚席。」（林晚第一人称「我看见宴会厅里座无虚席。」）；下接入座、沈瑶对话（未在本批做）。
- 段名：01《入秋第一个大晴天》、02《绝对是最亮眼的》、03《别紧张》、04《确实很配》、05《该进去了》。
- 成片：`assets/renders/ch13/ch13_seg01_15s.mp4` … `ch13_seg05_15s.mp4`（+ .ass + _preview*.png）。全 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、烧 24 条字幕、无 BGM。
- 工作单：`data/workorders/ch13_seg01.json` … `ch13_seg05.json`，全部 stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 5/5 通过。
- 新章节画布：**proj-04fd4431 / canvas-1**（第十三章 · 全章），38 nodes（3 refs + 15 frame + 15 video + 5 final）/ 37 edges；ref-lin_gala / ref-gu_suit / ref-su_daily；成片节点 s01-final…s05-final。
- 新典礼定妆（xl-role-lock，nano-banana-3-lite 1K 3:4，各 $0.001）：`assets/role/林晚_全身_深蓝礼服.png`（深蓝缎面小方领短袖收腰 A 字及膝裙、低马尾）、`assets/role/顾深_全身_深灰西装.png`（深灰西装、白衬衫、暗蓝领带）；已登记 manifest + data/xl/roles/*.md；check-role 通过。顾深暗蓝领带与林晚深蓝裙同色贯穿 03–05；苏漫回忆段沿用既有苏漫日常定妆。
- 声音：默认 subtitle-only，不设 generateAudio；人物说话声（现场对白 + 林晚第一人称内心独白，画外音；seg02 苏漫回忆对白）+ 音效；negative 压背景音乐、配乐、BGM；无手机消息、无第三人称旁白；v2：内心独白 subtitle / subtitleTimings[].text / ASS 均带全角括号（…），对白不加；成片保留原带 AAC。

## 结果 / 成本

- 入账：frame $0.015 + video $0.171 = **$0.186**（5 段合计，含 3 条缺声 reject 的已付费重做 $0.0285）；另有新定妆 2 张 $0.002 → 全批 **$0.188**。
- 余额：开工前 $23.8675（2026-12-26T07:54:53Z 快照）→ 完成后 $23.6785，差 **$0.189**；workorder $0.186 + 定妆 $0.002 = $0.188，多出 $0.001 未逐项归因。
- 逐段：seg01 $0.0315（frame .003 + video .0285）；seg02 $0.0315；seg03 $0.0315；seg04 $0.0505（frame .003 + video .0475，含 2 条缺声 reject 重做）；seg05 $0.041（frame .003 + video .038，含 1 条缺声 reject 重做）。
- 失败 attempts 9 条全部 $0：首帧 fetch failed 1（seg04 u3）；视频 content_policy 8（首轮 7：seg01 u3、seg02 u2、seg03 u1/u2/u3、seg04 u1、seg05 u1；加上 seg03 u2 第 2 次 1）。
- 成功但 reject：3 条（seg04 u1/u3、seg05 u1 初版缺内心独白声；已付费仍计入 costUsd）。重试：ch13_seg01 u3 attemptCount=2；ch13_seg02 u2 attemptCount=2；ch13_seg03 u1 attemptCount=2；ch13_seg03 u2 attemptCount=3；ch13_seg03 u3 attemptCount=2；ch13_seg04 u1 attemptCount=3；ch13_seg04 u3 attemptCount=2；ch13_seg05 u1 attemptCount=3。

## 偏差与处置（重要）

1. **content_policy 8 次（$0）→ 简化中性版 prompt**：按 ch12 复盘，去掉冗长动作铺陈与长段声线复述，保留固定声线短语、逐字原文、画外内心独白、嘴唇闭合不对口型、更轻更内收、更重回音混响、音效；首帧/台词/预算不变；同步 canvas 视频节点 prompt。6 条重试通过。
2. **seg03 u2 两次被拒 → 第 3 次前减负（最终少 1 条字幕）**：删去 1 条内心独白「我看到他今天穿了深灰色的西装，系着一条暗蓝色领带。」只留现场对白「你发现了吗？」；subtitle / subtitleTimings 同步（1 条）；原 v1/v2 prompt 与删前 dialogues 存 `data/xl/ch13/seg03/_backup_v1/`、`_backup_v2/`；实际 workorder dialogues/prompt 为准。全批字幕 24 条（原规划 25）。
3. **STT + RMS 发现 3 条「成功但缺内心独白声」的 clip → reject → 回炉**：seg04 u1（缺整句）、seg04 u3（缺两句）、seg05 u1（只听到「走吧。」）。旧 clip 改名 `assets/renders/ch13/seg04/raw/u1.v2.mp4`、`u3.v1.mp4`、`seg05/raw/u1.v2.mp4` 留证；归因 prompt（声音缺失）；改 prompt 强调「林晚嘴唇闭合、不对口型，以画外内心独白缓慢说出清晰可闻的话」，首帧复用。三条同档重试**全部成功**，STT 复听：seg04 u1 整句命中、seg04 u3 两句命中、seg05 u1「走吧。」+「他朝我伸出手。」命中。**这是一类新偏差：视频生成成功≠有独白声，必须 STT + RMS 复核。**
4. **seg05 u2 实际出声顺序反转**：STT 听到顾深「该进去了。」（5.00–5.80）先，林晚内心独白（6.40–9.92）后，原规划 inner→spoken；已同步 dialogues/subtitle/subtitleTimings。其余 unit 的 STT 顺序与规划一致。
5. **STT 词级校时**：本地 faster-whisper small 转写 15 条 raw clip 并取词级时间戳，校正 24 条 subtitleTimings；同音误识不计 fail（肩头→尖头、衬得→趁着、苏漫→苏曼、话到→画到、座无虚席→坐无虚席等）。
6. **audio-qc**：5/5 通过（均 warn，不 fail）：final −18.4 / −18.5 / −19.1 / −18.6 / −18.8 LUFS 略偏轻；seg04 u1→u2 4.6 LU、u2→u3 6.1 LU 响度差 warn；真峰值 ≤ −4.5 dBFS；未做二次归一化。未逐条人工听校回音/混响听感。
7. 首帧：15 张首轮成功 14、fetch failed 1（seg04 u3，$0）→ 同档重试成功；首帧成本 $0.015。全部 1344×756 16:9 accepted。
8. 未改正文/大纲/角色设定；未改模型/价格策略（仍 HappyWan Lite 480P 5s；首帧 nano-banana-3-lite 1K）。新典礼定妆是正文服装描写所需。

## 逐段

| 段 | 标题 | 字幕条数 | costUsd | 失败 attempts | 最终字幕证据 |
|---|---|---|---|---|---|
| ch13_seg01 | 《入秋第一个大晴天》 | 4 | $0.0315 | 1 | data/xl/ch13/seg01/review.md |
| ch13_seg02 | 《绝对是最亮眼的》 | 4 | $0.0315 | 1 | data/xl/ch13/seg02/review.md |
| ch13_seg03 | 《别紧张》 | 6 | $0.0315 | 4 | data/xl/ch13/seg03/review.md |
| ch13_seg04 | 《确实很配》 | 4 | $0.0505 | 2 | data/xl/ch13/seg04/review.md |
| ch13_seg05 | 《该进去了》 | 6 | $0.041 | 1 | data/xl/ch13/seg05/review.md |

- 详细 verify：`data/xl/ch13/seg01/verify.md` … `seg05/verify.md`；`review.md`（+ seg04/05 `review-round1.md` reject 历史）；台账 `data/xl/ledger.csv`；进度 `data/xl/PROGRESS.md`。
- 过程脚本：`temp/xl-ch13-batch/`；STT 结果 `temp/xl-ch13-batch/stt/stt.json`、对照 `stt-by-unit.txt`；接触表 `temp/xl-ch13-batch/frame-contact-big.jpg`、`final-subtitle-contact.jpg`。
