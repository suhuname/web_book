---
name: xl-canvas-layout
description: 按列给画布节点排坐标。
version: 2
---

# xl-canvas-layout

> 只排坐标：给节点写 position，让流程按列、按单元一行对齐，不重叠。

## 接口卡
- **读**：`opentv_get_canvas`
- **写**：`opentv_update_node` 的 `position`（逐节点，带 `expectedRevision`）
- **不做**：不改 data / prompt / 模型、不改边、不运行

## 章节画布布局（2026-12-25 起，一章一画布）

| 列 | x | 节点 |
|---|---|---|
| 定妆参考图 | 80 | `ref-*`（全章共用一份） |
| 首帧 | 676 | `s{SS}-frame-u1..u3`（ch10_seg01 旧 id 为 `frame-u1..u3`） |
| 视频 | 1292 | `s{SS}-video-u1..u3`（ch10_seg01 旧 id 为 `video-u1..u3`） |

每段一块：`y0 = 80 + (seg-1) × 1100`；段内 3 个 unit 行 `y = y0 + [0, 341, 682]`（同一 unit 的 frame / video 同行）。
ch10_seg01 试点块已占 x 676 / 1292，y 80 / 421 / 762；新段接在下面，不重排 / 不覆盖旧段。
全链（text → 角色 → 首帧 → 视频 → 音频 → editor）的列用 `opentv-director` 的 80 / 440 / 820 / 1220 / 1620 / 2020。

## 步骤
1. `opentv_get_canvas` 拿节点、现有 position、revision。
2. 按上表算 x / y；列出 nodeId → (x, y) 表自己先对一遍；检查不重叠。
3. 逐个 `opentv_update_node(projectId, canvasId, expectedRevision, nodeId, position:{x,y})`（每次用返回的新 revision）；新节点也可直接在 `opentv_batch_build_workflow` 里带 position。
4. 回读 `opentv_get_canvas` 核坐标。

## 硬规则
- 只动 `position`；不碰 data。
- 同章共用一个章节画布（`data/xl/ch{N}/canvas.json`）；只排自己这段的节点，别覆盖别的段。
- MCP 没有 auto-layout 工具 —— 就用这套坐标规则算，别指望网页端按钮。
- 坐标冲突 / 覆盖 → 先报告用户。
- 细则与样例见 `references/layout-spec.md`。
