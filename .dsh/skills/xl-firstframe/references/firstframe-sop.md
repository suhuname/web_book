# 首帧 SOP（OpenTV 本地 HTTP，2026-12-25 实测）

> 2026-12-25：画布机械步骤（读 / 建节点 / 连线 / 跑 / 轮询）统一走 `xl-canvas-*`（`xl-canvas-read` → `xl-canvas-create` / `xl-canvas-edit` → `xl-canvas-wire` → `xl-canvas-run`）。本文件保留模型参数、提示词要点与 HTTP 兜底实测。

## 模型与价格

| 模型 | 价格 | 说明 |
|---|---|---|
| `opendesign:nano-banana-3-lite` | **$0.001/张** | 默认；image-to-image；1K；16:9；支持参考图 |
| `opendesign:seedream-5.0-flash` | $0.018/张 | 锁不住脸时的备选，**先报备再换** |

`providerId` 统一 `opendesign-account`。分辨率 `1K`、画幅 `16:9`（或工作单画幅）。

## OpenTV 节点

1. 上传定妆图成 asset（multipart `POST /api/projects/:id/assets`，字段 `file` + `kind=image` + `category=character` + `role=reference`），返回的 asset 对象用作参考图节点的 `outputAssets`。
2. 参考图节点（每个角色一个，类型 `image`，`status:"completed"`，只有 `outputAssets:[asset]`，无 prompt）。
3. 首帧生成节点（类型 `image`）：

```json
{
  "id": "s02-frame-u1", "type": "image",
  "data": {
    "label": "ch10_seg02 u1 首帧", "nodeType": "image", "status": "idle",
    "prompt": "...", "negativePrompt": "...",
    "model": "opendesign:nano-banana-3-lite", "providerId": "opendesign-account",
    "mode": "image-to-image", "aspectRatio": "16:9", "resolution": "1K"
  }
}
```

4. 连线：`ref-{key}`（全章共用一份参考图节点）→ `s{SS}-frame-u1`，`targetHandle:"ref_image"`（参考图不是首帧，不要用 `first_frame`）。
5. 可通过 `GET /api/projects/:id/canvases/:cid` 拿 canvas + `revision`，改 nodes/edges 后 `PUT` 同一路径（带 `expectedRevision`）。`edges[].id` 自定唯一字符串。

## 运行与取图

```text
POST /api/projects/{pid}/canvases/{cid}/nodes/{nodeId}/run   body {}
  → 202 { jobId? }  （或 GET canvas 的 node.data.lastJobId）
GET  /api/jobs/{jobId}?projectId={pid}   → job.status completed/failed
GET  /api/projects/{pid}/canvases/{cid}  → 新节点 node.data.outputAssets[0].relativePath
```

取图：OpenTV 项目根 `project.rootDir` + `relativePath` → 复制到 `assets/keyframes/ch7/seg02/u1_f.png`。
旧首帧先改名 `u1_f.v1.png` 留档。

**坑**：不要用 MCP `opentv_run_node`（实测 canvas revision conflict）；直接走本机 HTTP，不要传 `expectedRevision` 给 run。

**一章一画布（2026-12-25 起）**：`projectId` / `canvasId` 只认 `data/xl/ch{N}/canvas.json` 的章节画布（`openTvProjectId` / `openTvCanvasId`）。同一章所有段共用这一张画布，**不再按片段新建 project / canvas**；节点 id 用 `s{SS}-frame-u{K}`（ch10_seg01 与合并的种子段旧脚本建的 `frame-u{K}` 保留）；参考图 `ref-{key}` 全章共用。四张章节画布：七 `proj-e9b3000a`、八 `proj-456ac12a`、九 `proj-be9c3c20`、十 `proj-2532c180`（旧分段项目与 `proj-722ea1b9` 已删，备份 `temp/xl-canvas-migration-20261225/backup/`）。

## 提示词要点（首帧）

- 写清画风/场景/时间/光 + 每个角色的外形、**服装逐字**、位置朝向、起点一瞬的状态。
- 每个 unit 的起点不同：u1「她捧着杯子犹豫」；u2「顾深背对镜头站着、头也不回」；u3「她怔住，望向画面右侧」。
- 末尾固定：「画面无任何文字、无字幕、无水印、无 logo。」
- 负向词用 `assets/manifest.json` 的 `negative`。
- 参考图一定喂：林晚 → `assets/role/林晚_全身_采风.png`；顾深 → `assets/role/顾深_全身_夜间办公.png`。

## 回填工作单

- `frames[] += {unit, path, model, costUsd:0.001, jobId, status:"accepted", createdAt}`
- `attempts[] += {id, kind:"frame", unit, attempt, model, jobId, status:"success", costUsd:0.001, startedAt, finishedAt, durationMs}`
- `units[K].framePath = path`、`units[K].status = "frame_ready"`
- `workorder.costUsd += 0.001`
- 全部单元完成：`stage="frames"`、`next=["xl-video-gate"]`

## 接缝 `tail_to_firstframe`（xl-clip-bridge 的 continuous-handoff）

- 普通首帧照上面用参考图生图。若 `workorder.bridges[]` 里到 uK 的边界 `handoff:"tail_to_firstframe"`：
  1. 先等上一条 u(K-1) 的 clip 通过 `xl-clip-review`（它是 `units[K-1].clipPath` / `clips[]` 中 pass 的路径）。
  2. 抽该 clip 最后一帧：`ffmpeg -y -sseof -0.08 -i <clip> -frames:v 1 -q:v 2 assets/keyframes/ch{N}/seg{SS}/uK_f.png`。
  3. `frames[] += {unit:"uK", path, model:"tail_from_clip", costUsd:0, sourceClip:<上一 clip>, status:"accepted"}`；`units[K].framePath=path`、`status="frame_ready"`。**不调生图模型、不记 $0.001。**
  4. 顺序按 `bridges.md` 串行：上一条 clip 重做后，本 unit 的尾帧首帧也要重抽重做。
