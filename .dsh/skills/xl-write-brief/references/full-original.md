---
name: xl-write-brief
description: 写章节前读大纲前文，出本章需求单。
version: 1
---

# xl-write-brief

> 只做写作前的需求收口：读大纲、前文、设定 → 出本章需求单 → 用户确认。不写正文。

## 接口卡
- **读**：`data/outline.md`、`data/chapters/`（前一章/相关章）、`references/setting.md`、`references/progress.md`
- **写**：`data/writing/ch{N}_brief.md`（本章需求单）
- **不做**：不改大纲、不写正文、不动 `data/chapters/` 任何文件

## 步骤
1. 读 `data/outline.md` 里目标章的大纲：第几幕、前后章、剧情节点。
2. 读前一章 `data/chapters/ch_{N-1}.json` 的 `content`，找出上一章结尾的钩子；相关人物设定查 `references/setting.md`（或直接查 `data/outline.md` 的人物设定）。
3. 写 `data/writing/ch{N}_brief.md`：
   - 目标：第 N 章、标题、用户要求原话；
   - 本章剧情点：开篇 / 发展 / 高潮 / 收尾；
   - 出场人物、关系、时间线、地点、核心道具；
   - 承接的上一章钩子 + 本章结尾钩子；
   - 字数 ≥ 2000 中文字；文风见 `xl-write-draft/references/style.md`。
4. 和旧设定冲突、或拿不准的地方单独列「待用户定」；**用户明确确认需求单后**才进 `xl-write-draft`。
5. 要改大纲/剧情/人设 → 转 `xl-write-outline`；要插新章 → 转 `xl-write-insert`。

## 硬规则
- 先出需求单，用户确认后再写正文——禁止直接开写。
- 需求单不写正文；字数、钩子、禁止项（不写总结句）不能漏。
- `references/progress.md` 是 2026-10-08 的 39 章快照，只作参考；当前进度以 `data/chapters/` 为准。
