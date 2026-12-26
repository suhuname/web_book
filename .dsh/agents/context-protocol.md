# 上下文与 Token 优化协议（2026-12-27 测试复盘修订）

> 只约束「怎么给上下文 / 怎么推进阶段 / 怎么验收到点停」，不改价格铁律、字幕 v5、音画、画布。
> 常驻入口：[`AGENTS.md`](../../AGENTS.md)。本页按需读，不整页回灌。

## 一条主线

```
用户任务
  → xl-context-pack：单件或批量，按 workorder + stage + 规则切片机械生成上下文包（不总结对话）
  → 只带这个包 / 干净子代理，按包里的 next 加载 1 个阶段技能
  → xl-flow-run <阶段>：固定脚本干活，只回短 JSON 回执（自带 budget 结算）
  → qc 表 / 状态表 / needModelDecision：只把 fail 与少数主观项交模型
  → xl-context-budget：continue / compact / newSession / stop
```

**核心教训（2026-12-27）**：缓存命中输入便宜，真正贵的是模型输出（尤其压缩失败摘要和现写脚本）。所以不追求频繁压缩上下文；要把写脚本、测量、验收、记账收进固定 CLI，验收完就停。

## 1. xl-context-pack（第 0 步；阶段边界必做）

- 单件：`node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder <id> --stage <stage>`
- 批量（真实说法「第十四章下五个片段」）：`--workorders a,b,c` / `--chapter 14 --from 07 --count 5` / `--chapter 14 --pending 5` / `--chapter 14 --segments 07-11`。
  - 产出 `temp/xl-context/<batchLabel>/<stage>.md`，如 `ch14_seg07-11/gate.md`；共享规则只写一次 + 每单一行状态，≤约 3k tokens。
  - 单件是 batch=1 的特例；不要求模型先学新入口，选择器在 pack/budget/flow 都同样可用。
- 只读产出包；规则按 `references/rules-slices.json` 机械选取，跨阶段混合时取并集。`--check` 只验新鲜度/超限；不改 workorder。

## 2. xl-context-budget（停损点 + 补全成本账）

- 每阶段开始 / 结算：`node .dsh/skills/xl-context-budget/scripts/budget.mjs start|check|show <workorder>`。
- 默认限额：**context 450,000**（约自动压缩线 472k）· steps 25 · output 4000/步 · subagent 0 · 连续 5 步无新产物 · 同一错误 2 次。
  - 上下文 ≥450k、步数≥25、连续 5 步无新产物 → `newSession` 或 `compact`；同一错误 2 次 → `stop`。
  - **压缩失败（compaction/end.error）→ 直接 `stop`**，不静默继续；不再允许失败的 8k 摘要死循环。
- `audit [--session a,b] [--workorder id]`：`outputTokens` 等合计 **含压缩摘要实测 + 失败估算**；同时分列 `assistant`（主循环实测）、`compaction.usage`、`compaction.failedEstimate`、`measuredOutputTokens` / `estimatedOutputTokens`。总 token 只做参考，主指标是 output 与价格加权成本。
- 压缩配置（xl-video 预设）：`thresholdRatio 0.45`（约 472k 才触发）· `maxTokens 32000` · headroom 8000 / retain 12000 不变 · `auto:true` 保留。加预算前先看 audit；压缩不是主路径，阶段边界仍重新打包 / 新会话。

## 3. xl-flow-run（固定脚本；验收收口：一张表、一次判、到点停）

- 单件：`node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorder <id> --stage <阶段> [flags]`
- 批量：`... run --chapter 14 --from 07 --count 5 --stage <阶段>` 或 `--workorders a,b,c`；回聚合回执 `{ok,stage,total,pass,fail,nextByOrder,needModelDecision,artifacts,costUsd,budget}`。混合状态按 `nextByOrder` 各自推进，不强推同一阶段。**不做 preflight 拒绝**。
- 状态：`flow status --chapter 14 --from 07 --count 5 [--qc]` → 逐单 stage / next / units / cost；加 `--qc` 渲染一张表（pass/warn/fail + 数字证据，缓存命中）+ acceptance 摘要。
- **常规只走 `flow finish`**（同选择器）：`node .dsh/skills/xl-flow-run/scripts/flow.mjs finish --chapter 14 --segments 12-16`。一条命令串 `subtitles → audio-qc → report → 视觉判决 → review --apply-pass → stitch → audio-qc(final) → verify → finalize`；回执三种：
  - `decision:"pending"`：只列 `pendingItems[]`（unit + 1 张 contact sheet `sheet`，4 帧=从左到右 1–4）→ 只 read_image 这些 sheet，再一次 `--verdicts '{"<wo>/u1":"pass"}'`（或 `<硬失败码>@<帧号>`）提交，没列出的仍 pending。
  - `done:true`：**终点**——直接按回执给最终答复（成片/costUsd/warningCount），不再补记、改措辞、补经验、重验。
  - `blockers[]`：带 `action`（reject_unit+reasonCode / rerun_stage / stop_manual）；视觉拒绝走 `flow reject --workorder <id> --unit uK --reason-code <code>` → `flow videos` → 再 finish。`stop` / `locked` / `stateChangedByOther` 停手报告。
