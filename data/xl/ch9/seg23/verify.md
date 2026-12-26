# ch9_seg23 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg23.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:43.273Z
- 工作单：`data/workorders/ch9_seg23.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg23_15s.mp4`（1,017,590 B，sha256 7e731f6b67d98693…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.042 = attempts 合计 $0.042；**超出首次 budgetUsd $0.0315，≤ hardCapUsd $0.06（返工重做 u3：顾深服装不符 → 补 gu_office ref 双人近景；新首帧 $0.001 + 新视频 $0.0095；旧 clip 留档 $0.0095 计入）**；批次滚动余额 26.858 → 26.816 |
| attempts | PASS | 9 条；frames 4 / clips 5 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 5 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-726a8cb2`（09-23 背后传谣言 · 15s 成片，y=19320） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 返工：初始 u3 顾深深灰短袖不符 → clip-review reject → 双人近景重做（refs gu_office+lin_cf），新首帧+新视频 1 次成功；旧 clip 留档 `u3.v1.mp4`；详见 `data/xl/ch9/BATCH_REPORT.md`。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：他顿了顿，目光扫过全场： → 我看他顿了顿，目光扫过全场：；u2：他没有说完后面的话。 → 他没说完我懂。；u3：但那个停顿，比任何警告都更有分量。 → 但我听得出，那个停顿比警告更有分量。。
- 成片：`assets/renders/ch9/ch9_seg23_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,386,568 B；sha256 `8efc150bf960…`）；从 `data/xl/ch9/seg23/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.9 LUFS / -3.9 dBTP。
- ASR：`如果有人对我的判断有质疑可以直接来找我但如果有人在背后传谣言他没说完我懂但我听得出那个停顿比警告更有分量`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg23/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u3）HPSS P-only + 纯底噪床；有对白 unit（u1,u2）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,387,237 B；sha256 `ca68978111f7…`；备份 `data/xl/ch9/seg23/_backup_v2/`。
- 响度：-17.8 LUFS / -4.3 dBTP；ASR：`如果有人对我的判断有质疑可以直接来找我但如果有人在背后传谣言他没说完我懂但我听得出那个停顿比警告更有分量`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 1 条独白（u2: sim_ref 0.321→0.567）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,389,828 B；sha256 `200b2974b22bd963…`（v3 `ca68978111f7c2d0…`）；响度 -17.8 LUFS / -4.3 dBTP。
- 备份：`data/xl/ch9/seg23/_backup_v3/`；细则见 `data/xl/ch9/seg23/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
