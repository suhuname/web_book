---
name: xl-context-pack
description: 为当前阶段编一份最小上下文包。
version: 2
---

# xl-context-pack

> 只做一件事：按 workorder + stage + 规则切片，**机械生成**当前阶段的最小上下文包（单件 ≤2k token / ≤4,000 字符；批量 ≤约 3k token）。不总结对话、不改工作单。

## 接口卡
- **读**：`data/workorders/<id>.json`（stage/next/route/params/units/frames/clips/attempts/cost/budget/hardCap）、`references/rules-slices.json`、`temp/xl-context/<id>/budget.json`（有则读）
- **写**：`temp/xl-context/<id>/<stage>.md`（单件覆盖同名阶段包）或 `temp/xl-context/<batchLabel>/<stage>.md`（批量，如 `ch14_seg07-11/gate.md`）；可选 `<stage>.notes.txt`（模型最多 5 行）
- **不做**：不改 workorder、不总结历史对话、不加载其他章、不带旧推理 / 旧工具原始输出

## 步骤
1. 运行（不花钱）：
   - 单件：`node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder data/workorders/<id>.json --stage <stage>`
   - 批量：`--workorders a,b,c` / `--chapter 14 --from 07 --count 5` / `--chapter 14 --pending 5` / `--chapter 14 --segments 07-11`（stage 省略时逐单 stage 相同取之，否则 `mixed`）
   - 可选 `--goal "一句话"`、`--note "模型补的 ≤5 行判断"`；`--stage` 省略 = workorder.stage。
2. **只读产出的包**（单件 `temp/xl-context/<id>/<stage>.md`；批量 `temp/xl-context/ch14_seg07-11/<stage>.md`）；按包里的 next 加载**唯一那个**阶段技能。批量包共享规则只写一次，下面每单一行状态（stage / next / 首待办 / units / cost）。
3. 校验：`build-pack.mjs --check --workorder ...` 或同批量选择器 `--check`；超限 / 过期 → 非 0。
4. 阶段结束：重新打包下一阶段（旧包不追加、不携带）。

## 硬规则
- 每个阶段边界都重新打包；stage 变了就重生成，`--check` 只验当前包是否新鲜。
- 单件包六段：目标 / 阶段 / 必守 / 状态 / 指针 / 预算（含「不带入」）；批量包同结构 + 每单状态 + 聚合入口，格式见 `references/context-pack-spec.md`。
- 必守由 `references/rules-slices.json` 机械选取（always + 约定 + 当前 stage）；批量按各单取并集去重，不让模型手写规则。
- 生成器优先 `route[0]`；`route` 为空才用 `next[0]`；都为空时按 stage 推断。
- 包是简报，不是事实源：改前仍要读 workorder 的当前字段；不要把整页 AGENTS / 技能全文塞回包里。
- 单件超限直接报错（>4000 字符或 >2000 estTokens → exit 1）；批量 >6000 字符或 >3000 estTokens → exit 1。