- 判决表 `temp/xl-flow/<id>/acceptance.json`（批量 `temp/xl-flow/acceptance/<batch>.json`）：`decision pass|pending|fail`（fail 优先→pending→pass）、`counts{pass,warn,fail,pending}`、`items[]`（id/scope/code/artifactSha/rubricVersion/status/measured/threshold/owner）、`blockers[]`、`pending[]`、`warningCount`。**warn 只记录不阻断、不进回执待办**。模型只判 `xl-flow-run/references/acceptance-rubric.json` 的 4 个硬失败码（character_mismatch / key_action_missing / ghosting / watermark_text），其余疑点不拒绝、不写保留项。
- 判决缓存 `temp/xl-flow/review-cache.json`，键 `clipSha|rubricId@sheetSpecVersion`：同字节+同规则不重判，clip 哈希变了才重新看；旧 verified 沿用旧 clip-review pass；成片后默认 0 次目视。每 unit 1 张 contact sheet（`temp/xl-flow/<id>/sheets/<unit>-<sha10>.png`）。
- 单一写者 claim：`temp/xl-flow/claims/<id>.json`（owner+token+租约 180s，30s 续租）；批量全拿或全不拿、子进程继承 token；被占回 `{locked:true,lockedBy}`（exit 3，不写）；写前重读 workorder，`updatedAt/stage` 不符 → `stateChangedByOther` 停手。
- 阶段表：

| 阶段 | 固定干什么 | 下一步 |
|---|---|---|
| `gate` | 机械闸；模型确认视觉项后 `--apply-pass` | xl-happywan |
| `videos` | 等任务封装、提交、落 clips/attempts/cost；只跑 gate_pass | xl-clip-review |
| `subtitles`（=`stt-timing`） | 本地 faster-whisper 词级校时：只改 spoken/inner 的 subtitleTimings（unit.startSec 平移），narration/message 保持显示时段；重算 `wrap-plan.json`（ASS 显示层 \N）；低置信/未匹配只回 needModelDecision | 原 stage 不变（clips/review） |
| `audio-qc`（=`qc`） | `qc-spec.json` 固定阈值：ffprobe/EBU 响度/真峰值/Silero VAD/STT 字词覆盖；写 qc.json + 按 clip 哈希缓存；只有 fail 进 issues | 原 stage |
| `report` | 从 qc.json 机械生成 review.md；模型最多 3–5 行 `--note` → reviewNotes | 原 stage |
| `review` | 技术预检 + acceptance 判决（缺模型判决→pending 列 sheet；通过才 `--apply-pass`） | xl-stitch |
| `stitch` | 3×5s → 15s、烧 ASS、保留原带 AAC、audio-qc、挂画布；清掉 route 的 production-log / verify-evolve | 由 `flow finish` 继续 audio-qc(final)→verify（next=[]） |
| `reject`（=`reject-retry`） | `--unit uK --reason-code ...`：归档旧 clip→clips rejected→只回退该 unit gate_pass→stage=gate/next=xl-happywan；已付 attempt/cost 保留；attemptCount≥3 或预算不够直接拒绝；同档同 prompt 重试不自动提交 | xl-happywan（只跑该 unit） |
| `verify` | 先查 acceptance=pass（缺判决回 pending/blockers）→ validate + verify 通过 → **自动 finalize** 写 verified、checks、verify.md、ledger、PROGRESS，回 `done:true`；失败不落盘 | 完成 |
| `finalize` | 同 verify 的收尾步骤（同样要求 acceptance=pass；可单独跑 / `--dry-run` 预演） | 完成 |
| `migrate-v5`（=`migrate`） | v3→v5 批量迁移（旁白/消息只上字幕，改 prompt/notes/表格/消息字幕格式；写前备份）；先 `--dry-run`；只处理 units/frames/gate 未花视频钱阶段 | 原 next |
| `sync` | prompt/negative 同步画布节点（expectedRevision 重试） | 原 next |

- 每阶段回执都自动带 `budget`（当前 `DSH_SESSION_ID` 的 audit）；`compactionFailed>0` 或 `noProgressStreak≥3` → `stop:true`、`budgetDecision:'stop'`，停手别硬刷。`--session` 可显式指定。
- 所有新阶段 `--dry-run` 只报计划不写盘/不花钱；写前备份到 `temp/xl-flow/<id>/backup/`。QC 结论按 `temp/xl-flow/qc-cache.json`（artifact SHA-256 + rubricVersion）缓存，同一字节不重复抽听 / 测量。
- 常规顺序：`gate → videos → flow finish`（内部 `subtitles → audio-qc → report → 视觉判决 → review → stitch → audio-qc(final) → verify → finalize`）。`done:true` 即结束（不再补记/改措辞/补经验/重验）；`verify-evolve` 只在失败或用户投诉后另开维护任务。

## 4. 工具面（xl-tool-scope）与推理档（xl-reasoning-tier）

- 新会话选 **xl-video** 预设；标准预设原样。检查 `node .dsh/skills/xl-tool-scope/scripts/check-scope.mjs`，白名单外工具必须 0。
- 推理档只用 low / high / max（deepseek-flash 无 medium）：机械执行 low；常规改写 high；方案/新规则/连续异常 max。按阶段分会话，不逐调用硬切。

## 5. 子代理预算（xl-subagent-budget）

- 只在真正并行/独立子任务才派；默认干净 `subagent`，不 fork 全历史。派前写清目的/继承什么（只给 pack 或文件指针）/步数上限/返回格式（≤N 行）。返回只收结构化回执；子代理 session 加入 `budget.mjs audit --session parent,child` 一起算。

## 不许做

- 不改价格铁律、字幕 v5、音画、画布；不新增视频生成花费（测试只 dry-run / 本地不花钱阶段）。
- 不往 AGENTS.md 重塞历史 / 技能表；要读就读 `.dsh/agents/` 对应页。
- 不把「上下文变小」当成功：看 `outputTokens`、`measuredOutputTokens`、`compactionFailed`、步数、耗时、`done`。
