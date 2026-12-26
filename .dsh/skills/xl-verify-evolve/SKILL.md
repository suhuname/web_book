---
name: xl-verify-evolve
description: 验产出、追偏差、改技能并留回归。
version: 15
---

# xl-verify-evolve

> **2026-12-27 起不在交付链**：verify 通过 → `flow finish` 已自动 finalize。本技能只在**失败 / 用户投诉 / 复盘**时做维护：追偏差、记案例、改技能、留回归。验收判决只认 `flow finish` 的 acceptance.json。

## 接口卡
- **读**：workorder、`temp/xl-flow/<id>/acceptance.json`、`verify.md`、`data/xl/ledger.csv`
- **写**：`xl-verify-evolve/cases/CASE-*.md`、`proposals/PROP-*.md`、`_evolution/STATUS.md`、`_evolution/CHANGELOG.md`、`archive/...`（维护任务才写）
- **不做**：不重复验收已通过的单；不手写 verify.md / ledger / PROGRESS / costAudit（finalize 机械生成）；不改价格/模型

## 什么时候用
- 用户投诉或机器/模型判 fail 后复盘：看 `acceptance.json` 的 `blockers[]`（带 action）与 `items[]` 证据。
- 同类偏差 ≥2 次 / 新任务没覆盖 / 用户指出问题 → 写提案 before→after + 回归。
- 改模型/价格策略、加新技能、删硬规则、改正文/分镜 → 必须先问人。

## 步骤
1. 读 `acceptance.json` / `verify.md` 定位：哪一项 fail、哪个 code、对应哪个 skill。
2. case 记 `xl-verify-evolve/cases/CASE-YYYYMMDD-<id>.md`（偏差、证据、是否影响成片）。
3. 提案：定位具体技能段落，写 before→after（改哪句/加哪条检查/改哪个 reference）。
4. 改前回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`；用已归档产物 dry-run 回放。
5. 低风险（措辞/检查项/示例）回归通过后可自动落：version+1、CHANGELOG、旧版存 `archive/<skill>/v{n}/`；STATUS 版本表同步。
6. 机械验证器仍可单独跑：`validate-workorder.mjs <wo>` / `verify-workorder.mjs <wo>`（`flow finish` 已在 finalize 前自动调）。

## 硬规则
- **交付链到 `done:true` 就结束**：不再做「经验补写 / 提案 / 进化」的额外回合。
- 不重审旧 verified 成片；不伪造人工听审。
- 细节见 `references/verify-spec.md`；旧版全文 `references/full-original.md`。