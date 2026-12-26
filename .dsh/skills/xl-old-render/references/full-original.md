---
name: xl-old-render
description: 改 write_book 旧版的 Markdown 渲染。
version: 1
---

# xl-old-render

> 只管旧版 write_book 的 Markdown 渲染器（`js/app.js` 内的 `MarkdownRenderer`）；不动界面。

## 接口卡
- **读**：`E:\Project\write_book\js\app.js` 的 `MarkdownRenderer.render()`、`_inlineMarkdown()`、`references/render-notes.md`
- **写**：`E:\Project\write_book\js\app.js`
- **不做**：不改 `Storage`（→ `xl-old-storage`）、不改 `App` 交互（→ `xl-old-ui`）、不动主项目 `js/markdown.js`

## 步骤
1. 读 `references/render-notes.md`，确认是块级（`render`）还是行内（`_inlineMarkdown`）。
2. 最小改动；边界用例先列出来（空内容、特殊字符、嵌套语法、未闭合标记）。
3. 改完逐项手测预览。

## 硬规则
- 旧版 `MarkdownRenderer` 在 `js/app.js` 里；主项目是共享的 `js/markdown.js` —— 两者别混（本技能只管旧版）。
- 旧版靠正则 → 改一条要考虑连带影响；加测试样例到回话里。
- 保持零依赖。
