# ch8_seg01《余温》全链验证（xl-verify-evolve）· v2 内心独白重制

- 验证时间：2026-12-25T13:13:56Z（workorder.updatedAt）
- 工作单：`data/workorders/ch8_seg01.json`
- 结论：**PASS**（3/3 PASS；validate-workorder + verify-workorder 均通过，警告 0）
- 用户授权：2026-12-25 晚「你试下给第八章的第一个片段里面旁白换成人物独白，字幕也同步替换」
- 范围：只做 ch8_seg01；首帧复用 v1（$0）；重生成 3 条 5 秒；重拼成片、重烧 5 条字幕。正文未改。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch8/ch8_seg01_15s.mp4`（1,946,219 B）；ffprobe video 15.000 / audio 15.000 / 2ch / 48000Hz；不另配乐、不 `-an`，原带音轨保留 |
| 最低价档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧沿用 v1 opendesign:nano-banana-3-lite 1K accepted 3 张 1344×756 |
| 成本 / 预算 | PASS，costAudit.matched=false（并行干扰） | costUsd **$0.06** = attempts 合计 $0.06；v1 $0.0315 + v2 3×$0.0095=$0.0285（首帧 $0 复用）；≤ hardCapUsd $0.06（正好用满）；budgetUsd $0.0315 是首次基准，重试用 hardCap 余量。明细：frame success 3×$0.001=$0.003；clip success 6 条×$0.0095=$0.057（v1 3 + v2 3）；clip failed 3 条 $0（429 infra） |
| 实际花费 / costAudit | 说明 | 重制前 20:19 余额 26.3635 → 完成后约 21:15 余额 26.272，差 $0.0915；同期第十章并发 totalCostUsd 0.0765→0.1345（+$0.058）。$0.0285+$0.058=$0.0865 与余额差 $0.0915 差 $0.005（并行/取整/同 workspace 其他消费），不归本单；本单按 attempts 合计 $0.06，不把并行费用算进来。 |
| attempts | PASS | 12 条：frame success 3、clip success 6（v1 3 + v2 3）、clip failed 3（429 infra，cost 0）；u1/u2/u3 attemptCount 1→2 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9 沿用 v1，未重做、未花首帧费 |
| v2 片段 | PASS | 3/3 pass；u1 冰箱前内心独白；u2 白水寨回忆两句内心独白；u3「别想了。」现场对白 + 内心独白「但我的心跳不听话。」 |
| 内心独白（新规） | PASS | 4 条林晚第一人称 `kind:"inner"`（A「团建回来的那个周末，我过得有些心不在焉。」B「那个拥抱的画面总会不自觉地浮现在我脑海里」C「白水寨的山风中，顾深的手臂环在我腰间」D「但我的心跳不听话。」）原文进 prompt/subtitle；固定声线短语 + 画外音 + 嘴唇闭合不对口型 + 音效；「别想了。」保留林晚现场对白逐字；negative 含「背景音乐、配乐、BGM」，无「旁白」负向 |
| STT 抽听 | PASS | 本地 faster-whisper small：u1 0.48–2.00 + 2.60–4.06 逐字；u2 0.00–2.36 + 2.64–4.98（同音 的/地；初听 顾身/还在 → 含原句 initial_prompt 复听为 顾深/环在，logprob −0.249 vs −0.259）；u3「别想了」1.44–2.58（STT 1.58–2.64）+「但我的心跳不听话。」3.54–4.84。成片 STT 再听：u1 0.54–4.10 / u2 4.92–7.46 + 7.46–10.04 / u3 11.86–12.86 + 13.44–14.90，逐句命中 |
| 口型 | PASS（warn 2） | MediaPipe FaceLandmarker + face mesh innerRatio：u1 1.21–1.88s 自然张合（峰值 ~0.50）、u3 3.54–4.84s（~0.14）；与语音 RMS 相关仅 0.27 / 0.25，v1 无独白时同量级张合（u1 同段 max 0.51）→ 判为表情，不是随独白对口型；u2 林晚 0.003–0.022 全程闭唇。详见 review.md |
| 字幕 | PASS | 5 条 ASS：0:00:00.54→0:00:04.16 / 4.90→7.46 / 7.46→10.04 / 11.80→12.88 / 13.42→14.90（两位厘秒）；按成片 STT 二次校准（$0 重烧）；preview_s1..s5 肉眼核 5 条完整、白字黑描边、居中下方、不压脸 |
| 音轨 QC | PASS（warn 1） | audio-qc：u1 −18.6 / u2 −16.6 / u3 −21.0 / final −17.9 LUFS，真峰值 −7.5 / −4.7 / −5.3 / −4.8 dBFS；u2→u3 响度差 4.4 LU > 3 → warn（未归一化、未叠乐） |
| 章节画布 | PASS | `data/xl/ch8/canvas.json` → proj-456ac12a / canvas-1；沿用 video-u1..3 节点改 v2 prompt 重跑（takeHistory 2，activeTakeIndex 1，v1 take 保留）；s01-final outputAssets 换新成片 `assets/videos/ch8_seg01_15s-5d5020.mp4`（asset-b14d3d82），旧 asset 进 previousOutputAssets |
| 留档 | PASS | `data/xl/ch8/seg01/_backup_v1/`（v1 docs + ASS + 成片 + preview + review）；`assets/renders/ch8/seg01/raw/u{1,2,3}.v1.mp4` |

## 过程要点

- 改写：4 条第三人称旁白 → 林晚第一人称内心独白（A/C/D 已改「我」；D「但心跳不听话。」→「但我的心跳不听话。」满足第一人称）；B 原本已是第一人称。逐字对白「别想了。」不动。字幕 5 条同步改，`subtitleTimings` 全重定。
- 提示词：每条 5s prompt 加林晚固定声线短语 `林晚，清透偏轻的年轻女声，音高偏高，标准普通话，语速偏慢，音量偏小。` + 画外音 + 「嘴唇闭合、不对口型」+ 音效；negative 加「背景音乐、配乐、BGM」，u1/u2 另加「张嘴、开口说话、说话口型、对口型、嘴唇开合、露齿」；u3 有现场对白不加口型负向，改正面写「说完把脸更深埋进靠垫，双唇闭合、不再开口，嘴唇保持静止」。
- 并发失败：20:29 三条并行提交时 OpenDesign 返回 429 `tier_limit_exceeded`「This workspace plan does not include this model. No charge.」，当时同 workspace 的第十章有 8 个并发 frame job 在跑。三条记 `att-clip-u{1,2,3}-v2-infra-fail-1`（cost 0，不起新 take，不计 attemptCount）；20:40 起改**串行**提交成功（u1 20:43、u2 20:49、u3 20:52）。期间 OpenTV server 曾被会话重启打断，重新 `npm start`（41730）后从 workorder 断点续跑（u1 已生成，只跑 u2/u3）。
- 字幕：原本 v1 的 5 条时间（0.4–3.2 等）已不适用；先用 v2 clip STT+RMS 重定，再用成片 15s STT 二次校准到最终 5 条；两次 $0 重烧。
- 未改正文 / 未改技能版本 / 未改模型或价格策略。

## 自动检查

```
== validate-workorder: ch8_seg01 ==
结论：通过（schema + route/next 不变量）

