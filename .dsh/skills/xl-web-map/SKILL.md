---
name: xl-web-map
description: 查 web_book_new 的目录文件和接口职责。
version: 2
---

# xl-web-map

> 只读地图：改web_book_new前查。不改文件。

## 接口卡
- **读**：`references/project-map.md`、`references/api.md`
- **写**：无（只读）
- **不做**：不改代码、不发布

## 要点
- 项目根`E:\Project\web_book_new`；写作端`index.html`+`js/app.js`，阅读端`reader.html`+`js/reader.js`，共享`js/markdown.js`、`js/config.js`。
- `server.py`：零依赖HTTP（默认8000）：`GET /api/novel`、`POST /api/novel`、`POST /api/chapter`、`GET /api/info`、`GET /read`。
- `data/novel.json`只存元信息+章节清单；`data/chapters/ch_*.json`存正文；`data/novel.js`由`server.py`生成，**勿手改**。
- 脚本：`scripts/contract-check.mjs`、`scripts/bump-version.mjs`；工具：`tools/insert-chapter.js`、`tools/backup-chapter.js`。
- 影视工具（`tools/build-shotlist.js`、`gen-segment-video.py`、`stitch-segment.py`等）属`xl-*`影视线，不归web维护。

## 下一步
- 改接口→`xl-web-server`；改数据→`xl-web-data`；改页面→`xl-web-editor`/`xl-web-reader`；发布→`xl-web-deploy`；排障→`xl-web-debug`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
