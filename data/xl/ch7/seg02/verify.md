# ch7_seg02 全链验证（xl-verify-evolve · 首次）

- 验证时间：2026-12-25 01:26 +08:00
- 工作单：`data/workorders/ch7_seg02.json`
- 结论：**PASS**（1 次重试后；保留 warn）
- 自动检查：`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/ch7_seg02.json` → 通过

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3 × 5s = 15s，时间码连续 | PASS | units u1 0-5 / u2 5-10 / u3 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch7/ch7_seg02_15s.mp4`（1,589,426 bytes，sha256 8EF02B99…） |
| 价格档（最低） | PASS | `opendesign:happywan-lite` / 480p / 5s / 16:9；未升级 |
| 成本 / 预算 | PASS | `costUsd` $0.042 = 4 首帧 ×$0.001 + 4 视频 ×$0.0095；≤ hardCapUsd $0.06；budgetUsd $0.0315 为首次基础计划；余额差 $0.042 一致 |
| attempts | PASS | 8 条 = 4 frame + 4 clip；u2 clip attempt 2（重试 1/2）；每次都有 jobId / 时间 / 费用 |
| checks | PASS | xl-video-gate pass ×2（首次 + u2 重闸）；xl-clip-review 第 1 轮 fail → 第 2 轮 pass；xl-stitch pass；xl-production-log pass |
| 首帧 | PASS | 3 张 1344×756 16:9；u2 v2 严格正背面（v1 留档 `u2_f.v1.png`） |
| 片段 | PASS | u1 v1 PASS；u2 v2 PASS；u3 v1 PASS（warn 耳尖泛红偏弱）；u2 v1 留档 `u2.v1.mp4` |
| 字幕 | PASS | 2 条 ASS：u1 2.80–4.80s；u2 5.40–9.80s；u3 无字；两位厘秒 |

## 肉眼复核

- `assets/renders/ch7/ch7_seg02_15s_preview_u1.png`（3.4s）：她抬眼开口，字幕「你怎么知道我的口味？」出现，对齐口型；不压脸。
- `assets/renders/ch7/ch7_seg02_15s_preview.png`（7.4s）：顾深背对、镜头过肩，字幕「面试那天你拿着的咖啡杯上写着订单标签。」单行完整。
- `assets/renders/ch7/ch7_seg02_15s_preview_u3.png`（12.6s）：无字幕残留；她望向右侧后垂眼，背景顾深走进办公室。
- 逐条抽帧：`data/xl/ch7/seg02/review/`（u1/u2_v2/u3 的 10 格表与单帧）。

## 已知 warn（不影响通过）

- u3「耳尖泛红」不明显：由眼神怔住 → 垂眼/低头、手指收紧交代情绪。
- 3 条 clip 自带 AAC 环境音（mean −32.5 ~ −35.2 dB）；按方案默认不要求对白原声，未逐句听校；字幕承担台词。

## 偏差 → 进化

- D1 u2 v1 转头 → REJECT 重做（`PROP-20261225-02`，xl-unit-plan v2）
- D2 闸门预算口径 → 改正（`PROP-20261225-01`，xl-video-gate v2）
- D3 u1 字幕入点 → 按实际开口帧 2.80–4.80s（`PROP-20261225-02`，xl-stitch v2）
- Case：`.dsh/skills/xl-verify-evolve/cases/CASE-20261225-ch7-seg02.md`

## 结论

首次 15 秒全链试点 **PASS**。可进入批量评估；批量（ch6 13–19 共 7 段、ch7 其余 16 段 03–18）**必须重新报预算并经用户确认**后才跑。
