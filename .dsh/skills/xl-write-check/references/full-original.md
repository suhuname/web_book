---
name: xl-write-check
description: 交稿前验字数格式设定和钩子。
version: 1
---

# xl-write-check

> 只判这一章交稿能不能过：字数、格式、设定、钩子。像验收单，不改稿。

## 接口卡
- **读**：`data/writing/ch{N}_draft.md`（或 `_revise.md`）、`data/writing/ch{N}_brief.md`、`data/outline.md`
- **写**：`data/writing/ch{N}_check.md`（pass / fail 清单 + 证据）
- **不做**：不改正文；不判影视片段；不审技能本身（那是 `xl-verify-evolve`）

## 硬项（全过才 pass）
1. **字数**：中文字 ≥ 2000（`[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]`）。
2. **格式**：对话双引号 `""`；不用 `「」` 当引号（作品名除外）；对话归属写具体姓名，无「他说 / 她说 / 他问 / 她问」；禁 ```；`---` 分隔；不用 `> 引用`。
3. **白描**：对话前后有动作 / 神态 / 停顿 / 环境感官，不是干对白。
4. **设定**：人物性格、关系、时间线、地点与 `data/outline.md` / brief 一致。
5. **收尾**：不是总结句；自然停在画面，或留钩子。
6. brief 里列的其他要求。

## 步骤
1. 跑字数命令（见 `references/checklist.md`），并 grep「他说 / 她说」等命中逐条看是否在引号内转述。
2. 逐项对照 checklist，抽 3 段对话验白描与归属。
3. 写 `data/writing/ch{N}_check.md`：每项 pass / fail + 证据位置；有 fail → 回 `xl-write-draft` 或 `xl-write-revise`。
4. 全过 → next `xl-write-sync`。
