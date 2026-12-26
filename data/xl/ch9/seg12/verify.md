# ch9_seg12 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg12.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:36.469Z
- 工作单：`data/workorders/ch9_seg12.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg12_15s.mp4`（1,093,221 B，sha256 e2908740fe14d700…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 27.2045 → 27.173 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-fdf43d41`（09-12 你先汇报 · 15s 成片，y=16064） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第九章里面的旁白也换成角色的内心独白」）

- 文本：u1：顾深打开投影仪，语气和平时一样沉稳， → 我看顾深打开投影仪，语气还是一样沉稳，；u2：林晚站起来，手心在冒汗。 → 我站起来，手心在冒汗。；u3：她能感觉到四周投来的目光，有些是好奇，有些是审视， → 我能感觉到四周投来的目光，有好奇，也有审视，。
- 成片：`assets/renders/ch9/ch9_seg12_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,458,750 B；sha256 `a66961783f73…`）；从 `data/xl/ch9/seg12/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -3.5 dBTP。
- ASR：`林婉你先汇报一下色彩方案的进展我站起来 手心在冒汗我能感觉到四周头来的目光有好奇 也有省事`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch9/seg12/voice.md`。


## v3 去背景音乐（2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 无对白 unit（u2,u3）HPSS P-only + 纯底噪床；有对白 unit（u1）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,459,105 B；sha256 `2e424a7ae6a7…`；备份 `data/xl/ch9/seg12/_backup_v2/`。
- 响度：-17.8 LUFS / -4.7 dBTP；ASR：`你先汇报一下色彩方案的进展我站起来 手心在冒汗我能感觉到四周头来的目光有好奇 也有审视`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 返工（2026-12-26 03:08 CST）

- 字幕：内心独白 3 条改为全角括号（…）显示；对白/消息不加括号；原文在 `dialogues[].text` 与 prompt 引号里不带括号。
- 语音：重录 1 条独白（u2: sim_ref 0.244→0.699）；其余独白干声、原人物对白、净底床不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,462,372 B；sha256 `c0d5684bbd6706aa…`（v3 `2e424a7ae6a77f32…`）；响度 -17.8 LUFS / -4.1 dBTP。
- 备份：`data/xl/ch9/seg12/_backup_v3/`；细则见 `data/xl/ch9/seg12/voice.md` 的 v4 节。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。
