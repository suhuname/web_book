# ch11_seg13 《你晚上吃东西了吗》全链验证（xl-verify-evolve）

- 验证时间：2026-12-25T17:02:30.707Z
- 工作单：`data/workorders/ch11_seg13.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch11/ch11_seg13_15s.mp4`；原带音轨保留，不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0325 = attempts 合计 $0.0325；frame $0.004 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 14 条 | 4 frame success + 3 clip success；失败尝试已记录 |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；抽帧接触表 `data/xl/ch11/seg13/review/seg_sheet30.jpg` |
| 声音 / 字幕 | PASS | 字幕 4 条烧入；inner/现场对白逐字入 prompt/subtitle（被减负的 unit 除外，见偏差）；negative 含背景音乐、配乐、BGM；原带 AAC 保留（无 BGM）；短信为消息字幕 |
| audio-qc | 见 checks | final 15s            -21.8        -5.2（warn 不 fail） |
| 章节画布 | PASS | proj-e2eaf005 / canvas-1，节点 s13-final（成片已挂） |

## 偏差 / 备注

- frame u2 attempt 1: fetch failed；frame u3 attempt 1: The operation was aborted due to timeout；clip u3 attempt 1: content_policy_violation；clip u3 attempt 2: content_policy_violation；clip u3 attempt 3: content_policy_violation；clip u3 attempt 1: content_policy_violation；clip u3 attempt 2: content_policy_violation
- 批量验收：按 2fps 10 格接触表 + ffprobe 规格 + 静态 prompt 闸；未逐句 STT 听校。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

- **最终减负（2026-12-26 凌晨）**：u3 多次 content_policy_violation（均未扣费）→ 重设镜头为电梯双人中景（新首帧）→ 最终 **v5 纯画面版** 通过：无「……嗯。」台词、无内心独白（dialogues=[], subtitleTimings=[]），只留电梯环境声；其它 unit 不变。原 prompt/首帧/attempts 留档。
