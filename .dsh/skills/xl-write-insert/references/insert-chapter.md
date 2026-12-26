## 章节插入工具（insert-chapter.js）

当需要在已排好序的章节之间**插入新章节**时（例如在第七章和第八章之间插入过渡章），使用此工具自动处理所有数据同步，避免手动重编号出错。

### 用法

```bash
node tools/insert-chapter.js <插入位置ID> <新章节标题> [内容文件路径]
```

| 参数 | 说明 | 示例 |
|------|------|------|
| `<插入位置ID>` | 在哪个章节**之后**插入 | `ch_7` |
| `<新章节标题>` | 新章节的完整标题 | `"第八章 心墙渐融"` |
| `[内容文件]` | 可选，包含正文的文本文件 | `./temp/ch8-content.txt` |

### 完整流程示例

```bash
# 1. 将新章节正文写入临时文件（也可以用 echo 直接传）
echo "章节正文内容..." > ./temp/new-chapter.txt

# 2. 运行插入脚本
node tools/insert-chapter.js ch_7 "第八章 心墙渐融" ./temp/new-chapter.txt

# 3. 清理临时文件（可选）
rm ./temp/new-chapter.txt

# 4. 重启服务器使变更生效
# （在另一个终端中执行）
# python server.py
```

### 脚本自动完成的事项

1. ✅ 在 `novel.json` 的指定位置插入新章节
2. ✅ 后续章节的 `id` 和 `title` 自动递增重编号（ch_5→ch_6→ch_7…）
3. ✅ 重命名 `data/chapters/` 下对应的 JSON 文件（**逆序处理**，防止级联覆盖）
4. ✅ 更新每个 JSON 文件内部的 `id` 和 `title` 字段
5. ✅ 重新生成 `data/novel.js`
6. ✅ 自动更新 `data/outline.md` — 插入新章节行、重编号后续章节标题、更新幕范围
7. ✅ 验证所有 JSON 文件完整性
8. ✅ 输出字数统计和操作概要

### 不包含自动处理的内容（需要手动完成）

- **大纲剧情描述**：`data/outline.md` 中新章节的开篇/发展/高潮/收尾等详细剧情要点需要手动补充（脚本只插入骨架和编号）
- **记忆记录**：在 `memory/` 中手动记录创作日志

### ⚠️ 故障恢复指南

当插入脚本执行异常（如文件丢失、级联覆盖）时，按以下优先级恢复：

**第一优先级：Git 恢复（推荐）**
```bash
# 1. 查看最近的提交中受影响的文件
git show --name-status HEAD

# 2. 从 Git 恢复单个章节文件
git show HEAD:data/chapters/ch_X.json > data/chapters/ch_Y.json

# 3. 用 Node.js 脚本批量恢复并重编号（参考 temp/restore-chapters.js 示例）
```

**第二优先级：版本备份恢复**
从 `temp/` 目录找到对应备份文件（`YYYYMMDD_HHmmss_章节ID_描述.json`），手动复制回 `data/chapters/`

**第三优先级：手动重建**
根据 `data/novel.json` 中的 summary 和大纲指引重新创作丢失的章节内容

> **原则**：优先使用 Git 恢复，Git 不可行时再考虑备份或重建。每次操作前先提交 Git 以便快速回滚。

---
