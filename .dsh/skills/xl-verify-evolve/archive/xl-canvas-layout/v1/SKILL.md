---
name: xl-canvas-layout
description: 按列给画布节点排坐标。
version: 1
---

# xl-canvas-layout

> 只排坐标：给节点写 position，让流程按列、按单元一行对齐，不重叠。

## 接口卡
- **读**：`opentv_get_canvas`
- **写**：`opentv_update_node` 的 `position`（逐节点，带 `expectedRevision`）
- **不做**：不改 data / prompt / 模型、不改边、不运行

## 列约定（5 秒单元试点，proj-e9b3000a / canvas-1）

| 列 | x | 节点 |
|---|---|---|
| 定妆参考图 | 60 | `ref-*` |
| 首帧 | 500 | `frame-u1..u3` |
| 视频 | 940 | `video-u1..u3` |

行：`y = 80 + 260 × i`（i 从 0 起；同一 unit 的 frame / video 同一行对齐）。
全链（text → 角色 → 首帧 → 视频 → 音频 → editor）的列用 `opentv-director` 的 80 / 440 / 820 / 1220 / 1620 / 2020。

## 步骤
1. `opentv_get_canvas` 拿节点、现有 position、revision。
2. 按上表算 x / y；列出 nodeId → (x, y) 表自己先对一遍；检查不重叠。
3. 逐个 `opentv_update_node(projectId, canvasId, expectedRevision, nodeId, position:{x,y})`（每次用返回的新 revision）；新节点也可直接在 `opentv_batch_build_workflow` 里带 position。
4. 回读 `opentv_get_canvas` 核坐标。

## 硬规则
- 只动 `position`；不碰 data。
- MCP 没有 auto-layout 工具 —— 就用这套坐标规则算，别指望网页端按钮。
- 坐标冲突 / 覆盖 → 先报告用户。
- 细则与样例见 `references/layout-spec.md`。
