---
name: xl-canvas-create
description: 在画布上建画布或新节点。
version: 1
---

# xl-canvas-create

> 建新画布 / 新节点 / 一次建整张 DAG。只建结构，不写创意，不运行。

## 接口卡
- **读**：`opentv_get_canvas`（拿 revision）、`opentv_list_canvases`
- **写**：`opentv_create_canvas` / `opentv_add_node` / `opentv_batch_build_workflow`（带 `expectedRevision`）
- **不做**：不选创意、不设模型价位、不排坐标（→ `xl-canvas-layout`）、不连边（→ `xl-canvas-wire`）、不运行（→ `xl-canvas-run`）

## 步骤
- **新画布**：`opentv_create_canvas(projectId, name, activate?)`。
- **单节点**：`opentv_add_node(projectId, canvasId, expectedRevision, type, id?, position?, label?, prompt?, model?, mode? …)`；`type` ∈ text / script / director / image / video / audio / editor / stage3d。
- **多节点 + 边**：`opentv_batch_build_workflow(projectId, canvasId, expectedRevision, nodes[], edges[])` —— 原子，整张 DAG 用这个。
- 建完回读 `opentv_get_canvas`：确认 node id / type / position；把返回的 `canvasRevision` 交给下一个技能。

## 硬规则
- 节点 `id` 用稳定语义名（如 `frame-u1` / `video-u1` / `ref-linwan`）；别和已有 id 重复。
- 建之前 `opentv_get_canvas` 拿 revision；mutation 带 `expectedRevision`；冲突 → 重读再改，不盲重放。
- 模型 / 参数 / prompt 的内容由上游技能或用户定，本技能只落字段。
- 字段与批量模板见 `references/create-spec.md`。
