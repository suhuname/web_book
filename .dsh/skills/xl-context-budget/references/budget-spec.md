# xl-context-budget 规格（参考；2026-12-27 修订）

## 状态文件
`temp/xl-context/<workorder>/budget.json`
```json
{
  "version": 1, "workorder": "ch14_seg06", "stage": "gate", "sessionId": "session-…",
  "startedAt": "2026-12-27T…Z",
  "baseline": { "lastSeq": 360, "steps": 28, "totalTokens": 123456, "outputTokens": 4567, "lastContext": 80000 },
  "limits": { "steps": 25, "contextTokens": 450000, "outputTokensPerStep": 4000, "subagent": 0, "noProgressSteps": 5, "sameErrorRetries": 2 },
  "lastDecision": "continue", "lastReasons": ["…"], "lastCheckAt": "…",
  "lastStats": { "steps": 4, "context": 80000, "outputTokens": 1200, "noProgressStreak": 0, "sameErrorCount": 0, "compactionStartedSince": 0, "compactionSucceededSince": 0, "compactionFailedSince": 0 }
}
```
只写这个文件；workorder 不动。

## 命令
| 命令 | 作用 |
|---|---|
| `start <wo> [--stage s] [--steps 25] [--context 450000] [--output 4000] [--subagent 0] [--session id]` | 用当前会话日志打基线（lastSeq / steps / tokens / lastContext），写 budget.json |
| `check <wo> [--session id]` | 读日志 → 算 sinceStage 指标 → 写 lastDecision → 一行 JSON |
| `audit [--session a,b] [--workorder id]` | 只读审计：总 token / output / 步数 / 上下文峰值 / 压缩账；带 workorder 写 audit.json |
| `show <wo>` | 看当前预算条（短 JSON） |

会话默认 = `$DSH_SESSION_ID`；也可 `--session <完整id|前缀|路径>` / 逗号多个（子代理）。
日志读取：`$DSH_HOME/sessions/*/session-*/session.v*.jsonl.zstd`（zstd 帧逐个 `zlib.zstdDecompressSync`）。

## 指标（主循环来自 assistant/message.usage；压缩来自 compaction/*）
- context = `inputTokens + cacheReadTokens + cacheWriteTokens`
- **`assistant`** = 主循环实测 `{steps,inputTokens,cacheReadTokens,cacheWriteTokens,outputTokens,totalTokens}`（不含压缩）。
- **`compaction`** = `{started, succeeded, failed, unclosed, durationMs, failedDurationMs, usage{...}, failedEstimate{outputTokens,inputTokens,totalTokens,maxTokens,basis}}`。
  - `succeeded`：本会话 `compaction/summary` 条数；`usage` 为这些 summary 的 `usage` 合计（实测）。
  - `failed`：`compaction/start` 与 `compaction/end` 按 `compactionId` 配对后 `end.data.error` 非空；失败没 usage → `failedEstimate.outputTokens = failed × maxTokens`，`failedEstimate.inputTokens` = 每次 start 前最后一条 assistant 的 context 之和；`maxTokens` 优先取本会话 summary 实测上限，否则读当前预设，兜底 8000。
  - `compactions` = `{started, succeeded, failed}`（兼容总览）。
- **顶层合计** `inputTokens / cacheReadTokens / cacheWriteTokens / outputTokens / totalTokens` = `assistant + compaction.usage + failedEstimate`；`measuredOutputTokens` = assistant.output + summary usage.output（不含估算）；`estimatedOutputTokens` = 失败估算输出。
- `compactionFailed` = 失败次数；`noProgressStreak` = 末尾连续没有 write/edit/apply_patch/pwsh/bash/subagent/OpenTV run 的 assistant 步数。
- maxContext / avgContext / lastContext / outputPerStep 以助手步计；steps = assistant/message 条数。
- 同一错误：`tool/result.message.isError===true` 的文本前 100 字符（数字归一）出现 ≥2 次。

### 2026-12-27 回放基准（session-956571fd…）
- assistant：318 步，未命中 input 886,729；cacheRead 27,879,168；output **174,454**；total 28,940,351。
- 压缩 83 start / 7 成功 / 76 失败；成功 summary usage 638,910（output 46,691）；失败估算 11,202,902（output 608,000、input 10,594,902，maxTokens 8000）。
- 顶层合计 total 40,782,163 / output **829,145**（主循环 174,454 + 实测摘要 46,691 + 估算失败 608,000）；`compactionFailed=76 → decision:'stop'`。

## 判定顺序（check）
1. `wo.stage === 'blocked'` 或 `blockedReason` → `stop`
2. **`compactionFailedSince > 0` → `stop`**（本阶段出现失败压缩，先修配置/开新会话，不静默继续）
3. 同一错误 ≥2 次 → `stop`
4. `lastContext >= contextTokens`（默认 450,000）→ `compact`（本阶段已压缩成功仍超 → `newSession`）
5. `steps >= 25` → `newSession`
6. `noProgressStreak >= 5` → `newSession`
7. 否则 `continue`

`xl-video` 预设的 DSH 原生 compaction：`thresholdRatio 0.45`（约 472k 才触发）、`maxTokens 32000`、headroom 8000 / retain 12000 不动、`auto:true` 保留。**不把压缩当主路径**：阶段边界仍重新打包 / 新会话；不能把失败压缩当成“免费的整理”。

## 审计输出（一行 JSON，主要字段）
```
{ok, steps, totalTokens, inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens,
 measuredOutputTokens, estimatedOutputTokens, assistant{...}, compaction{...},
 compactions{started,succeeded,failed}, compactionFailed, noProgressStreak,
 maxContext, avgContext, lastContext, outputPerStep, decision, stop?, red?, warnings[],
 sessions:[{sessionId,preset,steps,totalTokens,outputTokens,measuredOutputTokens,estimatedOutputTokens,
            assistant{...},compaction{...},compactions{...},compactionFailed,noProgressStreak,
            maxContext,lastContext,avgContext,outputPerStep,reasoningEffort,model,toolsCount}]}
```
- `warnings`：maxContext >450000、outputPerStep>4000、steps>25；`compactionFailed>0` 时标 `red:true`、`decision:'stop'`、`stop:true` 并写估算 token。
- 退出码：0 正常（decision 任意，看 JSON）；1 参数/文件/日志错误。
