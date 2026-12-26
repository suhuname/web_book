---
name: xl-canvas-check
description: 跑前核画布接线、模型和素材。
version: 2
---

# xl-canvas-check

> 跑前机械预检：接线、模型、素材；不是花钱闸门。

## 接口卡
- **读**：`opentv_get_canvas`、`opentv_validate_canvas`
- **写**：`data/xl/<workorder-id>/canvas-check.md` 或 `data/xl/ch{N}/seg{SS}/canvas-check.md`
- **不做**：不改画布、不替代 `xl-video-gate`

## 步骤
1. `opentv_get_canvas` 拿 revision 与 `nodeIds`。
2. `opentv_validate_canvas(projectId, canvasId, nodeIds, checkModels: true)` → 读 `errorCount` / `warningCount` / `issues` / `executionLevels`。
3. 有 error → 停并逐条报 issue（node + message）；warning 记入报告；全绿交 `xl-canvas-run`。
4. 参考图接线 / 资产缺失专项审计 → 用全局 `canvas-asset-wiring-auditor` 的 checklist，不重抄。
5. 写报告文件，结果回给上游。

## 硬规则
- 机械预检 ≠ 花钱闸门：两个都要过。
- 以 tool 实际返回为准；issues 原样带出，不自己编。
- 校验细节见 `references/validate-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
