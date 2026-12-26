---
name: xl-canvas-read
description: 读画布快照，清点节点边和作业。
version: 1
---

# xl-canvas-read

> 只读 OpenTV 画布快照：节点、边、坐标、`canvasRevision`、job 状态。不改画布。

## 接口卡
- **读**：`opentv_list_projects` → `opentv_list_canvases` → `opentv_get_canvas` / `opentv_get_node`；`opentv_list_jobs` / `opentv_get_job`
- **写**：无（只读；摘要回给用户）
- **不做**：不改节点 / 边 / 坐标、不运行

## 步骤
1. 找 `projectId`：`opentv_list_projects`；找 `canvasId`：`opentv_list_canvases`。当前试点：`proj-e9b3000a` / `canvas-1`。
2. `opentv_get_canvas(projectId, canvasId)` → 记下 `canvasRevision`；列 `nodes[]`（id / type / label / position / status）与 `edges[]`（source → target、sourceHandle、targetHandle、label）。
3. 看作业：`opentv_list_jobs(projectId)`（可带 status）；单个 `opentv_get_job(jobId)` 看 status / progress / cost。
4. 回话给摘要表：节点数、边数、revision、运行中 / 阻塞的 job。

## 硬规则
- 读到的 `canvasRevision` 是之后所有改动的 `expectedRevision`；别拿旧快照改。
- 只读。字段、样例和 read 模板见 `references/canvas-read.md`。
