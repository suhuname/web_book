---
name: xl-write-draft
description: 按已确认的需求单写章节正文。
version: 1
---

# xl-write-draft

> 只做一件事：照已确认的 `data/writing/ch{N}_brief.md` 写本章正文草稿。

## 接口卡
- **读**：`data/writing/ch{N}_brief.md`（必须已获用户确认）、`data/outline.md`、`data/chapters/` 前一章、`references/style.md`
- **写**：`data/writing/ch{N}_draft.md`（正文草稿，纯正文，不带 JSON 包装）
- **不做**：不改大纲、不改 `data/chapters/`、不写 novel.json / novel.js（交 xl-write-check → xl-write-sync）

## 步骤
1. 确认 brief 已获用户确认；没确认 → 回 `xl-write-brief`。
2. 按 brief 写全文，**每章 ≥2000 中文字**（`[\u4e00-\u9fff]` 计数）。
3. 结构：开篇场景 → 发展（冲突/情感推进）→ 高潮（转折）→ 收尾；收尾按 brief 的钩子，**不加总结句**。
4. 文风照 `references/style.md`：对话用双引号 `""`、单独成行、归属写具体姓名（禁「他说 / 她说」）、对话＋白描 四补、作品名用「」、`---` 分隔场景、禁 ```。
5. 存 `data/writing/ch{N}_draft.md` → 交 `xl-write-check`。

## 硬规则
- 字数 ≥ 2000 中文字；不够不许交。
- 不写总结句 / 点题句；结尾只用剧情本身的画面、动作、对话或钩子停住。
- 人物、时间线、设定以 `data/outline.md` 与 brief 为准，不得自创冲突设定。
- 不写 `> 引用`；`---` 作场景分隔；`***` 同义；禁 ``` 代码块。
