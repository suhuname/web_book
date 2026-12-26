# CASE-20261225 · 第十章 ch10_seg03–23 批量（21 段 / 63 units）

- 授权：2026-12-25「把第十章剩余的片段都生成了」。最低价档 HappyWan Lite 480P /5s。
- 结果：21/21 段 verified；63/63 units × 5s → 15.000s 成片；入账 $0.6775。
- 偏差 1（首帧）：seg22 u2 的过肩电脑镜头 lite 连续 4 次失败、seedream flash 1 次 timeout（$0.018）→ 借 u1 首帧，改 u2 prompt 起点；另 seg13 u3 lastCostUsd=0。
- 偏差 2（视频）：seg14 u1 content_policy ×2（原句「手指无意识地绞在一起」）→ 改温和措辞「双手轻轻交叠在身前」第 3 次过；seg03 u2 fetch failed → 重试 1 次；seg22 u2 首试「首帧生视频需要连接上游图片节点」→ 给 s22-frame-u2 同步 u1 outputAssets 后过。
- 偏差 3（规范中途追加）：内心独白混响声线规则在生成途中生效；本批实际 prompt 未含 → 42 个 inner unit prompt 末尾补记规范句+notes 留痕（未重生成）。建议后续批次在 unit-plan 阶段即带新句。
- 偏差 4（对账）：余额差与入账 $0.0706 左右未匹配（平台 totalCostUsd 也滞后）；不伪造 matched。
- 未改模型/价格策略/正文。