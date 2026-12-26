---
name: xl-skill-compose
description: 按任务编排 xl 小技能的顺序与交接。
version: 3
---

# xl-skill-compose

> 只做一件事：读任务和当前工作单，选出接下来要加载的 `xl-*` 小技能队列并写清交接。只排不做，不是执行大总管。

## 接口卡
- **读**：`AGENTS.md` 索引、`_recipes/`、`workorder`（`stage` / `next` / `route` / `checks` / `blockedReason` / `params.audioPolicy` / `bridges`）、目标文件
- **写**：`workorder.route[]`、`workorder.next`、`source.composeFile`、`data/xl/ch{N}/seg{SS}/compose.md`、`updatedAt`
- **不做**：不执行队里技能、不写业务字段 / 成本 / checks、不调模型、不绕过 gate 或替用户确认预算；不发明技能名。

## 步骤
1. **认目标 / 状态**：判断是「新段 / 从断点继续 / 单条重做 / 只换字幕 / 加音频或接缝 / 阻塞恢复」；读 `stage` / `next` / `checks` / `blockedReason`。已完成且没变的不重排。
2. **选最小链**：用 `references/compose-spec.md` 的基础链；只按任务插需要的可选分支（`native-*` 对白 / 内心独白 → `xl-dialogue-voice`，环境音设计 → `xl-ambient-sound`，接缝 → `xl-clip-bridge`）。**新段默认 `subtitle-only` 也要在 prompts / unit-plan 的提示词里写人物说话声 + 音效（无背景音乐）**，不因此额外排音频技能；不因为存在就全加载；无收费授权的步骤不排进可执行队首。
3. **排依赖**：基础顺序 `beats → prompts → unit-plan → firstframe → video-gate → happywan → clip-review → stitch → production-log → verify-evolve`。可选：声音设计在 `unit-plan` 后、`firstframe` 前；声音验声在 `happywan` 后、`clip-review` 前；接缝计划在 `firstframe` 前、接缝验收在 `clip-review` 后、`stitch` 前。花钱步必有前级 gate。
4. **写计划**：把队列写 `workorder.route`，`next` 只放队首，`source.composeFile` 指向 `compose.md`；`compose.md` 写目标、当前状态、队列、跳过哪些技能和原因、阻塞项。`route` 允许同一技能出现两次（如声音设计→验声）。
5. **交棒**：一次只加载 `next[0]`。执行它的技能完成后用 `scripts/route-step.mjs` 弹队首（`--next` 偏离重排 / `--stop` 阻塞清队）；目标变了、reject、阻塞解除、要插可选分支时，重新加载本技能重读 `stage` / `checks` / `next` 重写整个 `route`。所有队列为空 → `next=[]` 并报告已完成或阻塞，不硬塞下一步。
6. **受阻就停**：`blockedReason` 未解除、预算 / 重试额度未确认、缺关键产物时，`route=[]`、`next=[]`，在 `compose.md` 写等谁 / 什么。descriptor 或 gate 没过时不排 `xl-happywan`。

## 硬规则
- 只编排；不执行、不生成、不改业务字段 / 预算 / `stage` / `checks`。
- 默认最短链，可选技能按触发条件加；`xl-verify-evolve` 横向不强制每步。
- `route` 只用登记过的 `xl-*` 技能名；`next` 只能指向队首。
- `route` 是唯一队列：`next` 必须 = `[route[0]]`（空则 `[]`）。非 compose 技能只按 `scripts/route-step.mjs` 推进队首，不写整条 route；`route` 为空 / 没有 route 的旧工作单按技能默认 next 走。
- 上游 gate 未绿 / 预算未确认不排花钱步骤；阻塞时 `route=[]`，不硬编下一步。
- 组合规则 / 常用链 / 例子 / `route-step` 用法见 `references/compose-spec.md`。
