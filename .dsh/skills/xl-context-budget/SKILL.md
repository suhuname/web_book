---
name: xl-context-budget
description: 检查当前任务预算并审计用量。
version: 2
---

# xl-context-budget

> 只管停损点和**完整用量对账**（含 `xl-token-audit` 子命令）；不改业务产物、不花钱、不替模型压缩对话。
> 2026-12-27 修订：主指标是 **output token 与价格加权成本**，不是总上下文；压缩摘要实测 + 失败估算一并入账，压缩失败直接 stop。

## 接口卡
- **读**：`data/workorders/<id>.json`、`temp/xl-context/<id>/budget.json`、DSH 会话日志 `~/.dsh/sessions/*/session-*/session.v*.jsonl.zstd` 的 `assistant/message.usage`、`compaction/summary.usage`、`compaction/start|end`
- **写**：`temp/xl-context/<id>/budget.json`（预算条 / 上次结算）、`temp/xl-context/<id>/audit.json`（只读审计快照）
- **不做**：不改 workorder / 成片 / 技能；不自动压缩；不虚报 token

## 步骤
1. 每阶段开始建预算条：
   `node .dsh/skills/xl-context-budget/scripts/budget.mjs start <workorder> [--stage <stage>]`
2. 阶段中 / 阶段末结算：`node .../budget.mjs check <workorder>` → 读 `decision`：
   - `continue`：继续本阶段；
   - `compact`：上下文 ≥450k → 压缩（`/compact` 或等约 472k 自动压缩），压后再查；
   - `newSession`：单阶段 ≥25 步 / 连续 5 步无新产物 / 压缩后仍 ≥450k → 封存重开 + 重新打包；
   - `stop`：blocked / 同一错误 2 次 / **本阶段出现 compactionFailed>0** → 停手报预算，不静默继续。
3. 对账（`xl-token-audit`）：`node .../budget.mjs audit [--session <id>] [--workorder <id>]`
   → 一行 JSON：`steps / assistant.outputTokens / outputTokens（含压缩）/ measuredOutputTokens / estimatedOutputTokens / compactionFailed / compactions{started,succeeded,failed} / compaction / maxContext / noProgressStreak / decision / warnings`；带 `--workorder` 写 audit.json。
   子代理用 `--session <parentId,childId,...>` 一起算（也可以逗号分隔）。
4. 任务结束把 `audit --workorder <id>` 的一行贴进回报；`flow` 每次回执自动带 budget 摘要，`stop:true` 就停手。

## 硬规则
- 默认限额（可用 `start --steps --context --output --subagent` 覆盖）：context **450,000** · steps **25** · output **4,000**/步 · subagent **0** · 无新产出 **5 步** · 同一错误 **2 次**。
- 阈值按 token 实测 usage（`inputTokens + cacheReadTokens + cacheWriteTokens`）；缺 usage 就说缺，不拿字符数冒充实测。
- 压缩账：`compaction/summary.usage` 是实测输出，必须计入合计；`compaction/end.error` 的失败没有 usage，用 `maxTokens×次数` 标为估算（`estimatedOutputTokens`），不能当不存在；`compactionFailed>0` 标红并给 `decision:'stop'`。
- 到达 `newSession` / `stop` 必须先在回报里说明原因，再开新会话 / 停手；不要硬刷。
- 详细口径 / 判定顺序 / 退出码见 `references/budget-spec.md`。
