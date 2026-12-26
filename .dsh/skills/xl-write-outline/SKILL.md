---
name: xl-write-outline
description: 改大纲剧情或人设，先给方案再落盘。
version: 2
---

# xl-write-outline

> 只改 `data/outline.md` 大纲、剧情、人物设定：先方案、用户确认才动文件。

## 接口卡
- **读**：`data/outline.md`、`data/chapters/` 相关章、`data/writing/ch{N}_brief.md`
- **写**：用户确认后的 `data/outline.md`
- **不做**：不写正文、不改章节 JSON、不动分镜和影视工作单

## 步骤
1. 读用户原话与大纲对应段，列「改哪条、为什么」。
2. 出 before→after 方案：标受影响章节号、人物关系、时间线、伏笔。
3. 用户明确同意后才改 `data/outline.md`；列 changed files。
4. 接 `xl-write-brief` 重出需求单（旧 brief 作废重写）。

## 硬规则
- 新增章节、改剧情、调人设、调大纲：**先方案→用户确认→落盘**；禁止写正文。
- 改大纲检查章节号/幕范围；两既有章间插新章，走 `xl-write-insert`。
- 结构、编号见 `references/outline-spec.md`；设定见 `xl-write-brief/references/setting.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
