---
name: xl-web-data
description: 守 novel.json、章节与 novel.js 一致。
version: 1
---

# xl-web-data

> 只管 web_book_new 的数据层：数据结构、一致性和迁移。改正文内容不归这里。

## 接口卡
- **读**：`references/data-model.md`、`server.py` 的 `_load_novel` / `_save_novel`、`data/novel.json`、`data/chapters/`、`data/novel.js`
- **写**：与数据层有关的代码 / 文档（`server.py`、`js/app.js`、`js/reader.js`、`TOOL_CONTRACT.md`）；数据只读检查
- **不做**：不写小说正文（`xl-write-*`）、不改大纲

## 硬规则
- `data/chapters/ch_N.json` 结构固定 `{id,title,summary,content}`，不得破坏性变更。
- `data/novel.json` 只有 `book` + `chapters[]`（`{id,title,summary}`，不含正文）；`data/novel.js` 是 `server.py` 生成物，**不手改**。
- 改数据结构必须同时改 `_load_novel` / `_save_novel`、前端读取方（`js/app.js`、`js/reader.js`）、`TOOL_CONTRACT.md`；给旧数据留迁移 / 兼容方案。
- localStorage 结构的修改必须带迁移方案（旧 key 的数据不能丢）。

## 步骤
1. 读 `references/data-model.md` 与当前数据文件，确认影响范围。
2. 改代码 → 回读 JSON（可解析）→ 校验数量 / 顺序 / 字数 / 标题一致。
3. 需要 `novel.js` 重生成：走 server.py 的 `_save_novel()`，不手写。
