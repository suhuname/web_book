# 运行节点 / 工作流 · 参数

## MCP 工具
- `opentv_run_node(projectId, canvasId?, nodeId, overrides?, expectedRevision?, idempotencyKey?, requiredProviderId?, autoCreateWorkflow?)`
- `opentv_run_workflow(projectId, canvasId?, nodeIds?, all?, concurrency?, stopOnError?, expectedRevision?, idempotencyKey?, requiredProviderId?)`
  - **只传明确授权的 `nodeIds`**（非空、唯一）。没有明确「整张画布都跑」的授权，不接受 `all:true`。
- `opentv_get_job(jobId)`、`opentv_list_jobs(projectId?, status?, limit?)`、`opentv_cancel_job(jobId)`

## Job 字段（shared/types.ts）
`id, projectId, canvasId, nodeId?, kind, status, progress, message?, startedAt, finishedAt?, totalCostUsd?, error?`
`status ∈ queued | running | waiting | completed | error | cancelled`

## 流程
1. 前置：`xl-video-gate` 已 pass；授权 nodeIds 明确。
2. `opentv_get_canvas` → revision。
3. 提交 → 拿 jobId。
4. 循环 `opentv_get_job(jobId)` 到 `completed|error|cancelled`；把 jobId / status / totalCostUsd / 耗时写回工作单 `attempts[]` 与 `costUsd`。
5. 用户要取消 → `opentv_cancel_job(jobId)`。

## HTTP 兜底（MCP 不可用时；来自 2026-12-25 实测）
- `POST /api/projects/:id/canvases/:cid/nodes/:nid/run`，JSON `{}`（不带 expectedRevision）→ 202 `{jobId}`
- 轮询 `GET /api/jobs/:jid?projectId=:id`
- 或 `opentv_run_workflow` 等价 API `POST /api/projects/:id/canvases/:cid/run`

## 已见坑
- MCP `opentv_run_workflow` 带旧 `expectedRevision` 时会先起 job 再报 `CanvasRevisionConflictError`（未扣费）→ 先 get_canvas 用新 revision，或用 HTTP `{}` 路径。
- 用 `idempotencyKey` 防重复提交；同一次运行同一个 key。
- `overrides` 只用于已获批的微调（如 resolution 指定）；别静默改模型 / 参数。
