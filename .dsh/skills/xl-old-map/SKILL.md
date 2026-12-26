---
name: xl-old-map
description: 查旧写书工具 write_book 的目录与模块。
version: 2
---

# xl-old-map

> 只读地图：**旧版**纯前端写书工具`E:\Project\write_book`（非主项目`web_book_new`）。不改文件。

## 接口卡
- **读**：`references/project-map.md`
- **写**：无（只读）
- **不做**：不改代码、不发布

## 要点
- 项目根`E:\Project\write_book`；旧版13章数据、非git仓、2026-07后基本没动。
- `index.html`+`css/style.css`+`js/app.js`（970行，`Storage`/`MarkdownRenderer`/`App`）+ `data/novel.json`+`data/novel.js`。
- 主要靠localStorage自动保存；导出/保存到`novel.json`走File System Access API或降级下载。
- 和主项目`web_book_new`两套代码：改主站用`xl-web-*`，别混。

## 下一步
- 存储/数据合并→`xl-old-storage`；Markdown渲染→`xl-old-render`；界面/快捷键/导出→`xl-old-ui`；排障→`xl-old-debug`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
