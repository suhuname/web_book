---
name: xl-canvas-wire
description: 按模式连边，写对 first_frame 等句柄。
version: 2
---

# xl-canvas-wire

> 只连边 / 断边：按 mode 写对 `targetHandle` 与 label。

## 接口卡
- **读**：`opentv_get_canvas`（nodes、edges、mode）
- **写**：`opentv_connect_nodes` / `opentv_disconnect_nodes`（带 `expectedRevision`）
- **不做**：不改节点参数、不排坐标、不运行

## 步骤
1. `opentv_get_canvas` 拿 revision 与已有 edges。
2. 选句柄（见 `references/wire-spec.md`）：
   - 参考图 → 首帧：`targetHandle: ref_image`
   - 首帧 → 视频（image-to-video）：`targetHandle: first_frame`
   - first-last-frame：第 1 张 `first_frame`，第 2 张 `last_frame`
   - reference-to-video：全 `ref_image`
   - 文本 / 脚本 → 图 / 视频 / 音频 / director：`prompt`
   - 视频 + 音频 → 视频（lipsync）；视频 → 视频（extend / upscale）；视频 / 音频 → editor
3. `opentv_connect_nodes(projectId, canvasId, expectedRevision, source, target, targetHandle?, sourceHandle?, label?)`
4. 断边：`opentv_disconnect_nodes(projectId, canvasId, expectedRevision, edgeId | source+target)`。
5. 回读 `opentv_get_canvas` 核边。

## 硬规则
- handle 必须配 `mode`，连错会白花钱。
- 同一对节点别重复连；整张 DAG 重建用 `opentv_batch_build_workflow`。
- 改前拿 revision，改后看新 revision。

压缩前全文见 `references/full-original.md`（细节以此为准）。
