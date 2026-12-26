# ch13_seg37 《还有一张》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T14:18:41.537Z
- 结论：**BLOCKED**（validate=0，verify=1）
- 阻塞：xl-verify-evolve 未通过：validate-workorder=0 verify-workorder=1；  ✘ 已花 $0.348 超 hardCapUsd $0.06。源头：seg37 u2 实际用 opendesign:happywan-prime 生成，take/order/job totalCostUsd=$0.325，而工作单 params/model/attempt model 记 Lite、hardCapUsd=$0.06；不得静默改成本/上限，待用户决定（是否认可该笔超支或重做）。其余 2 units 已 review pass，成片已出。

## 已通过的部分

- 3/3 clip review pass、3/3 首帧 accepted、15.000s 成片已烧字幕 + AAC。
- 字幕 4 条；STT 校时完成。
- audio-qc：audio-qc：u1 clip                -25        -6.4；u2 clip              -22.7        -4.9；u3 clip              -18.4        -4.8；final 15s            -19.3        -4.8；⚠ 成片 integrated -19.3 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u2 → u3 响度差 4.3 LU > 3；结论：通过（警告 2 项）
- 成本记录：costUsd $0.348 = frame $0.004 + video $0.344；budgetUsd $0.0315 / hardCapUsd $0.06。

## 官方验证输出（失败项）

```
== verify-workorder: ch13_seg37 (还有一张) ==
  ✔ schema + route/next 不变量通过
  ✔ 视频模型 = opendesign:happywan-lite（最低价档）
  ✔ 分辨率 = 480p
  ✔ 单元时长 = 5 秒
  ✔ 画幅 = 16:9（期望 854×480）
  ✔ audioPolicy = subtitle-only
  ✔ units = 3 条
  ✔ u1 首帧 1344x756（16:9）存在
  ✔ u1 clip 854x480 5.042s
  ✔ u1 原带音轨 aac（subtitle-only 也须保留到成片）
  ✔ u2 首帧 1344x756（16:9）存在
  ✔ u2 clip 854x480 5.056s
  ✔ u2 原带音轨 aac（subtitle-only 也须保留到成片）
  ✔ u3 首帧 1344x756（16:9）存在
  ✔ u3 clip 854x480 5.042s
  ✔ u3 原带音轨 aac（subtitle-only 也须保留到成片）
  ✔ 3 × 5s = 15s，时间码连续
  ✔ costUsd=0.3480 与 attempts 合计一致（8 条尝试）
  ✔ checks: xl-video-gate pass
  ✔ checks: xl-clip-review pass
  ✔ checks: xl-stitch pass
  ✔ 成片时长 15.000s
  ✔ 成片 854×480
  ✔ 成片 24fps
  ✔ 成片编码 h264
  ✔ 成片音轨 aac（保留原带，不另配乐）
  ✔ .ass 有 4 条字幕
  ✔ stage = verified
  ✔ next = []
  ⚠ 尚未写 xl-verify-evolve 的 checks pass（验证通过后再补）
  ✘ 已花 $0.348 超 hardCapUsd $0.06

结论：未通过（1 项）（警告 1 项）
```

待用户决定前不改动成本与上限，不标 verified。
