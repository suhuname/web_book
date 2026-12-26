---
name: xl-old-storage
description: 改 write_book 旧版的存储与数据合并。
version: 2
---

# xl-old-storage

> 只管旧版write_book的localStorage读写、与`data/novel.json`合并/持久化。

## 接口卡
- **读**：`E:\Project\write_book\js\app.js`的`Storage`、`_loadNovelData`、`_mergeSavedWithJson`、`_saveToJsonFile`，`data/novel.json`、`data/novel.js`、`references/storage-notes.md`
- **写**：`E:\Project\write_book\js\app.js`（必要时数据文件）
- **不做**：不改Markdown渲染（→ `xl-old-render`）、不改界面布局（→ `xl-old-ui`）

## 步骤
1. 读`references/storage-notes.md`，认准`Storage`的load/save/export入口。
2. 数据流：localStorage→`_mergeSavedWithJson`→编辑器状态→`_saveToJsonFile`（File System Access API/下载降级）/导出。
3. 最小改动；数据格式必须向后兼容；结构变更须迁移/兼容方案。
4. 改完手测：刷新后内容还在→切章→保存/导出。

## 硬规则
- 旧版数据格式勿破坏性变更；先读`_mergeSavedWithJson`。
- 存储key沿用；改key须迁移。
- 主项目web_book_new不归此（→ `xl-web-data`）。

压缩前全文见 `references/full-original.md`（细节以此为准）。
