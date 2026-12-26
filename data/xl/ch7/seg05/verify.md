# ch7_seg05 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T18:52:25.862Z
- 工作单：`data/workorders/ch7_seg05.json`
- 结论：**PASS**（3/3；u2 带 warn；视频重试 0；首帧 3 张一次过）
- 自动检查：validate-workorder.mjs → 通过；verify-workorder.mjs → 通过

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch7/ch7_seg05_15s.mp4`（1,942,589 B，sha256 4db4a7a7016cfea6…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = 3 张成功首帧 ×$0.001 + 3 条视频 ×$0.0095；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；余额 28.7845 → 28.753，差 $0.0315 一致 |
| attempts | PASS | 6 条 = 3 frame success + 3 clip success；failed 0；video retries 0 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（u1 job 48e11948…；u2 9acd4c4a…；u3 d736b822…） |
| 片段 | PASS | u1 PASS；u2 PASS（warn：后靠幅度不大）；u3 PASS |
| 字幕 | PASS | 2 条 ASS：5.15–8.70「你别瞎说。他是老板，我是下属，这怎么可能——」/ 9.20–9.95「怎么不可能？」；入点按 u2 实测口型（林晚 0–3.7s → 苏漫 4.2–4.95s） |
| 声线软约束 | PASS | u2 prompt 引号台词前逐字写 voice-cast 林晚 / 苏漫固定声线短语；audioPolicy 仍 subtitle-only（不要求原声、未验声） |
| 主画布 | PASS | 已挂 `proj-722ea1b9` → node-6b44e0a8「07-05 他是老板 · 15s 成片」x=946.4 y=1264（同列，每段 +296） |

## 肉眼复核

- `assets/renders/ch7/ch7_seg05_15s_preview.png`（6.9s）与 `..._preview_u2a.png`（6.6s）：「你别瞎说。他是老板，我是下属，这怎么可能——」整行完整清晰、不压脸。
- `..._preview_u2b.png`（9.55s）：「怎么不可能？」完整；对应苏漫开口。
- `..._preview_u1.png`（2.0s）：纸巾捂嘴、皱眉闭眼咳嗽；无字幕（u1 无台词）。
- `..._preview_u3.png`（12.2s）：林晚眼神飘向窗外雨痕；无字幕（u3 无台词）。
- 逐条抽帧证据：`data/xl/ch7/seg05/review/`（u1/u2/u3 sheet10、mouth25、t0/t1/t2/t3/t5；另 u2_lin_mouth25 / u2_su_mouth25 / u2_tail_sheet 校口型与发言窗口）。

## warn / 偏差

- u2「往后一靠」幅度不大（靠椅背不显著），但「抱起双臂 → 挑眉 → 反问口型」到位；其余节拍成立。PASS with warn。
- u3 首帧实际窗位在苏漫身后（画面左后），gate 前把 unit prompt 中视线方向从「画面右侧窗玻璃」改为「苏漫身后窗玻璃」；景别 / 动作 / 台词不变。
- 3 条带 AAC 音轨（subtitle-only 不要求原声，未逐句听校）。05 起声线短语为 prompt 软约束，仍未做后期 TTS / 验声。
- 挂主画布：MCP `opentv_import_asset` 失败且未留状态；改走 HTTP 上传（kind=video/category=final/role=final）+ GET canvas + PUT 追加 node 成功（asset-b88bd020）。
- 本轮用 `route` + route-step 全程推进（10 步自动弹队首，最终 route=[] / next=[]）；无回退重做。
- 未改任何技能 / 模型 / 价格策略。

## 结论

ch7 片段 05《他是老板》15 秒 **PASS**，已挂主画布。下一步待用户指示（批量需重新报预算并等确认；剩余 ch6 13–19 + ch7 06–18 共 20 段 ≈ $0.63 不含重试）。
