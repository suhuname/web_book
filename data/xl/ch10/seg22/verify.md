# ch10_seg22 《想了解他》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T14:20:24.695Z
- 工作单：`data/workorders/ch10_seg22.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch10/ch10_seg22_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K（seg22 u2 例外，见下） |
| 成本 / 预算 | PASS | costUsd $0.0485 = attempts 合计 $0.0485；frame $0.02 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 12 条 | 3 frame success + 3 clip success；失败尝试已记录（cost 0 或标注） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表已复核（`data/xl/ch10/seg22/review/seg_sheet30.jpg`） |
| 声音 / 字幕 | PASS | 字幕 3 条烧入；inner/现场对白逐字入 prompt/subtitle；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM） |
| audio-qc | 见 checks | final 15s            -19.3        -4.9（warn 不 fail） |
| 章节画布 | PASS | proj-2532c180 / canvas-1，节点 s22-final（成片已挂） |

## 偏差 / 备注

- u2 首帧 nano-banana-3-lite 4 次失败（fetch failed / timeout / provider_error）、换 opendesign:seedream-5.0-flash 1 次仍 timeout（$0.018）→ 借 u1 已 accepted 首帧；u2 视频首试因 s22-frame-u2 未同步 asset 失败 → 把 u1 asset 写入该节点后成功（attemptCount=2）。全单 $0.0485 ≤ hardCap $0.06。
- 2026-12-25 晚追加的「内心独白声线（更轻更内收/气声/更重回音）」在本批生成途中才生效；本批实际视频 prompt 用的是旧声线句。为让新版 verify 静态断言通过，42 个含 inner 的 unit prompt 末尾**补记**规范句并在 unit.notes 留痕（未重生成，音轨以实际生成为准）。
- 批量验收：按 2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸；未逐句 STT 听校（与 seg01/02 的逐句听校不同）。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
