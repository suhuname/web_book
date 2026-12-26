# ch8_seg10 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:20:26.235Z
- 工作单：`data/workorders/ch8_seg10.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg10_15s.mp4`（1,372,755 B，sha256 98d7ea4c9c3ec64c…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 28.058 → 28.0265 |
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

- 文本：u1：后来因为经营理念的分歧，程昱选择退出，带走了核心客户资源，另立门户。 → 我看着：后来理念不合，程昱退出，另立门户。；u2：从那以后，两人从并肩作战的伙伴变成了针锋相对的对手。 → 我看明白了：他们从并肩作战的伙伴，变成了对手。；u3：文章不长，但信息量很大。 → 文章不长，但每一条都让我心惊。。
- 成片：`assets/renders/ch8/ch8_seg10_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,474,682 B；sha256 `8d7fb914b6b6…`）；从 `data/xl/ch8/seg10/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 3 条（u1,u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.9 LUFS / -1.4 dBTP。
- ASR：`我看着后来理念不合承玉退出另立门户我看明白了他们从并肩作战的伙伴变成了对手文章不长但每一条都让我心惊`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch8/seg10/voice.md`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,477,119 B；sha256 `2fd4fe916eb9…`；备份 `data/xl/ch8/seg10/_backup_v2/`。
- 响度：-17.8 LUFS / -3.3 dBTP；ASR：`我看着后来理念不合承育退出另立门户我看明白了他们从并肩作战的伙伴变成了对手文章不长但每一条都让我心惊`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
