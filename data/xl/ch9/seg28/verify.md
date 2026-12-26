# ch9_seg28 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg28.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:46.373Z
- 工作单：`data/workorders/ch9_seg28.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg28_15s.mp4`（1,089,387 B，sha256 2e16b1ea4fabfd28…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 26.69 → 26.6585 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-beaf3eaa`（09-28 那天晚上 · 15s 成片，y=20800） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：那天晚上，林晚加班到很晚。／办公室里只剩下她一个人。 → 那天晚上我加班到很晚，办公室里只剩下我一个人。；u2：她坐在工位上，把沈瑶说的那番话在脑子里过了一遍又一遍。 → 我坐在工位上，把沈瑶的话在脑子里过了一遍又一遍。；u3：打开搜索页面，输入了"Liquid City IDEA"。 → 我打开搜索页面，输入 Liquid City。。
- 成片：`assets/renders/ch9/ch9_seg28_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,483,785 B；sha256 `804e9b603d3a…`）；从 `data/xl/ch9/seg28/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 3 条（u1,u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -1.6 dBTP。
- ASR：`那天晚上我加班到很晚办公室里只剩下我一个人我坐在公位上把沈瑶的画在脑子里过了一遍又一遍我打开搜索页面输入Liquid City`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg28/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,486,704 B；sha256 `88e3aaa73ca1…`；备份 `data/xl/ch9/seg28/_backup_v2/`。
- 响度：-17.8 LUFS / -4.4 dBTP；ASR：`那天晚上我加班到很晚办公室里只剩下我一个人我坐在公位上把沈瑶的话在脑子里过了一遍又一遍我打开搜索页面输入Liquid City`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 0 条独白（无）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,489,267 B；sha256 `2a4d04035c0f6d0b…`（v3 `88e3aaa73ca129e8…`）；响度 -17.8 LUFS / -4.4 dBTP。
- 备份：`data/xl/ch9/seg28/_backup_v3/`；细则见 `data/xl/ch9/seg28/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
