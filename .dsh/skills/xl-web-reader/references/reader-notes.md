# 阅读端（reader.html + js/reader.js）

## 关键模块
- `ReaderApp`（`js/reader.js`）：主题、章节加载、目录导航、上一章 / 下一章。
- `initTheme` / `applyTheme`（`js/reader.js`）：主题读写（localStorage 的 key 来自 `js/config.js`）。
- `decodeShareData`：从 URL hash 解 base64url 分享数据（分享链接）。
- `window.MarkdownRenderer`（`js/markdown.js`）：Markdown → HTML，阅读端与写作端共用。

## 数据
- 清单：`data/novel.js`（`window.__NOVEL_READY__`，`CHAPTER_MANIFEST`）。
- 正文：直接 fetch `data/chapters/<id>.json`。
- 页面入口：`/read` → `reader.html`（`vercel.json` rewrites；`server.py` 302）。

## 改动注意
- 改 `js/markdown.js` 要两端一起验（写作端预览 + 阅读页）。
- 主题 / 响应式 / 移动端：`css/style.css`；改完不用引外部依赖。
- 分享链接格式兼容：旧 hash 的 base64url 数据仍要能解。
- 改静态资源后 `node scripts/bump-version.mjs`。
- 目录 / 上下章导航依赖 `chapter` 顺序（`data/novel.json` 的 chapters）。
