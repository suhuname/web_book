---
name: xl-canvas-read
description: 读画布快照，清点节点边和作业。
version: 2
---

# xl-canvas-read

> 只读 OpenTV 画布快照：节点、边、坐标、`canvasRevision`、job 状态。不改画布。

## 接口卡
- **读**：`data/xl/ch{N}/canvas.json` → `opentv_get_canvas` / `opentv_get_node`；`opentv_list_jobs` / `opentv_get_job`（旧章没有 registry 才用 `opentv_list_projects` / `opentv_list_canvases` 反查）
- **写**：无（只读；摘要回给用户）
- **不做**：不改节点 / 边 / 坐标、不运行

## 步骤
1. 找 `projectId` / `canvasId`：**先读 `data/xl/ch{N}/canvas.json`**（一章一画布；`openTvProjectId` / `openTvCanvasId`）。当前第十章 = `proj-2532c180` / `canvas-1`。旧章没登记才用 `opentv_list_projects` → `opentv_list_canvases` 反查。
2. `opentv_get_canvas(projectId, canvasId)` → 记下 `canvasRevision`；列 `nodes[]`（id / type / label / position / status）与 `edges[]`（source → target、sourceHandle、targetHandle、label）。
3. 看作业：`opentv_list_jobs(projectId)`（可带 status）；单个 `opentv_get_job(jobId)` 看 status / progress / cost。
4. 回话给摘要表：节点数、边数、revision、运行中 / 阻塞的 job。

## 硬规则
- 读到的 `canvasRevision` 是之后所有改动的 `expectedRevision`；别拿旧快照改。
- 同一章只认这一张章节画布：不要按片段去找多个 project/canvas，也不要新建画布。ch7–ch9 的旧分段项目和 `proj-722ea1b9` 旧主画布已合并删除（备份 `temp/xl-canvas-migration-20261225/backup/`）；四张章节画布：七 `proj-e9b3000a`、八 `proj-456ac12a`、九 `proj-be9c3c20`、十 `proj-2532c180`，全部 `canvas-1`。
- 只读。字段、样例和 read 模板见 `references/canvas-read.md`。
