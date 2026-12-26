# 旧版 write_book 存储笔记

## 入口（`E:\Project\write_book\js\app.js`）
- `Storage`（~15–51）：localStorage 读写 + 导出备份。
- `_loadNovelData()`（~366–400）：从 `window.__NOVEL_DATA__`（`data/novel.js`）加载；再合并 localStorage。
- `_mergeSavedWithJson()`（~407–460）：localStorage 编辑内容与 JSON 原始数据的合并逻辑。
- `_saveToJsonFile()`（~847–919）：File System Access API 保存到 `novel.json`；不支持则降级为下载。
- `_countWords()`（~934–941）：中英文混合字数。

## 数据流
1. 页面加载 → `data/novel.js` 注入 `window.__NOVEL_DATA__`。
2. `_loadNovelData` → `_mergeSavedWithJson`：localStorage 里未保存的编辑优先。
3. 自动保存 → localStorage；手动保存 → `_saveToJsonFile` 写 `data/novel.json`（或下载）。
4. 导出：把当前数据导出为 JSON 文件。

## 排障 / 约束
- 编辑内容丢失：先看 `Storage.load()` → `_mergeSavedWithJson()` → localStorage 是否被清空 / 超限。
- 保存到文件失败：File System Access API 权限 / 兼容 → 看 `_saveToJsonFile()` 的降级分支。
- 页面卡在「加载中」：`novel.js` / `window.__NOVEL_DATA__` 是否为空。
- 字数不准：`_countWords()` 的中英混排、标点处理。
- 改 localStorage 结构 → 必须给旧数据迁移 / 兼容方案；改存储 key 同。
- 纯前端、无框架、无构建。
