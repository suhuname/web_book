---
name: xl-subagent-budget
description: 按预算派子代理并验收回执。
version: 1
---

# xl-subagent-budget

> 只管「要不要派 / 怎么给预算 / 怎么收结果」；不派就不花钱，能用主会话短回执做完就不派。

## 接口卡
- **读**：父会话 pack、子任务目标、`budget.mjs check` 的 `limits.subagent`
- **写**：无强制文件；派单文本必须含 §步骤 2 四项；收据可存 `temp/xl-context/<id>/subagent-<name>.json`
- **不做**：不 fork 全历史、不给子代理整章正文 / 原始工具输出 / 大 JSON、不把子代理数当进度

## 步骤
1. **先过门槛**：只有真正可并行 / 独立且读文件少的子任务才派；主会话自己能 3 步内做完的，不派。默认 `subagent`（干净 spawn），**不用 `subagent_fork`**。
2. **派单只写四块**（模板 `references/subagent-brief.md`）：
   - 目的 / 成功判据（一句话）；
   - 继承什么：只给 `temp/xl-context/<id>/<stage>.md` 或 1~3 个文件路径（≤2k token）、不带对话历史；
   - 步数上限（默认 ≤15 步，超了停手交回执）与禁止项（不花钱、不换档、不读其他章）；
   - 返回格式：一行 JSON 回执 `{ok, artifacts[], summary(≤200字), costUsd, steps}`，**不要贴原始大文件**。
3. **验收回执**：`ok` + `artifacts[]` 真实存在 + `summary` 能否决；不对就只追一轮（同一错误 ≤2 次）。
4. **对账**：拿得到 child sessionId 时 `budget.mjs audit --session <parentId>,<childId>`；没有 sessionId 就用回执 `costUsd/steps` 记进 `temp/xl-context/<id>/subagent-<name>.json`（含 `{name, task, steps, tokens?, artifacts}`），并写入最终回报。
5. **额度**：主会话预算 `limits.subagent` 默认 **0**（就是默认不派）；要派时 `budget.mjs start` 的 `--subagent N` 明确给出上限（默认每次 ≤1，串行）。超限 → 停手报告。

## 硬规则
- 子代理继承同一 xl-video 预设（工具面 / 技能目录同样裁剪 / compaction 90k），所以也会被预算条约束；**带 pack 进去**，别让子代理重新读 25k 文件。
- 不让子代理花钱：`needModelDecision` 只回报，不跑 `flow videos` 提交。
- 同一错误最多重试 1 次；回执超 200 字 / 缺 artifacts 的，不收。
- 详细模板 / 例子 / 反例见 `references/subagent-brief.md`。
