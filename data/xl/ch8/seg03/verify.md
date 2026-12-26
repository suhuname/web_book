# ch8_seg03 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T20:07:06.101Z
- 工作单：`data/workorders/ch8_seg03.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch8/ch8_seg03_15s.mp4`（1,456,790 B，sha256 2006a9ac27aa8119…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；批次滚动余额 28.2785 → 28.247 |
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

- 范围：只改 ch8_seg03 的 3 条旁白文字 / 字幕 / 后期音轨；画面、首帧、raw clips 沿用 v1（未重跑 HappyWan、费用 $0）。
- 背景：IndexTTS-2 情感试听加载/生成太慢（模型加载 372.8s，第一条候选仍未出），用户决定放弃、改用更快的 Qwen3-TTS 0.6B；IndexTTS-2 进程已中止，Qwen WebUI :7862 已恢复。
- 工作单：`data/workorders/ch8_seg03.json`（`units[].dialogues[] kind=inner`、`prompt`、`negativePrompt`、`rework`、`voicePatch`、`checks[]` 已更新）。
- 新成片：`assets/renders/ch8/ch8_seg03_15s.mp4`，15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo，1541394 B，SHA256 `5834EFB16E29510C22951CFEA5073B8FC831CD233D80795AC0B4BAED2874D3F6`。
- 字幕：`assets/renders/ch8/ch8_seg03_15s.ass`，3 条林晚·内心独白，时段 0.40–4.70 / 5.05–9.95 / 10.40–12.55s，抽帧确认（`ch8_seg03_15s_preview_u1/u2/u3.png`）。
- 验声：faster-whisper small（CPU）回读 3 句内容全部命中（同音字：那一言→那一眼）。
- 响度：−17.9 LUFS / −1.3 dBTP。
- 自动校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。
- 详情：`data/xl/ch8/seg03/voice.md`；v1 备份在 `data/xl/ch8/seg03/_backup_v1/`。


## v3 去背景音乐（2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 无对白 unit（u1,u2,u3）HPSS P-only + 纯底噪床；有对白 unit（无）demucs vocals + 底噪床；字幕/人声/画面不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1,542,977 B；sha256 `a8034f556790…`；备份 `data/xl/ch8/seg03/_backup_v2/`。
- 响度：-17.8 LUFS / -1.5 dBTP；ASR：`很短的一瞬不到一秒可我觉得那一秒被拉得很长刚才那一言让我有些不知所措不是冷淡而是太正常了我咬了咬嘴唇打开设计软件`。
- 自动校验：validate-workorder / verify-workorder 通过（0 警告）。细则见 `voice.md` v3 节。
