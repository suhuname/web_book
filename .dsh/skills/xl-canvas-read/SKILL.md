---
name: xl-canvas-read
description: 读画布快照，清点节点边和作业。
version: 3
---

# xl-canvas-read

> 只读 OpenTV 画布快照：节点、边、坐标、`canvasRevision`、job 状态。不改画布。

## 接口卡
- **读**：`data/xl/ch{N}/canvas.json` → `opentv_get_canvas` / `opentv_get_node`；`opentv_list_jobs` / `opentv_get_job`（旧章没 registry 才用 `opentv_list_projects` / `opentv_list_canvases` 反查）
- **写**：无（只读；摘要回给用户）
- **不做**：不改节点 / 边 / 坐标、不运行

## 步骤
1. 找 `projectId` / `canvasId`：**先读 `data/xl/ch{N}/canvas.json`**（一章一画布；`openTvProjectId` / `openTvCanvasId`）。旧章没登记才按接口卡反查。
2. `opentv_get_canvas(projectId, canvasId)` → 记 `canvasRevision`；列 `nodes[]`（id / type / label / position / status）与 `edges[]`（source → target、sourceHandle、targetHandle、label）。
3. 看作业：`opentv_list_jobs(projectId)`（可带 status）；单个 `opentv_get_job(jobId)` 看 status / progress / cost。
4. 回摘要表：节点数、边数、revision、运行中 / 阻塞的 job。

## 硬规则
- 读到的 `canvasRevision` 是之后所有改动的 `expectedRevision`；别拿旧快照改。
- 同一章只认这张章节画布：不按片段找多个 project/canvas，不新建画布。ch7–ch9 旧分段项目和 `proj-722ea1b9` 旧主画布已合并删除（备份 `temp/xl-canvas-migration-20261225/backup/`）；四张章节画布（均 `canvas-1`）：七 `proj-e9b3000a`、八 `proj-456ac12a`、九 `proj-be9c3c20`、十 `proj-2532c180`。
- 只读。字段、样例和 read 模板见 `references/canvas-read.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
