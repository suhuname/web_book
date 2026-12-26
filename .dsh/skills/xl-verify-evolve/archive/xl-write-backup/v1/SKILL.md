---
name: xl-write-backup
description: 定稿前备份章节，按需回滚。
version: 1
---

# xl-write-backup

> 只做章节备份与回滚；不动正文内容。

## 接口卡
- **读**：`data/chapters/ch_N.json`、`tools/backup-chapter.js`、`temp/`
- **写**：`temp/YYYYMMDD_HHmmss_章节ID_描述.json`；回滚时写回 `data/chapters/ch_N.json`
- **不做**：不改故事内容、不删 `temp/` 里的备份

## 步骤
1. 改稿 / 插章 / 同步前，跑：
   ```bash
   node tools/backup-chapter.js data/chapters/ch_N.json "<描述>"
   ```
2. 确认输出文件已生成在 `temp/`（命名 `YYYYMMDD_HHmmss_章节ID_描述.json`），记下文件名。
3. 回滚：从 `temp/` 找对应备份，复制回 `data/chapters/ch_N.json`；回读校验 JSON 可解析、字数正常。

## 硬规则
- `temp/` 自动管理，上限 100 份，超出删最旧的；不手动清旧备份。
- 备份是原样快照，不改其内容。
- 细则见 `references/backup-spec.md`。
