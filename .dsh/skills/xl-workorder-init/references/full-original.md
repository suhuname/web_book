---
name: xl-workorder-init
description: 新建一段15秒影视工作单。
version: 1
---

# xl-workorder-init

> 只做一件事：为「第 N 章 · 第 SS 段」建一张合法的空白工作单，让后续小技能有单可读。

## 接口卡
- **读**：`data/chapters/ch_{N}.json`（须存在）、`_shared/workorder.schema.json`、`data/workorders/`（查重）
- **写**：`data/workorders/ch{N}_seg{SS}.json`：`stage="init"`、`next=["xl-storyboard-beats"]`、空 `units/frames/clips/attempts/checks`、`costUsd/budgetUsd/hardCapUsd=0`、默认 `params`
- **不做**：不写 beats / 提示词 / 单元 / 预算；不覆盖已有工作单；不调模型、不花钱

## 步骤
1. **判重**：确认 `data/chapters/ch_{N}.json` 存在、`data/workorders/ch{N}_seg{SS}.json` 不存在；已有就停，问用户（不覆盖）。
2. **建单**：跑 `node .dsh/skills/xl-workorder-init/scripts/new-workorder.mjs --chapter N --segment SS --title "片段名"`；可选 `--aspect 16:9|9:16|1:1`（默认 16:9）。
3. **回读核对**：`schemaVersion=1`、`id=ch{N}_seg{SS}`、`stage="init"`、`next=["xl-storyboard-beats"]`、`params.audioPolicy="subtitle-only"`、`units=[]`、`costUsd=0`。
4. **交棒**：交给 `xl-storyboard-beats`；要排整条路线时改由 `xl-skill-compose` 起头。

## 硬规则
- 同 id 工作单已存在 → 脚本非 0 退出；不覆盖、不 `--force`。
- 新建的是空壳：不得预填剧情、台词、预算、首帧；预算由 `xl-unit-plan` 填。
- 默认档写死 HappyWan Lite / 480p / 5s / maxRetriesPerUnit=2；换档先问用户。
- 字段口径、参数、退出码见 `references/init-spec.md`。
