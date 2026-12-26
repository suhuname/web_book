# xl-subagent-budget 派单模板（参考）

## 模板（复制后填 4 块）
```
目的：<一句话任务 + 成功判据>
只带这些：<temp/xl-context/<id>/<stage>.md> + <≤2 个文件路径>；不要读其他章 / 旧对话。
步数上限：<默认 15> 步；不花钱、不换档、不提交视频 / 图片生成；超限就停手交回执。
返回（只回这一行 JSON，≤300 字）：
{"ok":true,"artifacts":["..."],"summary":"≤200字","costUsd":0,"steps":N}
```
派：`subagent`（干净 spawn）→ 拿到子会话 / 结果后回主会话做 `needModelDecision` 的事。

## 反例
- ❌ `subagent_fork` 把整个 20 万 token 历史带给子代理 → 子代理一开口就再付一遍全上下文。
- ❌ 「帮我完整看一下第十四章所有文件」→ 子代理读大文件、回来贴原文。
- ❌ 6 个子代理各写 4 万 token 输出、主会话再合 — 上一轮就是 2,580 万 tokens。
- ❌ 让子代理跑 `flow videos` 直接花钱 → 没经主会话 gate / 预算确认。

## 合用子任务
- 并行检查 2~3 个候选首帧的构图（每张只读图 + 3 行结论）；
- 只读审计某条 clip 的 STT / 字幕对齐（只回差异行）；
- 独立查一个文件里的字段（只回字段 + 行号）。

## 验收
- `ok` 为 true 且 `artifacts[]` 每项在磁盘存在；
- `summary` ≤200 字，不带大段原文；
- `costUsd` / `steps` 不超派单上限；超了下次不派或缩范围。
- 对账（有 child sessionId 时）：`budget.mjs audit --session <parentId>,<childId>` → 看 child 的 steps/totalTokens/outputTokens。
- 记一笔：`temp/xl-context/<id>/subagent-<name>.json`：`{name,task,steps,costUsd?,artifacts[]}`。
