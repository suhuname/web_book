# 连线 / 句柄规范（xl-canvas-wire）

## 工具
- `opentv_connect_nodes(projectId, canvasId?, expectedRevision?, source, target, sourceHandle?, targetHandle?, label?)`
- `opentv_disconnect_nodes(projectId, canvasId?, expectedRevision?, edgeId? | source+target)`
- 整张重建：`opentv_batch_build_workflow` 的 `edges[]`

## 目标句柄（targetHandle）速查（sourceHandle 一般省略）

| 边 | 用法 |
|---|---|
| text / script → image / video / audio / director | `targetHandle: prompt`（或省，默认 in） |
| image → image（edit / multi_ref_i2i、upscale） | `targetHandle: ref_image` |
| image → video · image-to-video | `targetHandle: first_frame`（第 1 张图） |
| image → video · first-last-frame | 第 1 张 `first_frame`，第 2 张 `last_frame` |
| image → video · reference-to-video | 所有图 `targetHandle: ref_image` |
| video + audio → video · lipsync | video 进 `video`、audio 进 `audio` 句柄（以节点端口为准） |
| video → video · extend / upscale | `targetHandle: video` |
| video / audio → editor | 直接连；排序看 `(y, x)`；audioTrackKind = voiceover / bgm / sfx |

## 已用实例（ch7 seg02 试点）
- `ref-linwan → frame-u1`：`targetHandle: ref_image`，label「林晚定妆参考」
- `ref-gushen → frame-u1`：`targetHandle: ref_image`
- `frame-u1 → video-u1`：`targetHandle: first_frame`，label「首帧」
- 同一目标可接收多张 `ref_image`（参考图）；`first_frame` 只能 1 条。

## 硬规则
- 句柄必须配节点的 `mode`（例：`image-to-video` 用 `first_frame`；`reference-to-video` 用 `ref_image`）。连错 = 白花钱。
- 先读已有 edges，避免重复边；同 source→target 重复连前先 `opentv_disconnect_nodes`。
- 改前拿 revision；改完 `opentv_get_canvas` 回读；批量建边在 `batch_build_workflow` 里原子完成。
- 规则原典：`opentv-director` 的 “Edge Wiring & Mode Rules”。详见那里，不在本文件另抄一份。
