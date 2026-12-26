---
name: xl-write-backup
description: 定稿前备份章节，按需回滚。
version: 2
---

# xl-write-backup

> 只做章节备份与回滚；不改正文。

## 接口卡
- **读**：`data/chapters/ch_N.json`、`tools/backup-chapter.js`、`temp/`
- **写**：`temp/YYYYMMDD_HHmmss_章节ID_描述.json`；回滚写回 `data/chapters/ch_N.json`
- **不做**：不改正文、不删 `temp/` 备份

## 步骤
1. 改稿/插章/同步前跑：
   ```bash
   node tools/backup-chapter.js data/chapters/ch_N.json "<描述>"
   ```
2. 确认输出已生成，记下文件名。
3. 回滚：从 `temp/` 找对应备份复制回 `data/chapters/ch_N.json`；回读校验 JSON 可解析、字数正常。

## 硬规则
- `temp/` 自动管理，上限 100 份，超出删最旧；不手动清旧备份。
- 备份是原样快照，不改内容。
- 细则见 `references/backup-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
