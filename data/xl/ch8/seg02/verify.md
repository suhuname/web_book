# ch8_seg02 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:07:05.453Z
- 工作单：`data/workorders/ch8_seg02.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg02_15s.mp4`（1,791,045 B，sha256 11402af4c4f5641f…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 28.31 → 28.2785 |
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

## v2 返工（2026-12-25 晚，旁白改林晚内心独白 + 字幕同步 + Qwen3-TTS 克隆音色后期补录）

- 范围：只改 ch8_seg02 的 3 条旁白文字 / 字幕 / 后期音轨；画面、首帧、raw clips 沿用 v1（未重跑 HappyWan、费用 $0）。
- 工作单：`data/workorders/ch8_seg02.json`（`units[].dialogues[] kind=inner`、`subtitle`、`subtitleTimings`、`prompt`、`negativePrompt`、`rework`、`voicePatch`、`checks[]` 已更新）。
- 新成片：`assets/renders/ch8/ch8_seg02_15s.mp4`，15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo，1900130 B，SHA256 `C55FCC4712417D74967CEAA08C885932305F2BAF71BE68C233FBCE35EC2C45B1`。
- 字幕：`assets/renders/ch8/ch8_seg02_15s.ass`，3 条林晚·内心独白，时段 0.50–3.55 / 5.40–9.55 / 10.30–13.75s，抽帧确认（`ch8_seg02_15s_preview_u1/u2/u3.png`）。
- 验声：faster-whisper small（CPU）回读 3 句内容全部命中（同音字：低名声→低鸣声、公位→工位、固身→顾深、的→得）。
- 响度：−17.2 LUFS / −1.2 dBTP。
- 自动校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。
- 详情：`data/xl/ch8/seg02/voice.md`；v1 备份在 `data/xl/ch8/seg02/_backup_v1/`。


## v3 去背景音乐（2026-12-25T14:22:52.000Z，用户「把第八章的第2个片段里面的背景音乐给去了，只留音效和人物的声音」）

- 改动：只动音轨。u1/u2 v1 原轨（无音乐）0 dB 保留；u3 原轨 HPSS 去谐波（音乐）保留瞬态音效+噪声、×1.202 对齐电平；3 条 TTS 独白干声与字幕/时段不变。
- 成片：`assets/renders/ch8/ch8_seg02_15s.mp4`（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,901,599 B；sha256 `20ecec187468…`）；v2 备份 `_backup_v2/`。
- 响度：−17.8 LUFS / −1.9 dBTP；ASR：3 句命中（同音字 低名声→低鸣声、公位→工位、固身→顾深）。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。


## v4 去背景音乐再优化（2026-12-25T14:27:19.000Z，用户「还是有点再优化下」）

- v3 残留原因：u3 保留了 HPSS residual（谐波比 0.613），音乐混响尾音仍在。
- v4：u3 只留 percussive 瞬态（×3.0）+ 从 u1 提取的纯底噪床（rms 0.004，无谐波）；谐波残差 0.045；u1/u2 原轨 0 dB 不动；TTS/字幕/时段不变。
- 成片：`assets/renders/ch8/ch8_seg02_15s.mp4`（15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,901,361 B；sha256 `6f4e610bae87…`）；v3 备份 `_backup_v3/`。
- 响度：-17.9 LUFS / -1.9 dBTP；ASR 3 句命中。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v4 节。
