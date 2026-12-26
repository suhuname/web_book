# ch14_seg16 《到了你就知道了》全链验证（xl-flow-run finalize）

- 验证时间：2026-12-26T19:18:59.566Z
- 工作单：`data/workorders/ch14_seg16.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder exit0；结论：通过（警告 0 项））
- 规则：**v5**；只读复核，不重生成、不改稿、不烧新片。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 成片 | PASS | `assets/renders/ch14/ch14_seg16_15s.mp4`；15s / 16:9 / 24fps / h264 + AAC 48k stereo（verify-workorder 机械项） |
| 成本 / 预算 | PASS | costUsd $0.0315 = attempts 合计 $0.0315（frame $0.003 + video $0.0285）；hardCap $0.06 |
| attempts / clips | PASS | attempts 7 条（frame 成功 3 / clip 成功 3）；clips pass 3，rejected 0（历史保留） |
| 字幕 | PASS | 4 条 subtitleTimings；显示层换行 0 条（`wrap-plan.json`）；括号/原文按 v5 约定 |
| 音频 | PASS | audio-qc verdict=warn（fail 0 / warn 1 / pass 4） |
| checks | 历史保留 | pass 17 / warn 1 / fail 0；warn: xl-stitch-audio |

## 产物
- final：`assets/renders/ch14/ch14_seg16_15s.mp4`
- subtitle：`assets/renders/ch14/ch14_seg16_15s.ass`
- preview：`assets/renders/ch14/ch14_seg16_15s_preview.png`
- qc：`temp/xl-flow/ch14_seg16/qc.json`；wrap：`temp/xl-flow/ch14_seg16/wrap-plan.json`

## 自动验证原始输出（末行）

```
结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

## 警告（verify 工具 0 项）

- 无

## 边界
- 本文件由 xl-flow-run finalize 机械生成；不伪称人工听审或主观声线通过。模型判断/听感保留项请放 review.md 或 experience-template.md。
