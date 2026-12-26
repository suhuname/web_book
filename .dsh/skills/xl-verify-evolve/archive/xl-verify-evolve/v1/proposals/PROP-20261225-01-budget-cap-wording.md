# PROP-20261225-01 · xl-video-gate 预算口径纠正（已落地 v2）

- 目标技能：`xl-video-gate`（`SKILL.md` 检查清单「预算」行 + `references/gate-checklist.md`）
- 发现于：ch7_seg02 首次试点，u2 重试闸门
- 风险等级：低（只改措辞 / 检查项；模型、价格、时长全未动）
- 状态：**回归通过，已自动落盘 v2**

## 问题

`SKILL.md` 原写「`costUsd + 0.0095 <= hardCapUsd` 且未超 `budgetUsd`」，但工作单 `budgetUsd = 0.0315` 是首次通过的基础计划；同档重试 1 次后的实际 `costUsd = 0.042`（超出 `budgetUsd`，仍 ≤ `hardCapUsd 0.06`）。照原文，符合工单的「同一条最多重试 2 次」会被闸门误拒。

## before → after

`xl-video-gate/SKILL.md`：

```text
- [ ] **预算**：`costUsd + 0.0095 <= hardCapUsd` 且未超 `budgetUsd`；`attemptCount < 3`
```

→

```text
- [ ] **预算**：`costUsd + 0.0095 <= hardCapUsd`；首次尝试不得超 `budgetUsd`；重试（`attemptCount` 1–2 的同档重跑）可在 `hardCapUsd` 内超出 `budgetUsd`；`attemptCount < 3`
```

并追加一句：

```text
- 预算两个数分工：`budgetUsd` = 首次通过的基础计划（3 首帧 + 3 视频）；`hardCapUsd` = 含同档重试的绝对上限。重试只花 `hardCapUsd` 的余量，绝不换档。
```

`xl-video-gate/references/gate-checklist.md` 同步改表第 6 行、新增「两个预算数的分工」三行、加一条重试通过话术。

## 回归证据

- 数值回放：首次 `0.003 + 3×0.0095 = 0.0315 <= budgetUsd 0.0315` → PASS；u2 retry `0.0325 + 0.0095 = 0.042 <= hardCapUsd 0.06` → PASS；反例 `0.051 + 0.0095 = 0.0605 > 0.06` → REJECT；换档 → REJECT（条文未变）。
- 静态：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过
- 全链：`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/ch7_seg02.json` → 通过（见 `data/xl/ch7/seg02/verify.md`）
- 花钱测试：无（$0）
- 旧版存档：`xl-verify-evolve/archive/xl-video-gate/v1/`（改前整目录复制）
- 变更记录：`_evolution/CHANGELOG.md` 2026-12-25 v2 条目
