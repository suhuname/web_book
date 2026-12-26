# ch9_seg26 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg26.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:45.125Z
- 工作单：`data/workorders/ch9_seg26.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg26_15s.mp4`（1,014,589 B，sha256 3095103f9faff54b…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 26.753 → 26.7215 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-a0656488`（09-26 你的设计不错 · 15s 成片，y=20208） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：沈瑶打断了她，语气依然硬邦邦的， → 沈瑶打断我，语气还是硬邦邦的。；u2：但声音里多了一丝不易察觉的温度， → 但我听得出，那声音里多了一点温度，；u3：说完，她转身走了。 → 我看着她转身走了。。
- 成片：`assets/renders/ch9/ch9_seg26_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,378,065 B；sha256 `293c44a43ea7…`）；从 `data/xl/ch9/seg26/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u1,u2），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -1.5 dBTP。
- ASR：`但是 你不用说了沈瑶打断我语气还是硬帮帮的但我听得出那声音里多了一点温度你的设计确实不错我不说假话`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg26/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u2）HPSS P-only + 纯底噪床；有对白 unit（u1,u3）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,377,714 B；sha256 `98bf8dd87e71…`；备份 `data/xl/ch9/seg26/_backup_v2/`。
- 响度：-17.9 LUFS / -3.6 dBTP；ASR：`但是 你不用说了沈瑶打断我语气还是硬帮帮的但我听得出那声音里多了一点温度你的设计确实不错我不说假话`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 0 条独白（无）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,381,242 B；sha256 `56d4f8d01c13c138…`（v3 `98bf8dd87e71ce0c…`）；响度 -17.9 LUFS / -3.6 dBTP。
- 备份：`data/xl/ch9/seg26/_backup_v3/`；细则见 `data/xl/ch9/seg26/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
