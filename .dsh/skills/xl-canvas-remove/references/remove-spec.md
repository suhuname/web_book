# 删节点 / 断边（xl-canvas-remove）

## 工具
- `opentv_delete_node(projectId, canvasId?, expectedRevision?, nodeId)` → 节点 + 与它相连的边一起删。
- `opentv_disconnect_nodes(projectId, canvasId?, expectedRevision?, edgeId? | source + target)` → 只断边。
- 读快照：`opentv_get_canvas(projectId, canvasId)`（返回 `{canvas, canvasRevision}`）。

## 步骤
1. `opentv_get_canvas` → 保存原始快照到 `data/xl/_canvas-snapshots/<canvasId>-<YYYYMMDD-HHmmss>.json`（完整 canvas JSON）。
2. 确认要删的 nodeId / edgeId + 会连带删的边（列出给用户）。
3. 带 `expectedRevision` 调用删除工具。
4. `opentv_get_canvas` 回读：节点 / 边没了、revision 变了；向用户报影响清单。

## 硬规则
- 删除不可逆（除快照）；无用户明确要求不删。
- 不批量删没逐个确认的 node；不删「定妆 / 锁定」节点除非用户点名。
- 每步 mutation 用最新 revision —— 冲突 `CanvasRevisionConflictError` 就重读再决定。
