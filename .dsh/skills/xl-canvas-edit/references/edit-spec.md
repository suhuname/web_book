# 改节点 / 导素材 · 参数

## opentv_update_node
必填 `projectId`, `nodeId`；建议同时带 `canvasId`, `expectedRevision`。可改：
`prompt, negativePrompt, dialogueText, model, providerId, mode, aspectRatio, resolution, durationSec, generateAudio, seed, voiceId, speakerVoice, audioTrackKind, width, height, fps, presets, data, position, activeTakeIndex, label`

- 改一个字段就传一个；要整体替换 `data` 则传 `data` 对象。
- `position` 归 `xl-canvas-layout`，别在这个技能里顺手改。
- 改完 `opentv_get_node` 回读：字段是否生效、`takeHistory` 有没有被动到。

## opentv_import_asset
`opentv_import_asset(projectId, sourcePath, filename?, category?, role?, canvasId?, attachToNodeId?, attachTarget? ('input'|'output'), createNode?, nodeLabel?, position?, assetRelativePath?, expectedRevision?)`

- `category`: character / scene / item / image / video / final / audio / script / other
- `role`: first_frame / end_frame / reference / character / scene / clip / final / voiceover / bgm / sfx / output
- 传 `createNode: true` 可直接生成一个媒体节点（带 `position`）。
- 已有 asset 可用 `assetRelativePath` 引用，不重复复制。

## 踩坑（来自 ch7 试片）
- `sourcePath` 在项目目录外直接 import 会失败 → 先把文件复制进项目目录（如 `inbox/`）再 `opentv_import_asset`。
- 导入后再 `attachToNodeId` / `attachTarget` 挂到节点；或 `createNode: true` 新建。
- 改完 `opentv_get_canvas` 回读确认 asset 节点 / 边 / revision。

## 不归这里
- 排坐标 → `xl-canvas-layout`；连边 → `xl-canvas-wire`；运行 → `xl-canvas-run`。
