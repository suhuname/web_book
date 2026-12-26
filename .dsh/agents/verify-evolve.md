> 2026-12-26 token 优化：本条从 `AGENTS.md` 原样拆出（未删改）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 验证与自我进化

- **2026-12-27 验收机制起：verify-evolve 不在交付链**。常规交付只到 `flow finish` 回 `done:true` 就结束（verify 已自动 finalize 写 verify.md / ledger / PROGRESS，验收判决看 `temp/xl-flow/<id>/acceptance.json`）；只有失败 / 用户投诉 / 复盘时才进本技能做维护。
- 机械验证器：`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/<id>.json`（flow finish 的 finalize 前自动跑）；结构先行 `validate-workorder.mjs`（schema + route/next 不变量）；两个验证器都按工作单自己的 `params` 判画幅 / 音频策略，任何段通用。native-* 时 `xl-stitch` 另跑 `scripts/audio-qc.mjs`（响度 / 真峰值）。
- 偏差记 `.dsh/skills/xl-verify-evolve/cases/`；状态总览 [`.dsh/skills/_evolution/STATUS.md`](.dsh/skills/_evolution/STATUS.md)；改动记 `_evolution/CHANGELOG.md`。
- 同类偏差 ≥2 次 / 新任务没覆盖 / 用户指出问题 → 做技能复盘提案（before→after + 回归）。低风险措辞/检查项回归通过后可自动落；**改模型/价格策略、加新技能、删硬规则、改正文/分镜，必须先问人**。
- 静态回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`。
