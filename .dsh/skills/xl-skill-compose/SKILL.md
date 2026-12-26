---
name: xl-skill-compose
description: 按任务编排 xl 小技能的顺序与交接。
version: 8
---

# xl-skill-compose

> 只做一件事：读任务和当前工作单，选要加载的 `xl-*` 小技能队列并写清交接。只排不做，不是执行大总管。

## 接口卡
- **读**：`.dsh/agents/skill-index.md` 索引、`_recipes/`、`workorder`（`stage` / `next` / `route` / `checks` / `blockedReason` / `params.audioPolicy` / `bridges`）、目标文件
- **写**：`workorder.route[]`、`workorder.next`、`source.composeFile`、`data/xl/ch{N}/seg{SS}/compose.md`、`updatedAt`
- **不做**：不执行队里技能、不写业务字段 / 成本 / checks、不调模型、不绕过 gate 或替用户确认预算；不发明技能名。

## 步骤
1. **认目标 / 状态**：判「新段 / 从断点继续 / 单条重做 / 只换字幕 / 加音频或接缝 / 阻塞恢复」；读 `stage` / `next` / `checks` / `blockedReason`。已完成未变不重排。
2. **选最小链**：用 `references/compose-spec.md` 的链；按任务插可选分支（`native-*` 对白 / 内心独白 → `xl-dialogue-voice`，环境音 → `xl-ambient-sound`，接缝 → `xl-clip-bridge`）。**新段默认 `subtitle-only` 也在 prompts / unit-plan 里写人物说话声 + 音效（无背景音乐；v5 旁白只上字幕、不写提示词、不念）**，不因此额外排音频技能，不因存在就全加载，无收费授权不排进可执行队首；`xl-verify-evolve` 横向不强制每步。
3. **排依赖**：顺序 `beats → prompts → unit-plan → firstframe → video-gate → happywan → clip-review → stitch → production-log → verify-evolve`；可选：声音设计 `unit-plan` 后、`firstframe` 前；声音验声 `happywan` 后、`clip-review` 前；接缝计划 `firstframe` 前，验收 `clip-review` 后、`stitch` 前。花钱步必有前级 gate。
4. **写计划**：队列写 `workorder.route`，`next` 只放队首，`source.composeFile` 指向 `compose.md`；`compose.md` 写目标、现状、队列、跳过技能及原因、阻塞项。`route` 允许同一技能出现两次。
5. **交棒**：一次只加载 `next[0]`。完成后用 `scripts/route-step.mjs`（`--done <本技能> --next <默认下一步>`）弹队首；`--next` 偏离重排、`--stop` 阻塞清队。目标变了、reject、阻塞解除、要插可选分支时，重载本技能，读 `stage` / `checks` / `next`，重写 `route`。队列为空 → `next=[]` 并报告已完成或阻塞，不硬塞下一步。
6. **受阻就停**：`blockedReason` 未解除、预算 / 重试额度未确认、缺关键产物 → `route=[]`、`next=[]`，`compose.md` 写等谁 / 什么。descriptor 或 gate 没过不排 `xl-happywan`。

## 硬规则
- 只编排；不执行、不生成、不改业务字段 / 预算 / `stage` / `checks`。
- `route` 只用登记过的 `xl-*` 技能名；`next` 只能指向队首。
- `route` 是唯一队列：`next` 必须 = `[route[0]]`（空则 `[]`）。非 compose 只按 `scripts/route-step.mjs` 推进队首，不写整条 route；无/空 route 旧工作单按技能默认 next 走。
- 上游 gate 未绿 / 预算未确认不排花钱步骤。

压缩前全文见 `references/full-original.md`（细节以此为准）。
