---
name: xl-old-render
description: 改 write_book 旧版的 Markdown 渲染。
version: 2
---

# xl-old-render

> 只管旧版write_book的Markdown渲染器（`js/app.js`内`MarkdownRenderer`）；不动界面。

## 接口卡
- **读**：`E:\Project\write_book\js\app.js`的`MarkdownRenderer.render()`、`_inlineMarkdown()`、`references/render-notes.md`
- **写**：`E:\Project\write_book\js\app.js`
- **不做**：不改`Storage`（→ `xl-old-storage`）、不改`App`交互（→ `xl-old-ui`）、不动主项目`js/markdown.js`

## 步骤
1. 读`references/render-notes.md`，确认块级（`render`）或行内（`_inlineMarkdown`）。
2. 最小改动；列边界用例（空内容、特殊字符、嵌套语法、未闭合标记）。
3. 改完手测预览。

## 硬规则
- 旧版`MarkdownRenderer`在`js/app.js`里；主项目共享`js/markdown.js`——两者别混。
- 旧版靠正则→改一条要考虑连带影响；加测试样例到回话里。
- 零依赖。

压缩前全文见 `references/full-original.md`（细节以此为准）。
