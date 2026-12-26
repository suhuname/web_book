# 数据模型（web_book_new）

## 章节文件 `data/chapters/ch_N.json`
```json
{ "id": "ch_7", "title": "第七章 暗生情愫", "summary": "…", "content": "Markdown 正文" }
```
- 字段固定 `id / title / summary / content`。
- content 字数标准：每章 ≥2000 中文字（写作线校验）。

## `data/novel.json`
- 顶层 `book`（`title / author / genre / description / createdAt`）+ `chapters` 数组（`{id,title,summary}`，不含 content）。
- `chapters` 的顺序就是阅读顺序（插章由 `tools/insert-chapter.js` 处理）。

## `data/novel.js`
- **由 `server.py` 的 `_save_novel()` 生成**：`var BOOK=...; var CHAPTER_MANIFEST=[...];` + 懒加载器（`window.__NOVEL_READY__`）。
- 不手改；改完 `data/novel.json` 后用 `/api/novel` 保存或调 `_save_novel(data)` 重生成。
- `_load_novel()`：按 `CHAPTER_MANIFEST` 的顺序读每章 `data/chapters/<id>.json`；读不到则回退 manifest（content 为空）；manifest 缺失才扫描目录。

## 一致性红线
- `chapters/ch_N.json`、`novel.json` 的 chapters 条目、`novel.js` 的 manifest 三处要一致（id / title / summary / 顺序）。
- 改数据层代码要同时看：`server.py`（`_load_novel` / `_save_novel`）、`js/app.js`（保存）、`js/reader.js`（读取）、`TOOL_CONTRACT.md`。
- 旧数据格式要向后兼容；localStorage 结构变了要给迁移方案。
- 写完数据回读校验：JSON 可解析；chapters 数量 / 顺序；字数；title/summary 一致。
