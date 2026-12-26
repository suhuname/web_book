# ch8_seg13 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:21:13.425Z
- 工作单：`data/workorders/ch8_seg13.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg13_15s.mp4`（1,711,592 B，sha256 404c5b895403b775…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 27.9635 → 27.932 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 3 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | 见 finalize | 见 temp/xl-batch/attach-result.json |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第八章剩下片段也改下」）

- 文本：u1：睡着的时候，他那股冷峻的气场消散了。 → 我看着他睡着的样子，那股冷峻的气场全散了。；u2：林晚忽然觉得他看起来有些疲惫——不是加班的那种疲惫，而是扛了太久的那种疲惫。 → 我忽然觉得他很累，不是加班的累，是扛太久的累。；u3：她伸手接住，犹豫了一下，轻轻披在了他身上。 → 我伸手接住，犹豫了一下，轻轻披在他身上。。
- 成片：`assets/renders/ch8/ch8_seg13_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,772,777 B；sha256 `39af6fa98e78…`）；从 `data/xl/ch8/seg13/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 3 条（u1,u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -3.1 dBTP。
- ASR：`我看着他睡着的样子那股冷军的气场全散了我忽然觉得他很累不是加班的累是扛太久的累我伸手接住犹豫了一下轻轻批在他身上`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch8/seg13/voice.md`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,773,735 B；sha256 `df0dde3ac8e2…`；备份 `data/xl/ch8/seg13/_backup_v2/`。
- 响度：-17.9 LUFS / -3.7 dBTP；ASR：`我看着他睡着的样子那股冷军的气场全散了我忽然觉得他很累不是加班的累是扛太久的累我伸手接住犹豫了一下轻轻批在他身上`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
