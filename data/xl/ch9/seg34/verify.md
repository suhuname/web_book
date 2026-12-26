# ch9_seg34 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg34.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:50.062Z
- 工作单：`data/workorders/ch9_seg34.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg34_15s.mp4`（1,132,816 B，sha256 735d5185b3c7ef07…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 26.501 → 26.4695 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 3 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-2d6e354c`（09-34 三年前的今天 · 15s 成片，y=22576） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：屏幕是暗的。可就在她指尖碰到的那一下，它忽然自己亮了。 → 屏幕是暗的。可就在我指尖碰到的那一下，它忽然亮了。；u2：一条旧照片的提醒跳了出来："三年前的今天"。 → 我屏幕上跳出一条提醒：“三年前的今天”。；u3：缩略图很小，也很模糊。她还是看出来了—— → 缩略图很小，也很模糊。但我还是看出来了——。
- 成片：`assets/renders/ch9/ch9_seg34_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,475,581 B；sha256 `e6d50b69a66a…`）；从 `data/xl/ch9/seg34/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 3 条（u1,u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -1.5 dBTP。
- ASR：`屏幕是暗的可就在我指尖碰到的那一下它忽然亮了我屏幕上跳出一条提醒三年前的今天缩掠图很小也很模糊但我还是看出来了`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg34/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,476,780 B；sha256 `9797c24cecb7…`；备份 `data/xl/ch9/seg34/_backup_v2/`。
- 响度：-17.8 LUFS / -1.8 dBTP；ASR：`屏幕是暗的可就在我指尖碰到的那一下它忽然亮了我屏幕上跳出一条提醒三年前的今天缩掠图很小也很模糊但我还是看出来了`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 0 条独白（无）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,481,738 B；sha256 `2b2b5931cb83241f…`（v3 `9797c24cecb7e00d…`）；响度 -17.8 LUFS / -1.8 dBTP。
- 备份：`data/xl/ch9/seg34/_backup_v3/`；细则见 `data/xl/ch9/seg34/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
