# 数据同步规范（xl-write-sync）

## 数据形状
- `data/chapters/ch_N.json`：`{ "id": "ch_N", "title": "第N章 …", "summary": "…", "content": "正文 Markdown" }`
- `data/novel.json`：`{ "book": {title,author,genre,description,createdAt}, "chapters": [{id,title,summary}] }`（**不含正文**）
- `data/novel.js`：server.py `_save_novel()` 生成 —— `var BOOK=...; var CHAPTER_MANIFEST=[...];` + 懒加载器。**不要手改**。
- 读取入口：server.py `_load_novel()` 从 `novel.js` 的 `CHAPTER_MANIFEST` 顺序读 `data/chapters/<id>.json`。

## 同步步骤
1. 确认 `data/writing/ch{N}_check.md` 是 pass。
2. 读 `data/chapters/ch_{N}.json`，改 `content` 为定稿；更新 `title`、`summary`。
3. 改 `data/novel.json` 的 `chapters` 对应项 `{id,title,summary}`（不动 `book`）。
4. 重新生成 `data/novel.js`：走 server.py 的 `_save_novel()`。可选做法：
   - 启动/已有 `server.py`（默认端口 8000）→ `POST /api/novel`，body 为完整 `{book, chapters:[{id,title,summary,content}]}`；
   - 或本地用 Python 调 `_save_novel(data)`（读 `novel.json` + 全部 `data/chapters/*.json` 组装）。
   - **不手写 novel.js**。
5. 回读：`JSON.parse` 章节 + novel.json，确认字数仍 ≥2000；确认 `novel.js` 的 `CHAPTER_MANIFEST` 含该章 title/summary。
6. 输出 changed files → `xl-write-log`。

## 硬规则
- 章节数据格式 `{id,title,summary,content}` 向后兼容，不破坏性变更。
- `novel.json` 的 chapters 顺序 = 阅读顺序（插章由 `xl-write-insert` 处理）。
- 不要只改一处：`chapters/ch_N.json`、`novel.json`、`novel.js` 三处要一致。
