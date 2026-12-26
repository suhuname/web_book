---
name: xl-write-log
description: 记一章写作用的字数决定和伏笔。
version: 2
---

# xl-write-log

> 只记写作记忆：本章的字数、剧情决定、下一章铺垫、注意事项。不改正文。

## 接口卡
- **读**：`data/chapters/ch_N.json`、`data/writing/ch{N}_brief.md`/`_check.md`、`memory/INDEX.md`
- **写**：`memory/YYYY-MM-DD-NNN-<slug>.md`；`memory/INDEX.md` 追加一行
- **不做**：不改正文、大纲、不替代 `xl-verify-evolve` 审技能

## 步骤
1. 读 `memory/INDEX.md`，找旧记录。
2. 写 `memory/YYYY-MM-DD-NNN-<slug>.md`：标题/日期/章节/字数统计（前→后）/剧情摘要/关键决策/下一章铺垫/注意事项。
3. `memory/INDEX.md` 表末尾追加一行（编号/标题/标签/模块/摘要）。
4. 重复写作偏差 → 交 `xl-verify-evolve` 记 case，本技能不改规则。

## 硬规则
- 一条记忆只写一件可复用的事，带证据路径。
- 旧记录（2026-07 至 2026-10）已迁至 `memory/`，查 INDEX。
- 模板见 `references/log-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
