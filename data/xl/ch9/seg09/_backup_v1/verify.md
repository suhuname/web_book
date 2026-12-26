# ch9_seg09 全链验证（xl-verify-evolve）

> 2026-12-25 音频修复：以下为初次验收记录（当时 subtitle-only 被误做成 -an 静音）。已按 xl-stitch v7 重拼，保留 HappyWan 原带 AAC 人声／环境声；最新状态见 data/workorders/ch9_seg09.json 的 checks 与 data/xl/ch9/AUDIO_FIX.md。

- 验证时间：2026-12-24T22:56:34.630Z
- 工作单：`data/workorders/ch9_seg09.json`
- 结论：**PASS**（3/3 PASS；自动检查 validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264 无音轨（subtitle-only -an 静音） | PASS | `assets/renders/ch9/ch9_seg09_15s.mp4`（1,091,589 B，sha256 04a2dfd27e0e9b44…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0335 = attempts 合计 $0.0335；**超出首次 budgetUsd $0.0315，≤ hardCapUsd $0.06（返工重设 u2：手部特写 3 次 content_policy → 面部近景；多 1 张废首帧 + 1 张新首帧，+$0.002）**；批次滚动余额 27.301 → 27.2675 |
| attempts | PASS | 11 条；frames 5 / clips 6 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（见工作单 frames[]） |
| 片段 | PASS | 3/3 pass（warn 见 review.md） |
| 字幕 | PASS | 4 条 ASS（subtitleTimings，后期字幕） |
| 主画布 | PASS | `proj-722ea1b9 / node-805f986d`（09-09 一盆冰水 · 15s 成片，y=15176） |

## 备注

- 完整自动检查输出见 temp/xl-batch 的 verify 运行记录（validate/verify 退出码 0）。
- 画面文字 / 手机屏幕均用虚化 + 后期字幕，不生成可读文字。
- 声线短语为 prompt 软约束（subtitle-only，不启用 generateAudio）。
- subtitle-only 成片按 2026-12-25 决定静音：-an 丢掉 HappyWan 自带 AAC，无 BGM、无音轨。
- 返工：u2 手部特写 3 次 content_policy_violation（未扣费）→ 重设面部近景，新首帧+新视频 1 次成功；旧首帧/结果留档 v1；详见 `data/xl/ch9/BATCH_REPORT.md`。
- 未改技能 / 模型 / 价格策略。
