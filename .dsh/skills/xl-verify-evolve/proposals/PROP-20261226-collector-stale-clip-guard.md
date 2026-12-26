---
name: PROP-20261226-collector-stale-clip-guard
title: 批量重试的 clips-result 回收必须核对 saved videoOrder / take.id，不能只看节点 completed
status: open
date: 2026-12-26
---

# 提案：collector 不得把旧 take 当重试成功

## 事件
ch13 seg11–38 收尾时，前序 `collect-canvas-completed-rem.mjs` 对 retry 失败节点（lastJobId 已换但 outputAssets 仍是旧 take）只看 `status=completed/lastJobId` 就写 clips-result `jobStatus=completed`；`record-clips.mjs` 未核对即给 9 units 记假 success + $0.0095，并误耗 attemptCount。详见 CASE-20261226-ch13-rem-batch.md。

## Before → After（建议改 temp 批处理 helper，不改模型/价格）
- `collect-canvas-completed-rem.mjs`：在写 clips-result 前核对 `project.videoOrders` 有 `id/jobId === nd.data.lastJobId && status === 'saved'`（或 `status==='succeeded'` 且 asset.createdAt/take.id 与当前 take 相符），并核对 `nd.data.takeHistory.at(-1).id` 是新 take、asset.createdAt 不早于 job.startedAt；缺一不可写 success。
- `record-clips.mjs`：record 前同样断言 `r.jobId` 在 saved orders 里、`r.asset.id === node.outputAssets[0].id`、take.id = order.take.id；不满足则写 error 不写 generated，也不加 cost/attemptCount。
- 被 collect 标 `recoveredFromCanvas:true` 的记录必须人工/脚本复核；优先用 job 的真实结果（result.asset / order.take）而不是画布旧值。

## 回归
- 用本次 9 个假 success 的 27 份 workorder/backups fixtures 回放：旧 collector 必须拒绝记录；修复后应输出 error，attemptCount 不增。真成功样（新 job 输出）应 pass。
