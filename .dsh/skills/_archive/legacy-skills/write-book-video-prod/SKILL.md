---
name: write-book-video-prod
description: 【旧版只读导航】出片制片已迁到 xl-* 小技能
version: 1
deprecated: true
---

# ⚠️ 旧版只读导航 · write-book-video-prod

> 2026-12-25 起，原「大总管」出片制片拆成项目级小技能。本文件**不再是工作流入口**；原文只读归档在
> [`references/legacy-SKILL.md`](references/legacy-SKILL.md)。旧 `references/`、`memory/` 仅作历史资料，
> 其中 MiniMax H3 / 768p / 整段 15 秒的默认参数**已失效**，不得照旧执行。

## 新入口（一个技能只做一步，按需加载）

| 原功能块 | 现在 |
|---|---|
| 15 秒 → 3×5 秒单元（镜头、动作、台词、预算） | [`xl-unit-plan`](../xl-unit-plan/SKILL.md) |
| 给 5 秒单元做首帧、锁脸锁服装 | [`xl-firstframe`](../xl-firstframe/SKILL.md) |
| 花钱前核首帧、素材、预算 | [`xl-video-gate`](../xl-video-gate/SKILL.md) |
| HappyWan Lite 480P 生 5 秒片段 | [`xl-happywan`](../xl-happywan/SKILL.md) |
| 验收 5 秒片段 | [`xl-clip-review`](../xl-clip-review/SKILL.md) |
| 3×5 秒拼 15 秒、烧字幕 | [`xl-stitch`](../xl-stitch/SKILL.md) |
| 记进度、成本、失败、下一步 | [`xl-production-log`](../xl-production-log/SKILL.md) |
| 验产出、追偏差、改技能留回归 | [`xl-verify-evolve`](../xl-verify-evolve/SKILL.md) |

## 当前铁律（摘要）

- 视频只默认 **HappyWan Lite / 480P / 5 秒 / `$0.0095` 一条**；15 秒 = 3 条 = **`$0.0285`**；不静默升级 H3、768p、官方 MiniMax。
- 同一条最多重试 2 次；失败停手报告；花钱前必过 `xl-video-gate`。
- 默认**画面 + 后期字幕**（HappyWan Lite 不保证对白原声）；台词保留在字幕表。
- 工作单是唯一总线：`data/workorders/ch7_seg02.json`；契约见 [`_shared/workorder.md`](../_shared/workorder.md)。
- 总索引见项目根 [`AGENTS.md`](../../../AGENTS.md)，常见组合见 [`_recipes/`](../_recipes/)。
