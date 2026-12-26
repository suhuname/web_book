# ch8_seg19 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:33:40.449Z
- 工作单：`data/workorders/ch8_seg19.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg19_15s.mp4`（2,205,986 B，sha256 0ec0b4ee57876cf6…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 27.7745 → 27.743 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 6 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | 见 finalize | 见 temp/xl-batch/attach-result.json |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第八章剩下片段也改下」）

- 文本：u1：林晚接过筷子，低头吃了一口面。 → 我接过筷子，低头吃了一口面。；u3：他的语气很平淡，像是在说一件再理所当然不过的事。 → 他说得让我心颤。。
- 成片：`assets/renders/ch8/ch8_seg19_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；2,300,957 B；sha256 `6aa0df7a93a0…`）；从 `data/xl/ch8/seg19/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u1,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -2.9 dBTP。
- ASR：`我接过筷子低头吃了一口面子我不够吃的话会叫的我知道那你就是想给你他说的让我心差`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch8/seg19/voice.md`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1）HPSS P-only + 纯底噪床；有对白 unit（u2,u3）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；2,300,141 B；sha256 `9f512f85f489…`；备份 `data/xl/ch8/seg19/_backup_v2/`。
- 响度：-17.8 LUFS / -4.1 dBTP；ASR：`我接过筷子低头吃了一口面我不够吃的话会叫的我知道那你就是想给你他说得让我心差`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
