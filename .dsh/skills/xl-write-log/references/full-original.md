---
name: xl-write-log
description: 记一章写作用的字数决定和伏笔。
version: 1
---

# xl-write-log

> 只记写作记忆：这一章的字数、剧情决定、下一章铺垫、注意事项。不改正文。

## 接口卡
- **读**：`data/chapters/ch_N.json`、`data/writing/ch{N}_brief.md` / `_check.md`、`memory/INDEX.md`
- **写**：`memory/YYYY-MM-DD-NNN-<slug>.md` + 在 `memory/INDEX.md` 追加一行
- **不做**：不改正文、不改大纲、不替代 `xl-verify-evolve` 审技能

## 步骤
1. 读 `memory/INDEX.md`，按主题找相关旧记录。
2. 写一条 `memory/YYYY-MM-DD-NNN-<slug>.md`：标题 / 日期 / 章节 / 字数统计（前→后）/ 剧情摘要 / 关键决策 / 下一章铺垫 / 注意事项。
3. 在 `memory/INDEX.md` 的表末尾追加一行（编号、标题、标签、模块、摘要）。
4. 有重复出现的写作偏差 → 交 `xl-verify-evolve` 记 case，不在本技能里改规则。

## 硬规则
- 一条记忆只写一件可复用的事，带证据路径。
- 旧记录（2026-07 至 2026-10）已迁到本技能的 `memory/`，直接查 INDEX。
- 模板与约定见 `references/log-spec.md`。
