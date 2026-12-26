---
name: xl-canvas-create
description: 在画布上建画布或新节点。
version: 3
---

# xl-canvas-create

> 建新画布 / 新节点 / 一次建整张 DAG。只建结构，不写创意，不运行。

## 接口卡
- **读**：`data/xl/ch{N}/canvas.json`（章节画布登记）、`opentv_get_canvas`（拿 revision）、`opentv_list_canvases`
- **写**：`opentv_create_canvas` / `opentv_add_node` / `opentv_batch_build_workflow`（带 `expectedRevision`）
- **不做**：不选创意、不设模型价位、不排坐标（→ `xl-canvas-layout`）、不连边（→ `xl-canvas-wire`）、不运行（→ `xl-canvas-run`）

## 步骤
1. **先认章节画布（2026-12-25 起，一章一画布）**：新章第一段只建一次 OpenTV project（`星落之城 第{N}章 · 章节画布`；canvas 改名 `第{N}章 · 全章`），把 `{chapter, title, openTvProjectId, openTvCanvasId, canvasName, nodeIdRule, createdAt}` 写进 `data/xl/ch{N}/canvas.json`。之后同章复用该 project + canvas，不再 `create_project` / `create_canvas`。
2. **单节点**：`opentv_add_node(projectId, canvasId, expectedRevision, type, id?, position?, label?, prompt?, model?, mode? …)`；`type` ∈ text / script / director / image / video / audio / editor / stage3d。
3. **多节点 + 边**：`opentv_batch_build_workflow(projectId, canvasId, expectedRevision, nodes[], edges[])` —— 原子，整张 DAG 用这个。
4. **节点 id 全章唯一**：首帧 `s{SS}-frame-u{K}`、5 秒视频 `s{SS}-video-u{K}`、成片 `s{SS}-final`；参考图全章共用 `ref-{key}`。`ch10_seg01` 旧脚本建的 `frame-u{K}` / `video-u{K}` 保留不改。
5. 建完回读 `opentv_get_canvas`：确认 node id / type / position；`canvasRevision` 交下一技能。

## 硬规则
- 节点 `id` 用上列规则（带段前缀）、全章唯一；同章只一张 canvas，别重复已有 id，别为片段另建画布。
- 建之前 `opentv_get_canvas` 拿 revision；mutation 带 `expectedRevision`；冲突 → 重读再改，不盲重放。
- 模型 / 参数 / prompt 由上游技能或用户定，本技能只落字段。
- 字段与批量模板见 `references/create-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
