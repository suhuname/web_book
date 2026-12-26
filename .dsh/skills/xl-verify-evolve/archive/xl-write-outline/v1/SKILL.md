---
name: xl-write-outline
description: 改大纲剧情或人设，先给方案再落盘。
version: 1
---

# xl-write-outline

> 只改 `data/outline.md` 的大纲、剧情、人物设定：先给方案、用户确认，才动文件。

## 接口卡
- **读**：`data/outline.md`、`data/chapters/` 相关章、`data/writing/ch{N}_brief.md`
- **写**：用户确认后的 `data/outline.md`
- **不做**：不写正文、不改章节 JSON、不动分镜和影视工作单

## 步骤
1. 读用户需求原话与当前大纲对应段落，列出「改哪条、为什么」。
2. 出方案：before → after，标出受影响的章节号、人物关系、时间线、伏笔。
3. **用户明确同意后**才改 `data/outline.md`；改完列 changed files。
4. 接 `xl-write-brief` 重新出本章需求单（旧 brief 作废重写）。

## 硬规则
- 任何新增章节、改剧情、调人设、调大纲：**先方案 → 用户确认 → 再落盘**；禁止直接写正文。
- 改大纲要同步检查章节号 / 幕范围；在两个既有章之间插新章，一律走 `xl-write-insert`。
- 大纲结构、章节编号规则见 `references/outline-spec.md`；设定速查见 `xl-write-brief/references/setting.md`。
