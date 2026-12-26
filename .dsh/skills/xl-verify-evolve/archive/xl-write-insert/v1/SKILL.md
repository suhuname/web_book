---
name: xl-write-insert
description: 在两章之间插新章并自动重编号。
version: 1
---

# xl-write-insert

> 只在已排好序的两章之间插新章、自动重编号；不改已有章节正文。

## 接口卡
- **读**：`tools/insert-chapter.js`、`data/chapters/`、`data/novel.json`、`data/outline.md`
- **写**：`data/chapters/`（新章 + 后续章重命名）、`data/novel.json`、`data/novel.js`、`data/outline.md` 的编号骨架
- **不做**：不写正文内容（先过 `xl-write-check`）、不改已有章节正文

## 用法
```bash
node tools/insert-chapter.js <插入位置ID> <新章节标题> [内容文件路径]
# 例：
node tools/insert-chapter.js ch_7 "第八章 心墙渐融" ./temp/new-chapter.txt
```

## 步骤
1. 先 `xl-write-backup` 备份受影响章节；把正文写到临时文件（UTF-8）。
2. 跑上面的命令。脚本会自动：插入 `novel.json`、后续章 id/title 重编号、逆序重命名章节文件、重写各文件内 id/title、重新生成 `novel.js`、更新 `outline.md` 骨架并校验 JSON。
3. 手动补 `data/outline.md` 新章的详细剧情要点；记 `xl-write-log`。
4. 故障恢复：git 恢复 → `temp/` 备份恢复 → 重建（详见 `references/insert-chapter.md`）。

## 硬规则
- 插章只用脚本，不手改编号；逆序重命名已由脚本处理。
- 脚本只插骨架，大纲详细剧情必须人工补齐。
- 旧章内容不动；改前备份、改后回读校验。
