---
name: xl-canvas-edit
description: 改节点参数，或导入素材挂到节点。
version: 2
---

# xl-canvas-edit

> 只改节点的 data / 参数，或把本地素材导入挂到节点上。

## 接口卡
- **读**：`opentv_get_canvas` / `opentv_get_node`
- **写**：`opentv_update_node` / `opentv_import_asset`
- **不做**：不改 position（→ `xl-canvas-layout`）、不改边（→ `xl-canvas-wire`）、不运行（→ `xl-canvas-run`）

## 步骤
1. `opentv_get_canvas` 拿 revision。
2. `opentv_update_node(projectId, canvasId, expectedRevision, nodeId, …)`；字段：`prompt` / `negativePrompt` / `dialogueText` / `model` / `mode` / `aspectRatio` / `resolution` / `durationSec` / `generateAudio` / `seed` / `voiceId` / `speakerVoice` / `audioTrackKind` / `data` / `activeTakeIndex`。
3. 导素材：`opentv_import_asset(projectId, sourcePath, category?, role?, canvasId?, attachToNodeId?, attachTarget?, createNode?, nodeLabel?, position?, expectedRevision?)`。
   - 外部盘路径直接 import 会失败：先复制进项目目录（如 `inbox/`），再 import。
4. 改完 `opentv_get_node` / `opentv_get_canvas` 回读确认。

## 硬规则
- 只改已授权字段；别顺手改 prompt / 模型。
- 写前拿 revision，写后用返回的新 revision。
- 字段清单与导入步骤见 `references/edit-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
