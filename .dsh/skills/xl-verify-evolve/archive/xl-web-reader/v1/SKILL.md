---
name: xl-web-reader
description: 改阅读端的主题目录分享与渲染。
version: 1
---

# xl-web-reader

> 只管阅读端：`reader.html` + `js/reader.js`（+ 共享的 `js/markdown.js`、`js/config.js`、`css/style.css` 中阅读端部分）。

## 接口卡
- **读**：`reader.html`、`js/reader.js`、`js/markdown.js`、`js/config.js`、`css/style.css`、`references/reader-notes.md`
- **写**：阅读端相关文件
- **不做**：不改 `server.py` 契约（→ `xl-web-server`）；不改写作端 `index.html` / `js/app.js`（→ `xl-web-editor`）；不动正文

## 步骤
1. 读 `references/reader-notes.md`，定位 `ReaderApp`：`initTheme` / `applyTheme`、目录导航、上一章 / 下一章、章节加载、`decodeShareData`、分享标题。
2. 改渲染走共享 `window.MarkdownRenderer`（`js/markdown.js`），不要在 reader 里复制渲染器。
3. 最小改动；保持零依赖 / 纯静态；改静态资源后跑 `node scripts/bump-version.mjs`。
4. 改分享逻辑要兼容旧 hash（`decodeShareData` 的 base64url 数据格式）。

## 硬规则
- 阅读端渲染与写作端共用 `js/markdown.js` —— 改它要两端一起验。
- 主题 token / 样式沿用现有 css，别引入外部依赖。
- 阅读页数据：`data/novel.js` 清单 + 直 fetch `data/chapters/<id>.json`。
