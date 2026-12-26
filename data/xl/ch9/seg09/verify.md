# ch9_seg09 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg09.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:34.630Z
- 工作单：`data/workorders/ch9_seg09.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg09_15s.mp4`（1,091,589 B，sha256 04a2dfd27e0e9b44…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0335 = attempts 合计 $0.0335；**超出首次 budgetUsd $0.0315，≤ hardCapUsd $0.06（返工重设 u2：手部特写 3 次 content_policy → 面部近景；多 1 张废首帧 + 1 张新首帧，+$0.002）**；批次滚动余额 27.301 → 27.2675 |
| attempts | PASS | 11 条；frames 5 / clips 6 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-805f986d`（09-09 一盆冰水 · 15s 成片，y=15176） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 返工：u2 手部特写 3 次 content_policy_violation（未扣费）→ 重设面部近景，新首帧+新视频 1 次成功；旧首帧/结果留档 v1；详见 `data/xl/ch9/BATCH_REPORT.md`。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：林晚站在隔间里，手指冰凉，整个人像被一盆冰水从头浇到脚。 → 我站在隔间里，手指冰凉，像被一盆冰水从头浇到脚。；u2：抄袭。／这两个字对设计师来说，是最致命的指控。 → 抄袭。这两个字，对我这个设计师来说是最致命的指控。；u3：她没有抄袭。她绝对不能在这种时候乱了阵脚。 → 我没有抄袭。我绝不能在这种时候乱了阵脚。。
- 成片：`assets/renders/ch9/ch9_seg09_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,525,446 B；sha256 `835161c1ef13…`）；从 `data/xl/ch9/seg09/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 3 条（u1,u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -4.5 dBTP。
- ASR：`我站在隔间里手指冰凉像被一盆冰水从头交到脚抄袭这两个字对我这个设计师来说是最致命的指控我没有抄袭我绝不能在这种时候乱了阵脚`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg09/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,527,711 B；sha256 `2b65bbdf99f6…`；备份 `data/xl/ch9/seg09/_backup_v2/`。
- 响度：-17.8 LUFS / -4.6 dBTP；ASR：`我站在隔间里手指冰凉像被一盆冰水从头浇到脚抄袭这两个字对我这个设计师来说是最致命的指控我没有抄袭我绝不能在这种时候乱了阵脚`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 1 条独白（u2: sim_ref 0.276→0.714）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,530,764 B；sha256 `e7f2cb04568f9c23…`（v3 `2b65bbdf99f6ea37…`）；响度 -17.9 LUFS / -2.9 dBTP。
- 备份：`data/xl/ch9/seg09/_backup_v3/`；细则见 `data/xl/ch9/seg09/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
