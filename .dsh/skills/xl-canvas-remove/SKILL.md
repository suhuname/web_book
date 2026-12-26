---
name: xl-canvas-remove
description: 删节点或断边，先留快照。
version: 2
---

# xl-canvas-remove

> 只做删除：删节点 / 断边前先留快照，删完回读。

## 接口卡
- **读**：`opentv_get_canvas`
- **写**：`opentv_delete_node` / `opentv_disconnect_nodes`
- **不做**：不改别的节点内容、不重排、不运行

## 步骤
1. `opentv_get_canvas`，把快照原样写到 `data/xl/_canvas-snapshots/<canvasId>-<YYYYMMDD-HHmmss>.json`。
2. 确认要删的 nodeId / edgeId；列出连带删掉的边。
3. `opentv_delete_node(projectId, canvasId, expectedRevision, nodeId)` 或 `opentv_disconnect_nodes(… edgeId)`。
4. 回读 `opentv_get_canvas`：确认节点 / 边已消失、revision 变了；告知用户影响。

## 硬规则
- 删除不可逆（除快照）；无用户明确要求不删。
- 先快照后删；不要一次性批量删多个没逐个确认的 node。
- 每步 mutation 带最新 `expectedRevision`。
- 细节见 `references/remove-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
