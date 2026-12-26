# ch9_seg13 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg13.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:37.093Z
- 工作单：`data/workorders/ch9_seg13.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg13_15s.mp4`（1,152,413 B，sha256 42591d444c987de1…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 27.173 → 27.1415 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 3 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-293829e4`（09-13 色彩与城市 · 15s 成片，y=16360） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：她打开自己的文件，开始讲。 → 我打开自己的文件，开始讲。；u2：声音有些发紧，但她努力让自己的逻辑保持清晰： → 我声音发紧。；u3：主色调的选取逻辑、辅助色的搭配思路、色彩与城市意象的对应关系…… → 我讲了主色调、辅助色的搭配和城市意象的对应……。
- 成片：`assets/renders/ch9/ch9_seg13_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,481,091 B；sha256 `f901d23c55b6…`）；从 `data/xl/ch9/seg13/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u1,u2），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.9 LUFS / -3.2 dBTP。
- ASR：`我打开自己的文件开始讲关于这次项目的风险评估我声音发紧我们需要重新评估这个项目的可行性大家可以看到这个配色方案采用了暖色调与冷色调的对比营造出一种既温性又现代的视觉感`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg13/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（无）HPSS P-only + 纯底噪床；有对白 unit（u1,u2,u3）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,480,215 B；sha256 `983206b84850…`；备份 `data/xl/ch9/seg13/_backup_v2/`。
- 响度：-17.9 LUFS / -4.1 dBTP；ASR：`我打开自己的文件开始讲关于这次项目的风险评估我声音发紧我们需要重新评估这个项目的可行性大家可以看到这个配色方案采用了暖色调与冷色调的对比营造出一种既温性又现代的视觉感`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 0 条独白（无）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,484,027 B；sha256 `d040fca81813ace3…`（v3 `983206b848501bef…`）；响度 -17.9 LUFS / -4.1 dBTP。
- 备份：`data/xl/ch9/seg13/_backup_v3/`；细则见 `data/xl/ch9/seg13/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
