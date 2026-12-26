---
name: xl-web-editor
description: 改写作端编辑器的章节保存与导出。
version: 1
---

# xl-web-editor

> 只管写作端：`index.html` + `js/app.js`（+ 共享的 `js/markdown.js`、`js/config.js`、`css/style.css` 中写作端部分）。

## 接口卡
- **读**：`index.html`、`js/app.js`、`js/config.js`、`js/markdown.js`、`css/style.css`、`TOOL_CONTRACT.md`、`references/editor-notes.md`
- **写**：写作端相关文件
- **不做**：不改 `server.py` 的契约（要改 → `xl-web-server`）；不改阅读端 `reader.html` / `js/reader.js`（→ `xl-web-reader`）；不动正文

## 步骤
1. 读 `references/editor-notes.md`，定位到 `js/app.js` 的类 / 方法（`Storage`、`App`、`_bindEvents`、`_loadNovelData`、`_mergeSavedWithJson`、`_switchChapter`、`_saveToJsonFile`、`_countWords` 等）。
2. 确认数据流：localStorage → 服务器 API `/api/novel`、`/api/chapter`；离线降级为下载 JSON。
3. 最小改动；保持零依赖 / 无框架 / 纯静态；改静态资源后跑 `node scripts/bump-version.mjs`。
4. 汇报改了哪些文件、怎么手测（编辑器保存 → 本地预览 → 可选部署）。

## 硬规则
- localStorage 数据结构变更必须带迁移 / 兼容方案。
- 保存逻辑改动要同时核对 `data/novel.json` 与 `data/chapters/` 的一致性（见 `xl-web-data`）。
- 共享 `js/markdown.js` 是双端共用，改它要看阅读端是否受影响。
