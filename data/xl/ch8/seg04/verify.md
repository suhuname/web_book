# ch8_seg04 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:07:06.740Z
- 工作单：`data/workorders/ch8_seg04.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg04_15s.mp4`（1,327,300 B，sha256 df3ebb046307f92e…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 28.247 → 28.2155 |
| attempts | PASS | 6 条；frames 3 / clips 3 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | 见 finalize | 见 temp/xl-batch/attach-result.json |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- 未改技能 / 模型 / 价格策略。

## v2 返工（2026-12-25 晚，用户点名「把第8章的第四个片段，旁白转成人物独白」）

- 文本：3 条第三人称旁白 → 林晚第一人称内心独白（画外音，kind=inner）；u2 的心里话 + 旁白合并为一句「他在躲我。这个念头让我一整个上午都有点烦躁。」。
- 成片：`assets/renders/ch8/ch8_seg04_15s.mp4` 覆盖为 v2（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,480,979 B；sha256 `1573bD5E…d8420C`）；从 `data/xl/ch8/seg04/concat.mp4`（无字幕基片）+ 新 ASS 重烧，画面沿用 v1，未重跑 HappyWan。
- 语音：本地 Qwen3-TTS-12Hz-0.6B-Base（:7862）克隆林晚参考音 `assets/renders/ch8/by_segment/12月25日 (1).mp3`（ref_text「没有，就是……不太擅长这种集体活动。」）后期补录 3 条，干声 `assets/renders/ch8/seg04/voice/u{1,2,3}_linwan_inner.wav`；费用 $0。
- ASR（faster-whisper small，zh）：3 句内容全部命中（同音字：桌脚→桌角、茶水见→茶水间）。
- 响度：−17.2 LUFS / 真峰值 −2.1 dBTP（目标 −18~−14 LUFS、TP ≤ −1）。
- 字幕：新 ASS 3 条（u1 0.40–4.05、u2 5.30–9.75、u3 10.40–12.98），抽帧 `_preview_u{1,2,3}.png` 确认新字幕可见、不压脸。
- 自动校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。
- v1 备份：`data/xl/ch8/seg04/_backup_v1/`（成片 sha256 `df3ebb04…47582`）。细则见 `data/xl/ch8/seg04/voice.md`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,482,049 B；sha256 `ef4af0ad8fce…`；备份 `data/xl/ch8/seg04/_backup_v2/`。
- 响度：-17.8 LUFS / -2.7 dBTP；ASR：`每天早上都会出现在我桌脚的那杯拿铁今天没有出现他在躲我这个念头让我一整个上午都有点烦躁午饭时间我去茶水见接水`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
