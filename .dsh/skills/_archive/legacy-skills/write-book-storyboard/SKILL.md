---
name: write-book-storyboard
description: 【旧版只读导航】拆片已迁到 xl-storyboard-beats / xl-storyboard-prompts
version: 1
deprecated: true
---

# ⚠️ 旧版只读导航 · write-book-storyboard

> 2026-12-25 起，「15 秒分镜」拆成两个项目级小技能。本文件**不再是工作流入口**；原文只读归档在
> [`references/legacy-SKILL.md`](references/legacy-SKILL.md)。旧 `references/` 与 `memory/` 仅作历史资料。

## 新入口（按需加载）

| 要做的事 | 技能 |
|---|---|
| 章节正文 → 15 秒片段总表 + 视觉基调 | [`.dsh/skills/xl-storyboard-beats/SKILL.md`](../xl-storyboard-beats/SKILL.md) |
| 每段 15 秒提示词 + 台词表 + 校验 | [`.dsh/skills/xl-storyboard-prompts/SKILL.md`](../xl-storyboard-prompts/SKILL.md) |

之后按工作单 `next` 走：`xl-unit-plan → xl-firstframe → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`。
总索引在项目根 [`AGENTS.md`](../../../AGENTS.md)；跨技能契约在 [`.dsh/skills/_shared/workorder.md`](../_shared/workorder.md)。

## 注意

- 旧文里「15 秒一条整段出片 / 台词必须模型原声」的口径已被新方案替代：**默认 HappyWan Lite 480P，5 秒/条 × 3，画面 + 后期字幕**；价格铁律见 `AGENTS.md`。
- `data/storyboard_ch1..7.md` 是旧路线已验收的分镜，**只读上游**；新流程写 `data/xl/`，不改它们。
