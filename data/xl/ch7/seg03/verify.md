# ch7_seg03 全链验证（xl-verify-evolve）

- 验证时间：2026-12-25 02:20 +08:00
- 工作单：`data/workorders/ch7_seg03.json`
- 结论：**PASS**（3/3；1 次首帧重做，0 次视频重试）
- 自动检查：`node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/ch7_seg03.json` → 通过（schema + route/next）；`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/ch7_seg03.json` → 通过

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3 × 5s = 15s，时间码连续 | PASS | units u1 0-5 / u2 5-10 / u3 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch7/ch7_seg03_15s.mp4`（1,906,240 B，sha256 15350B99…） |
| 价格档（最低） | PASS | `opendesign:happywan-lite` / 480p / 5s / 16:9；未升级 |
| 成本 / 预算 | PASS | `costUsd` $0.0325 = 4 首帧 ×$0.001（含 u3 首帧重做 1 次）+ 3 视频 ×$0.0095；≤ hardCapUsd $0.06；budgetUsd $0.0315 为首次基础计划，超出 $0.001 是同档首帧重做；余额差 $0.0325 一致 |
| attempts | PASS | 7 条 = 4 frame + 3 clip；全部 success；每次有 jobId / 时间 / 费用；3 条 clip attemptCount=1（retries 0） |
| checks | PASS | xl-video-gate pass；xl-clip-review pass；xl-stitch pass；xl-production-log pass；xl-verify-evolve pass |
| 首帧 | PASS | 3 张 1344×756 16:9 accepted；u3 v2 已修道具，v1 留档 `u3_f.v1.png` |
| 片段 | PASS | u1 PASS；u2 PASS；u3 PASS（warn 后缩幅度偏小） |
| 字幕 | PASS | ASS 2 条：u1 0.30–4.75s；u2 5.45–9.05s；u3 无字；边界抽帧 4.60 有字 / 4.82 无字、8.98 有字 / 9.12 无字 |
| 画布 | PASS | 生产 `proj-0452ad7e`（8 节点 / 9 边）；主画布 `proj-722ea1b9` 已挂 07-02 成片（node-8069d383）和 07-03 成片（node-333295db） |

## 肉眼复核

- `assets/renders/ch7/ch7_seg03_15s_preview_u1.png`（2.0s）：苏漫举叉悬空、瞪眼说话；字幕「你说什么？你们老板天天给你买咖啡？」单行完整、不压脸。
- `assets/renders/ch7/ch7_seg03_15s_preview.png`（7.0s）：林晚低头搅杯、嘴唇轻启；字幕「不是天天，就是顺路——」单行完整。
- `assets/renders/ch7/ch7_seg03_15s_preview_u3.png`（12.6s）：无字幕残留；苏漫前倾紧盯，林晚把杯抬到脸前挡住半张脸。
- 逐条抽帧：`data/xl/ch7/seg03/review/`（u1/u2/u3 的 `sheet10`、t0/t2/t5 stills、u1/u2 口型时间 sheet 25 格、`final_15s_sheet15.jpg`）。
- 主画布回读：节点 h3-15s（07-01 试片）、node-8069d383（07-02 成片）、node-333295db（07-03 成片，x=946.4 y=672）；seg03 导入 sha256 与成片一致（15350b99…）。

## 已知 warn（不影响通过）

- u3「往后缩」幅度小：由抬杯挡口鼻 + 肩膀回缩 + 躲闪眼神承担情绪，节拍成立。
- 3 条 clip 自带 AAC 音轨（mean −24.9 / −26.4 / −29.0 dB）；按 `subtitle-only` 默认不要求原声 / 未逐句听校，字幕承担台词。

## 偏差 → 进化

- **D1**：u3 首帧 v1 中苏漫面前多出一只咖啡杯、果汁杯消失，景别偏中景 → 弃用该首帧（留档 `u3_f.v1.png`），`xl-firstframe` 允许重做：改 prompt 写死「桌上只有林晚手里一只白瓷咖啡杯；苏漫面前只有蛋糕盘，没有第二个咖啡杯，也没有果汁杯」+「近景（胸部以上）」，重跑 v2 通过（$0.001）。
- 处置：已记 `CASE-20261225-ch7-seg03.md` 与 production-log memory 2026-12-25-002；这是首帧质量问题，沿用既有 firstframe 重做流程，无需给技能新增规则（未改任何 xl 技能 / 模型 / 价格）。
- 经验：双人同框道具要写死数量；参考图编号按 ref_image 连线顺序（这次参考图1=林晚、参考图2=苏漫）。

## 结论

ch7 片段 03《天天给你买咖啡？》15 秒 **PASS**。成片已挂主画布 `proj-722ea1b9`，与 07-01 试片、07-02 成片同屏可见。下一段 04 未生成（批量仍需用户确认）。
