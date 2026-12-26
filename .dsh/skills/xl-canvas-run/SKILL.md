---
name: xl-canvas-run
description: 按授权跑节点或工作流并跟到结束。
version: 2
---

# xl-canvas-run

> 只做执行：提交已授权节点 / 工作流，跟 jobId 到底，必要时取消；不决定生成什么。

## 接口卡
- **读**：`xl-video-gate` 的 pass、`opentv_get_canvas`、`opentv_get_node`（mode / model）、`opentv_get_job`
- **写**：`opentv_run_node` / `opentv_run_workflow`、`opentv_cancel_job`；jobId / 状态 / 费用记回工作单 `attempts[]` / `costUsd`
- **不做**：不改 prompt / 模型 / 参数、不替 gate、不静默重试

## 步骤
1. 节点已过 `xl-video-gate`；**只跑用户/上游明确点名的 nodeIds**。
2. `opentv_get_canvas` 拿 revision。
3. 单个：`opentv_run_node(projectId, canvasId, nodeId, expectedRevision, idempotencyKey, overrides?)`；多个：`opentv_run_workflow(projectId, canvasId, nodeIds, concurrency?, stopOnError?, expectedRevision, idempotencyKey)`。
4. 轮询 `opentv_get_job(jobId)` 到结束；取消 → `opentv_cancel_job(jobId)`；列表 → `opentv_list_jobs(projectId)`。
5. 记 jobId / status / costUsd / 耗时；失败按上游规则（同一条最多重试 2 次）。
6. HTTP 兜底：`POST /api/projects/:id/canvases/:cid/nodes/:nid/run` → 202 `{jobId}` → `GET /api/jobs/:jid?projectId=:id`。

## 硬规则
- **绝不用 `all:true` 推断整张画布授权**；`nodeIds` 非空、唯一、逐一点名。
- 同次运行同一 `idempotencyKey`，不重复提交；不静默 `overrides` 模型 / 参数。
- 遇 `CanvasRevisionConflictError` → 重读 canvas 再定，不盲重放。
- 详见 `references/run-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
