# 布局规范（xl-canvas-layout）

## 5 秒单元试点的坐标（proj-e9b3000a / canvas-1，已实际使用）

| 列 | x | 行 y |
|---|---|---|
| 定妆参考图 | 60 | 每个参考图单独一行：80、460…（按需） |
| 首帧 | 500 | `80 + 260 × (k-1)` |
| 视频 | 940 | 同上（和同 unit 的首帧同 y） |

- 例：u1 (80)，u2 (340)，u3 (600)。
- 间距：列间 ≥ 380px；行间 260px。
- 同一 unit：`frame-uK` 与 `video-uK` 的 y 必须一致，画面上一眼能对上。

## 全链的列（opentv-director 的 “Design a Clean DAG Layout”）
Column 0 `x:80` text/script/director；1 `x:440` 角色三视图；2 `x:820` 每镜头首帧（`y: shotIndex*260`）；3 `x:1220` 视频节点；4 `x:1620` 音频；5 `x:2020` editor。
> 一条画布里两套规则选一套；不要把 x=60/500/940 和 80/440/820 混用。

## 步骤
1. `opentv_get_canvas` → 节点 + 现有 position + revision。
2. 算表：`nodeId → {x, y}`；检查没有重叠 / 跨列。
3. 逐个 `opentv_update_node(projectId, canvasId, expectedRevision, nodeId, position:{x,y})`。
   每次用返回的新 `canvasRevision` 做下一次的 expectedRevision。
4. `opentv_get_canvas` 回读校验。

## 禁止
- 不改 data / prompt / model / mode；不改边；不运行。
- MCP 没有 auto-layout；`web/src` 里的 `computeCompactAutoLayout` 是前端 UI 的，不在工具面。
