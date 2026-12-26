---
name: xl-old-storage
description: 改 write_book 旧版的存储与数据合并。
version: 1
---

# xl-old-storage

> 只管旧版 write_book 的 localStorage 读写、与 `data/novel.json` 的合并 / 持久化。

## 接口卡
- **读**：`E:\Project\write_book\js\app.js` 的 `Storage`、`_loadNovelData`、`_mergeSavedWithJson`、`_saveToJsonFile`，`data/novel.json`、`data/novel.js`、`references/storage-notes.md`
- **写**：`E:\Project\write_book\js\app.js`（及必要时数据文件）
- **不做**：不改 Markdown 渲染（→ `xl-old-render`）、不改界面布局（→ `xl-old-ui`）

## 步骤
1. 读 `references/storage-notes.md`，认准 `Storage` 的 load / save / export 三个入口。
2. 明确数据流：localStorage → `_mergeSavedWithJson` → 编辑器状态 → `_saveToJsonFile`（File System Access API / 下载降级）/ 导出。
3. 最小改动；数据格式必须向后兼容；结构变了要给迁移 / 兼容方案。
4. 改完手测：刷新后内容还在 → 切章 → 保存 / 导出。

## 硬规则
- 旧版数据格式不得破坏性变更；先读 `_mergeSavedWithJson` 再改。
- 存储 key 沿用；要改 key 必须做迁移。
- 主项目 web_book_new 不归这里（→ `xl-web-data`）。
