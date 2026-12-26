# 台账 / 进度 / 记忆规范（xl-production-log）

## `data/xl/ledger.csv` 列

```csv
date,id,chapter,segment,stage,units,videoModel,resolution,frameCostUsd,videoCostUsd,totalCostUsd,retries,passed,status,finalPath,notes
```

- 一行一个 workorder；同一 id 重跑时 upsert 该行（不重复加行）。
- `frameCostUsd` / `videoCostUsd` / `totalCostUsd` 为实际花费（USD）。
- `retries` = `sum(max(0, attemptCount-1))` 视频重试数。
- `passed` = pass 的单元数 / 总单元数，如 `3/3`。
- `status` = workorder.stage（或 blocked）。
- `finalPath` = `assets/renders/ch7/ch7_seg02_15s.mp4`。
- `notes` 写关键偏差 / 失败原因摘要，不放长文。

首行示例（2026-12-25）：

```csv
2026-12-25,ch7_seg02,7,2,verified,3,opendesign:happywan-lite,480p,0.003,0.0285,0.0315,0,3/3,verified,assets/renders/ch7/ch7_seg02_15s.mp4,首条 HappyWan Lite 480P 试点
```

## `data/xl/PROGRESS.md` 进度表

```markdown
| 工作单 | 段落 | beats | prompts | units | frames | gate | clips | review | stitch | log | verify | 下一步 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ch7_seg02 | 7-02 你怎么知道我的口味 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 试点通过，待批量 |
```

（每段按真实状态打 ✅ / — / ⛔；blocked 写原因一行在表下。）

## 经验记忆

- 位置：`.dsh/skills/xl-production-log/memory/YYYY-MM-DD-NNN-<slug>.md`
- 追加：`memory/INDEX.md` 表一行（编号 / 标题 / 标签 / 摘要）
- 一条经验 = 一件可复用事实 + 证据路径（相对链接），不贴长日志

模板：

```markdown
# 2026-12-25-001：ch7 片段 02 HappyWan Lite 480P 试点

## 需求
- ...
## 执行 / 结果
- 3×5s，$0.0285；首帧 3×$0.001
- 成片：assets/renders/ch7/ch7_seg02_15s.mp4
## 踩坑 / 结论
- ...
```

## 红线

- 不动 workorder 的 attempts/costUsd（只读）；不改产物；不花钱。
- 空失败不记假钱；失败原因要具体到 uK 的哪一项。
- 有失败/重试/偏差 → 记「触发 xl-verify-evolve 的 case」并调用它。
