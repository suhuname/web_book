---
name: xl-canvas-check
description: 跑前核画布接线、模型和素材。
version: 1
---

# xl-canvas-check

> 跑前的机械预检：接线、模型、素材能不能支撑这次执行。不是花钱闸门。

## 接口卡
- **读**：`opentv_get_canvas`、`opentv_validate_canvas` 的返回
- **写**：`data/xl/<workorder-id>/canvas-check.md` 或 `data/xl/ch{N}/seg{SS}/canvas-check.md`
- **不做**：不改画布、不替代 `xl-video-gate`（预算 / 授权仍要它过）

## 步骤
1. `opentv_get_canvas` 拿 revision 与要跑的 `nodeIds`。
2. `opentv_validate_canvas(projectId, canvasId, nodeIds, checkModels: true)` → 读 `errorCount` / `warningCount` / `issues` / `executionLevels`。
3. 有 error → 停，逐条报 issue（node + message）；warning 记进报告；全绿才交 `xl-canvas-run`。
4. 需要参考图接线 / 资产缺失的专门审计 → 用全局 `canvas-asset-wiring-auditor` 的 checklist，不重抄。
5. 写报告文件，把结果回给上游。

## 硬规则
- 机械预检 ≠ 花钱闸门：两个都要过。
- 结果以 tool 实际返回为准；issues 原样带出来，不自己编。
- 校验细节见 `references/validate-spec.md`。