== verify-workorder: ch8_seg01 (余温) ==
  ✔ schema + route/next 不变量通过
  ✔ 视频模型 = opendesign:happywan-lite（最低价档） / 分辨率 = 480p / 单元时长 = 5 秒 / 画幅 16:9
  ✔ audioPolicy = subtitle-only；units = 3 条；3 × 5s = 15s，时间码连续
  ✔ u1/u2/u3 首帧 1344x756 存在；u1/u2/u3 clip 854x480 5.042s；原带音轨 aac
  ✔ costUsd=0.0600 与 attempts 合计一致（12 条尝试）
  ✔ 已花 $0.06 ≤ hardCapUsd $0.06（预算 $0.0315）
  ✔ checks: xl-video-gate pass / xl-clip-review pass / xl-stitch pass
  ✔ 成片时长 15.000s / 854×480 / 24fps / h264 / aac / .ass 有 5 条字幕
  ✔ stage = verified；next = []
结论：通过（警告 0 项）
```

完整输出：`temp/xl-batch/ch8-seg01-rework-verify.log`。

## 人工复核

- 预览：`assets/renders/ch8/ch8_seg01_15s_preview_s1.png` … `_s5.png`（5 条字幕中点）、`_preview.png`、`_preview_u1..u3.png`。
- 接触表：`data/xl/ch8/seg01/review/u1_sheet10.jpg` / `u2_sheet10.jpg` / `u3_sheet10.jpg`；u3 前段 `u3_sheet_0-1.4.jpg`。
- 口型：`u1_mouth_25fps_1.0-2.0.jpg`、`u1_mouth_15fps_2.5-4.1.jpg`、`u2_mouth_5fps.jpg`、`u3_mouth_10fps_1.4-2.9.jpg`、`u3_mouth_12fps_2.8-4.9.jpg`；量化 `review/mouth-metrics.json`、`mouth-metrics-v1.json`。
- STT：`temp/xl-batch/run/ch8_seg01/rework-v2/audio/stt.json`、`stt-final.json`；脚本 `temp/xl-batch/ch8-seg01-stt.py`。
- 旧版留档：`data/xl/ch8/seg01/_backup_v1/`、`assets/renders/ch8/seg01/raw/u{1,2,3}.v1.mp4`。
- 记录：ledger ch8_seg01 行已更新（累计 $0.06）；PROGRESS 行 + 备注；经验记忆 `2026-12-25-010-ch8-seg01-inner-monologue-backport.md`。
