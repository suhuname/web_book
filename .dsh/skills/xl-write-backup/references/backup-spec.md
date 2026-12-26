# 备份与回滚（xl-write-backup）

## 工具
- 脚本：`tools/backup-chapter.js`
- 命令：`node tools/backup-chapter.js data/chapters/ch_N.json "<描述>"`
- 输出文件：`temp/YYYYMMDD_HHmmss_章节ID_描述.json`（例如 `temp/20261008_120000_ch_39_门缝里留的那盏灯-v2.json`）

## 自动管理
- 备份目录：`temp/`
- 上限：**100 份**；超出自动删除最旧的。
- 备份是章节 JSON 的原样快照。

## 什么时候备
- 每次章节内容最终定稿后（成功写回 `data/chapters/` 前）。
- 重用改稿 / 插章 / 重编号等破坏性操作之前。
- 插章前尽量 `git` 也留一份（能 `git diff/show` 恢复）。

## 回滚
1. 在 `temp/` 找对应时间的 `YYYYMMDD_HHmmss_ch_N_描述.json`。
2. 复制回 `data/chapters/ch_N.json`。
3. 回读 JSON 校验；字数、id、title 对得上。

## 恢复优先级（故障时）
`git show HEAD:data/chapters/...` → `temp/` 备份 → 按 `novel.json` summary + outline 手工重建。
