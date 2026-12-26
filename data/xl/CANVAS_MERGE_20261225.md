# ch7–ch9 OpenTV 章节画布合并报告（2026-12-25 晚）

## 结果

| 章 | 章节画布 project | canvas | 合并前来源 | nodes | edges | 首帧 | 5s 视频 | 15s 成片 | refs |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| 七 | `proj-e9b3000a` 星落之城 第七章 · 章节画布 | `canvas-1` 第七章 · 全章 | 17 段 | 130 | 138 | 51 | 51 | 17 | 9 |
| 八 | `proj-456ac12a` 星落之城 第八章 · 章节画布 | `canvas-1` 第八章 · 全章 | 25 段 | 181 | 178 | 75 | 75 | 25 | 6 |
| 九 | `proj-be9c3c20` 星落之城 第九章 · 章节画布 | `canvas-1` 第九章 · 全章 | 35 段 | 251 | 232 | 105 | 105 | 35 | 6 |
| 十 | `proj-2532c180` 星落之城 第十章 · 章节画布 | `canvas-1` 第十章 · 全章 | 1 段（未合并改动） | 8 | 7 | 3 | 3 | 0 | 2 |

- 第七章 `s01-trial-shot1`、`s01-trial-h3` 是 07-01 旧试片节点；ch7 无 07-01 的 15s final。
- ch7 种子 `ch7_seg02`、ch8 种子 `ch8_seg01`、ch9 种子 `ch9_seg01` 的原有 `frame-u{K}` / `video-u{K}` id 保留；其余段用 `s{SS}-frame-u{K}` / `s{SS}-video-u{K}`，成片 `s{SS}-final`。ch10_seg01 旧 id 同样保留。
- 参考图按文件 sha256 全章合并（如 ch7 的 ref-linwan / ref-lin_cf / ref-full 是同一 sha，只留一个节点）；同 sha 不同名已并。
- 每段块：`y0=80+(seg-1)*1100`，行 `+[0,341,682]`，x=80 refs / 676 首帧 / 1292 视频 / 1900 final。

## 删除

- 删除旧分段 project 74 个 + 旧主画布 `proj-722ea1b9` 1 个 = 75 个（`DELETE /api/projects/:id?deleteFiles=true`，ok 75 / failed 0）。
- OpenTV 现剩 8 个 project：ch7–ch10 四张章节画布 + 定妆补充 `proj-87d2d66a`/`proj-16ee5c4e` + 无关《妲己·缘起》/`新建项目 1`（未动）。
- 旧分段项目 77 个：3 个种子改名留下（ch7_seg02 / ch8_seg01 / ch9_seg01），74 个已删；旧主画布也删。OpenTV 列表中看不到旧分段项目 / 旧主画布。

## 回写

- `data/xl/ch7/canvas.json` / `data/xl/ch8/canvas.json` / `data/xl/ch9/canvas.json` 新增；`ch10/canvas.json` 补 mergedFrom/migratedAt。
- 77 个 `data/workorders/ch{7,8,9}_seg*.json` 的 468 条 `frames[]`/`clips[]` 写入合并后 `openTvProjectId`、new `openTvNodeId`、`openTvCanvasId:"canvas-1"`；ch10_seg01 6 条补 `openTvCanvasId`。stage/费用/台本/checks 未动。

## 备份 / 脚本 / 验证

- 改动前快照：`temp/xl-canvas-migration-20261225/snapshots/`（83 project detail + 83 canvas JSON + projects-list）。
- 改动前整目录备份：`temp/xl-canvas-migration-20261225/backup/opentv-projects/`（1031 files / 1,098,598,466 bytes，原样 robocopy）。
- 脚本：`temp/xl-canvas-migration-20261225/{snapshot,migrate,verify,update-workorders,write-registries,delete-old}.mjs`；映射 `migration-map.json`；日志 `apply.log` / `verify.log` / `update-workorders.log` / `delete.log`。
- 验证：`verify.mjs` after delete → `VERIFY OK`（三章节点/边数、id 唯一、边端点、全部源节点映射、77 个 final、全部资产文件存在、无旧 pid 残留、无坐标重叠）；468 条 workorder openTv 引用全命中；78 份 validate-workorder 通过；ch9_seg33 verify-workorder 通过；`check-skills.mjs` 通过。
- 费用：$0（不生成、不重试；OpenTV totalCostUsd 不重算，原台账 `data/xl/ledger.csv` 不动）。未动正文、分镜、成片、字幕。
