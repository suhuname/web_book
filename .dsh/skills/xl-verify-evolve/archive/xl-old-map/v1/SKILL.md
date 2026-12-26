---
name: xl-old-map
description: 查旧写书工具 write_book 的目录与模块。
version: 1
---

# xl-old-map

> 只读地图：这是**旧版**纯前端写书工具 `E:\Project\write_book`（不是主项目 web_book_new）。不改任何文件。

## 接口卡
- **读**：`references/project-map.md`
- **写**：无（只读）
- **不做**：不改代码、不发布

## 要点
- 项目根 `E:\Project\write_book`；旧版、13 章数据、不是 git 仓、2026-07 后基本没动。
- `index.html` + `css/style.css` + `js/app.js`（~970 行，`Storage` / `MarkdownRenderer`（旧） / `App`）+ `data/novel.json` + `data/novel.js`。
- 主要靠 localStorage 自动保存；导出 / 保存到 `novel.json` 走 File System Access API 或降级下载。
- 和主项目 `web_book_new` 是两套代码：改主站用 `xl-web-*`，不要混。

## 下一步
- 存储 / 数据合并 → `xl-old-storage`；Markdown 渲染 → `xl-old-render`；界面 / 快捷键 / 导出 → `xl-old-ui`；排障 → `xl-old-debug`。
