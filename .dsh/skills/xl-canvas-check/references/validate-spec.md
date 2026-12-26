# 画布预检（xl-canvas-check）

## 工具
`opentv_validate_canvas(projectId, canvasId?, nodeIds?, checkModels?)`

返回（server/mcp/canvas-validate.ts）：
```
{ errorCount, warningCount, issues[], executionLevels: string[][], … }
```
- `issues[]`：每条有 severity（error / warning）、节点、message 等——**原样转述**。
- `executionLevels`：拓扑层级（先跑谁后跑谁）；有环时会是空 / 有 error。
- `checkModels: true` 时核绑定模型的可用性 / 输入契约。
- 没传 `nodeIds` 可能校验整张画布；要跑哪几个就传哪几个。

## 步骤
1. `opentv_get_canvas` → 拿节点与 revision。
2. `opentv_validate_canvas(projectId, canvasId, nodeIds, checkModels:true)`。
3. `errorCount > 0` → **停**；把 issues 全列给用户 / 上游，修完重验。
4. `warningCount > 0` → 写进报告，判断是否影响本次。
5. 写 `data/xl/<workorder-id>/canvas-check.md`（或 `data/xl/ch{N}/seg{SS}/canvas-check.md`）：通过 / 不通过 + error/warning 原文 + revision。
6. 通过后交 `xl-canvas-run`；花钱授权仍要 `xl-video-gate`。

## 和别的技能
- `xl-video-gate` = 预算 / 授权 / 规则闸门；`xl-canvas-check` = 画布机械预检；两个都要过。
- 参考图/资产接线专项审计 → 全局 `canvas-asset-wiring-auditor` 技能（不重抄 checklist）。
