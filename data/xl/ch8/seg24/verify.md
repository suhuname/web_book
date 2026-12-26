# ch8_seg24 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:43:46.955Z
- 工作单：`data/workorders/ch8_seg24.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg24_15s.mp4`（1,206,838 B，sha256 0ff7b218ad6f0197…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 27.5855 → 27.554 |
| attempts | PASS | 7 条；frames 3 / clip success 3 + failed 1（u1 第 1 次 content_policy_violation 未扣费；第 2 次成功） |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 5 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | 见 finalize | 见 temp/xl-batch/attach-result.json |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- 未改技能 / 模型 / 价格策略。


## v2 返工（2026-12-25 晚，用户「把第八章剩下片段也改下」）

- 文本：u2：林晚盯着这行字看了很久。／他是在提醒她，也在保护她。 → 我盯着这行字看了很久。他是在提醒我，也在保护我。；u3：屏幕上方忽然又弹出一条消息提示。／是一个陌生号码。 → 我正要回，屏幕上方弹出一条消息提示，是个陌生号码。。
- 成片：`assets/renders/ch8/ch8_seg24_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,341,071 B；sha256 `cf7c7eaec109…`）；从 `data/xl/ch8/seg24/concat.mp4` 重烧，画面沿用 v1。
- 语音：Qwen3-TTS 0.6B 克隆林晚参考音后期补录 2 条（u2,u3），$0；**原音轨 0 dB 保留，原人物台词语音未降/未替换**。
- 响度：-17.8 LUFS / -1.5 dBTP。
- ASR：`我盯着这行字看了很久她是在提醒我也在保护我我正要回屏幕上方谈出一条消息提示是个陌生号码`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `data/xl/ch8/seg24/voice.md`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,342,694 B；sha256 `873f3d2b6b01…`；备份 `data/xl/ch8/seg24/_backup_v2/`。
- 响度：-17.8 LUFS / -3.6 dBTP；ASR：`我盯着这行字看了很久他是在提醒我也在保护我我正要回屏幕上方谈出一条消息提示是个陌生号码我看见你了我看见你了`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
