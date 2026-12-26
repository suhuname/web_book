---
name: xl-production-log
description: 记进度、成本、失败和下一步。
version: 2
---

# xl-production-log

> 只记账：进度、成本、失败、下一步、经验记忆。不改产物、不花钱。

## 接口卡
- **读**：`data/workorders/*.json`（attempts / costUsd / checks / stage / next / blockedReason）
- **写**：`data/xl/ledger.csv`、`data/xl/PROGRESS.md`、`.dsh/skills/xl-production-log/memory/` + INDEX；`stage="logged"`、`next=["xl-verify-evolve"]`、`updatedAt`
- **不写**：不改 workorder 的 cost / attempts（只读它记账）。

## 步骤
1. 读工作单：attempts 条数、失败原因、尝试次数、costUsd、预算使用；算每条实际成本 / 总成本 / 重试数。
2. 在 `data/xl/ledger.csv` 按 workorder id upsert：`date,id,chapter,segment,stage,units,videoModel,resolution,frameCostUsd,videoCostUsd,totalCostUsd,retries,passed,status,finalPath,notes`。
3. 更新 `data/xl/PROGRESS.md` 的进度表：本段七阶段到哪、下一步、blocked。
4. 写经验记忆：`.dsh/skills/xl-production-log/memory/YYYY-MM-DD-NNN-<slug>.md`（相对链接），在 `memory/INDEX.md` 追加一行。
5. 有失败/重试/偏差 → 在笔记里写「触发 xl-verify-evolve 的 case」并调用它；本技能只写事实，不改技能文件。
6. 更新 `stage="logged"`、`next=["xl-verify-evolve"]`、`updatedAt`。

## 记录口径
- `costUsd` 是累计实际花费；首帧与视频分开记；空失败不记假钱。
- 每次重试都记 attempt，不删失败；失败原因要具体（如「u2 顾深转了正脸，动作没做」）。
- 经验一条只写一件可复用的事 + 证据路径。
- 列定义与模板见 `references/ledger-spec.md`。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-production-log --next xl-verify-evolve`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
