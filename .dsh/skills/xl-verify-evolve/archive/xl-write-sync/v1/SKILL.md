---
name: xl-write-sync
description: 把定稿写回章节文件并同步 novel 索引。
version: 1
---

# xl-write-sync

> 只把通过 check 的正文落回 `data/chapters/`，并同步 `data/novel.json` / `data/novel.js`。

## 接口卡
- **读**：`data/writing/ch{N}_draft.md`（或 `_revise.md`）及 check 通过记录、`data/chapters/ch_{N}.json`、`data/novel.json`、`data/novel.js`
- **写**：`data/chapters/ch_{N}.json` 的 `content`（必要时 title / summary）；`data/novel.json` 对应条目；`data/novel.js` 重新生成
- **不做**：不改大纲、不改正文、不改别的章节；不手改 `data/novel.js`

## 步骤
1. 读现有 `data/chapters/ch_{N}.json`（`{id,title,summary,content}`），确认 check 是 pass。
2. 把定稿写到 `content`；`title` 与 `data/novel.json` 对应；`summary` 更新本章摘要。
3. 同步 `data/novel.json` 的 `chapters[]` 条目（`{id,title,summary}`，不含 content）；`data/novel.js` 是 server.py 的 `_save_novel()` 生成物，**不手改**——走 `/api/novel` 保存或重新生成（见 `references/sync-spec.md`）。
4. 落盘后回读 JSON，确认可解析、字数仍 ≥2000；再交 `xl-write-log`。

## 硬规则
- 章节数据格式保持 `{id,title,summary,content}`，不得破坏性变更。
- `data/novel.js` 只由 server.py 生成，手改会被覆盖。
- `title`、`summary`、`content` 三处一致；`novel.json` 的 chapters 顺序即阅读顺序。
