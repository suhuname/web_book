# CASE-20261225 · 一章一张 OpenTV 章节画布

## 触发

- 用户：「另外后续在 opentv 里面 同一章都放到一个画布里面，而不是一个片段一个」。
- 现场：OpenTV 共 83 个 project。ch7 18 / ch8 25 / ch9 35 个分段 project（每个 7–8 个节点：refs + frame-u1..3 + video-u1..3），另有 `proj-722ea1b9`（旧主画布，80 个 15s 成片节点）。ch10_seg01 刚被批处理新建 `proj-2532c180`（8 nodes / 7 edges，3 首帧 + 3 clip，costUsd 0.0315，停在 clips 待 review）。

## 规则（2026-12-25 晚起，新章）

- **一章一画布**：同一章所有片段（参考图 / 首帧 / 5s clip / 15s 成片）都在同一个 OpenTV project 的同一张 canvas。
- 登记：`data/xl/ch{N}/canvas.json` → `{schemaVersion, chapter, title, openTvProjectId, openTvCanvasId, canvasName, nodeIdRule, createdAt}`。
- 新章第一段建一次 project（`星落之城 第{N}章 · 章节画布`），自带 canvas 命名 `第{N}章 · 全章`；以后同章片段只往这张画布加节点，**不再建 project / canvas**。
- 节点 id 全章唯一：新段 `s{SS}-frame-u{K}` / `s{SS}-video-u{K}` / `s{SS}-final`；参考图 `ref-{key}` 全章共用一份；边 id 带段前缀。
- 布局：每段一块，`y0 = 80 + (seg-1)*1100`，段内 3 行 `y0 + [0, 341, 682]`，x = 80 / 676 / 1292（参考图 / 首帧 / 视频）；新段往下接，不重排旧段。
- 旧 ch7–ch9 分段项目与 `proj-722ea1b9` 旧主画布只读留档，不再追加上去。

## 现场处置（ch10_seg01）

- 不中断正在跑的生成、不复制 / 搬迁节点：直接把 `proj-2532c180` 改作第十章章节画布。
- PATCH project：名 `星落之城 第十章 · 章节画布`，description 改成章节说明，tags 加「章节画布」；PUT canvas-1 名 `第十章 · 全章`（expectedRevision）。
- 节点、边、资产、费用原样：8 nodes / 7 edges / 3 首帧 + 3 clip / costUsd 0.0315 / stage 未动。
- 新写 `data/xl/ch10/canvas.json`；脚本 `temp/xl-batch/ch10-canvas-adopt.mjs`。
- **遗留**：ch10_seg01 的旧脚本节点 id 仍是 `frame-u1..3` / `video-u1..3`（保留不改，回填里 `openTvNodeId` 一致）；seg02 起新节点用 `s{SS}-` 前缀。

## 改动文件

- `AGENTS.md`：「一章一张 OpenTV 画布」铁律。
- `.dsh/skills/_shared/workorder.md`：新增「章节画布」契约段。
- `xl-canvas-read` 2、`xl-canvas-create` 2（+create-spec）、`xl-canvas-layout` 2、`xl-firstframe` 4（+firstframe-sop）、`xl-happywan` 6（+happywan-sop）、`xl-stitch` 9。
- `_evolution/STATUS.md` 版本行 / `_evolution/CHANGELOG.md` 本节。
- 旧版归档：`xl-verify-evolve/archive/{xl-canvas-read,xl-canvas-create,xl-canvas-layout}/v1/`、`.../xl-firstframe/v3/`、`.../xl-happywan/v5/`、`.../xl-stitch/v8/`。

## 验证

- API 回读 `proj-2532c180`：1 canvas、8 nodes、7 edges、名字 `星落之城 第十章 · 章节画布` / `第十章 · 全章`，cost 0.0315；`data/xl/ch10/canvas.json` 存在。
- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过。
- 未花钱、未重新生成、未动旧 77 个分段项目 + 旧主画布、未合并 / 删除旧数据。

## 后续

- 新章从 `xl-canvas-read` / `xl-canvas-create` 先读 registry，再去同一画布加节点；每段节点带 `s{SS}-` 前缀。
- ch10 后续段的 5s clip / final 都在 `proj-2532c180` / `canvas-1`；不要往 `proj-722ea1b9` 追加。
- 若再要整理旧章，需另报方案（合并 77 个分段项目 + 旧主画布 = 动旧资产，不是本次「后续」范围）。

## 后续（同日晚，用户「之前错的也改下，一章都放一起，多的删一下」）

- 已把 ch7–ch9 的旧分段项目合并进各自章节画布（ch7 `proj-e9b3000a` 130 nodes / ch8 `proj-456ac12a` 181 / ch9 `proj-be9c3c20` 251），并删除 74 个旧分段 project + `proj-722ea1b9` 旧主画布。离线备份 `temp/xl-canvas-migration-20261225/backup/`。报告 `data/xl/CANVAS_MERGE_20261225.md`。
