# 读画布 · 工具与字段

## 工具
| 工具 | 关键参数 | 返回 |
|---|---|---|
| `opentv_list_projects` | — | 项目列表（`projectId` / name / …） |
| `opentv_list_canvases` | `projectId` | 画布列表（`canvasId` / name） |
| `opentv_get_canvas` | `projectId`, `canvasId?` | `{ canvas, canvasRevision }`（`canvas` 含 nodes / edges / viewport / revision…） |
| `opentv_get_node` | `projectId`, `nodeId`, `canvasId?` | 单节点全量：prompt / params / 输入输出 / takeHistory / activeTakeIndex / connected edges |
| `opentv_list_jobs` | `projectId?`, `status?`, `limit?` | 最近 job 列表 |
| `opentv_get_job` | `jobId` | job 状态（见下） |

## Job 字段（shared/types.ts）
`id, projectId, canvasId, nodeId?, kind, status, progress, message?, startedAt, finishedAt?, totalCostUsd?, error?`
`status ∈ queued | running | waiting | completed | error | cancelled`

## 画布节点字段（摘要）
`id`, `type`（text / script / director / image / video / audio / editor / stage3d）, `label`, `position {x,y}`, `data`（prompt / model / mode / aspectRatio / durationSec / …）, `takeHistory`, `activeTakeIndex`。

## 2026-12-25 试点快照（proj-e9b3000a / canvas-1）

- 8 个节点 / 9 条边（全部是参考图→首帧、首帧→视频）。
- 节点：`ref-linwan`(60,80) `ref-gushen`(60,460) `frame-u1`(500,80) `video-u1`(940,80) `frame-u2`(500,340) `video-u2`(940,340) `frame-u3`(500,600) `video-u3`(940,600)。
- 边：`ref-linwan → frame-u1/u2/u3`（targetHandle `ref_image`）；`ref-gushen → frame-u1/u2/u3`（`ref_image`）；`frame-u1/u2/u3 → video-u1/u2/u3`（`first_frame`）。
- 另一个旧项目：`proj-722ea1b9`（ch7 seg01 的 H3 15s 试片）。快照会变，**以实时 `opentv_get_canvas` 为准**。

## 摘要模板
```
project: proj-…  canvas: canvas-…  revision: <canvasRevision>
nodes: N / edges: M
| id | type | label | position | status |
jobs: [jobId] status progress cost
```
