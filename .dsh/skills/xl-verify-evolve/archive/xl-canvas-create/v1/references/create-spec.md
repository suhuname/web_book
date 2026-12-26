# 建画布 / 建节点 · 参数

## 工具
- `opentv_create_canvas(projectId, name, activate?)`
- `opentv_add_node(projectId, canvasId?, expectedRevision?, id?, type, position?, label?, prompt?, negativePrompt?, dialogueText?, model?, providerId?, mode?, aspectRatio?, resolution?, durationSec?, generateAudio?, seed?, voiceId?, speakerVoice?, audioTrackKind?, width?, height?, fps?, data?, autoCreateWorkflow?)`
  - `type` 必须 ∈ `text | script | director | image | video | audio | editor | stage3d`
- `opentv_batch_build_workflow(projectId, canvasId?, expectedRevision?, replaceExisting?, nodes[], edges[])`
  - 每个 node 至少要 `type`；可带 `id`（稳定名）、`position`、`label`、`prompt`、`model`、`mode` 等
  - 每个 edge：`source`, `target`, 可带 `sourceHandle` / `targetHandle` / `label`

## expectedRevision
`opentv_get_canvas` 返回的 `canvasRevision`（SHA-256）；mutation 时传 `expectedRevision`，返回新的 `canvasRevision`。冲突抛 `CanvasRevisionConflictError` → 重读画布再改。

## batch 示例（片段）
```json
{
  "nodes": [
    { "id": "ref-linwan", "type": "image", "position": { "x": 60, "y": 80 }, "label": "定妆 · 林晚" },
    { "id": "frame-u1", "type": "image", "position": { "x": 500, "y": 80 }, "label": "u1 首帧" },
    { "id": "video-u1", "type": "video", "position": { "x": 940, "y": 80 }, "label": "u1 视频" }
  ],
  "edges": [
    { "source": "ref-linwan", "target": "frame-u1", "targetHandle": "ref_image", "label": "林晚定妆参考" },
    { "source": "frame-u1", "target": "video-u1", "targetHandle": "first_frame", "label": "首帧" }
  ]
}
```
（真实调用不必全给 prompt / 位置；先由上游 `xl-*` 决定内容，再交给 `xl-canvas-*` 落。）

## 规矩
- 用稳定语义 id：`ref-<角色>`、`frame-u<k>`、`video-u<k>`；避免重复。
- 节点 type / mode / model 由上游技能决定；本技能不擅自升级模型。
- 建完 `opentv_get_canvas` 回读确认 → 把新 revision 传下去。
- 大改整张 DAG：`replaceExisting: true` 前先确认（会覆盖原树）。
