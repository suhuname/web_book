# xl-context-pack 规格（参考）

## 产出
- 路径：`temp/xl-context/<workorder-id>/<stage>.md`（stage = stage 参数 / workorder.stage）
- 大小：**≤4,000 字符 且 ≤2,000 estTokens**；estTokens = 中日韩字符×1 + 其它非空字符×0.3（与 token-analysis 同法）。
- 唯一输入原则：新会话 / 干净子代理只读这一份 pack + 它指向的当前阶段技能，不重放旧推理、旧工具输出。

## 六段（+ 不带入）
```
# 上下文包 · <id> · stage=<stage>
（来源指纹：id / stage / wo.updatedAt / wo.sha256 前 12 位）

## 目标
<默认一句：<id>《title》：stage → next；或 --goal>

## 阶段
- stage：<stage>（最近完成）
- next：<skill>（route[0] 优先 → next[0] → stage 推断）
- route：<前几个>（若有）
- subtitleConvention：<params.subtitleConvention> · 画幅：<aspectRatio>

## 必守
1. always 切片 …
2. convention 切片（按 subtitleConvention）…
3. stage 切片（按 stage）…

## 状态
- units：<状态计数 + 每 unit 一行短状态>
- frames：accepted x/3 · clips：generated× / pass×
- attempts：…（失败次数） · cost：$x / budget $y / hardCap $z
- blocked：<若有>

## 指针
- workorder: data/workorders/<id>.json
- 当前阶段技能: .dsh/skills/<next>/SKILL.md
- prompts: data/xl/ch<N>/seg<SS>/prompts.md
- gate / review / verify: data/xl/ch<N>/seg<SS>/{gate,review,verify}.md（存在才列）

## 预算
steps 25 · context 450k · output 4k/步 · subagent 0
不带入：旧推理、旧工具原始输出、其他章、写作线/主站线、旧版规则
```
可选 `## 判断（模型补）` 最多 5 行 / 400 字符（来自 `--note` 或 `<stage>.notes.txt`）。

## 规则切片表 `rules-slices.json`
- `always[]`：价格铁律、声音、workorder 事实源。
- `convention.{v5,v4,v3,v2,default}[]`：字幕 / 旁白 / 消息约定（v5 是 2026-12-26 当前新单默认）。
- `stage.{init..verified}[]`：当前阶段要守的 1 条。
- 生成器：always + convention（缺省 default）+ stage[stage]（缺省空）；写进「必守」的编号列表。

## CLI
```
build-pack.mjs --workorder <id|path> [--stage <stage>] [--goal "…"] [--note "…"] [--check] [--quiet]
build-pack.mjs --workorders a,b,c | --chapter 14 --from 07 --count 5 | --chapter 14 --pending 5 | --chapter 14 --segments 07-11 [--stage <stage>] [--check]
```
- 输出一行 JSON：`{ok, out, chars, estTokens, stage, nextSkill, stale?}`；`--check` 不写盘。
- 同一输入重跑得同一份（无时间戳）；`--check` 用同法重算对比 → 过期 / 超限 exit 1。
- 不改 workorder / 成片；不调用任何模型；不花钱。

## 批量包（2026-12-27 新增；单件 = 批量=1 的特例）
- 选择器同一套：`--workorders a,b,c` / `--chapter N --from SS --count K` / `--chapter N --pending K` / `--chapter N --segments 07-11`，按 chapter/segment 排序。`--pending K` 过滤掉 `verified`、`blocked`；不带 `--chapter` 时跨章按排序取前 K（一般必须带章）。
- 产出：`temp/xl-context/<batchLabel>/<stage>.md`，如 `ch14_seg07-11/gate.md`；`batchLabel` = 同章 `ch<C>_seg<首SS>-<末SS>`，否则 `batch_<firstId>_<N>`。
- 硬限：**≤6,000 字符 且 ≤3,000 estTokens**（共享规则只写一次；每单一行状态）。
- stage：`--stage` 给了就用；否则逐单 stage 相同取之，混合用 `mixed`（stage 规则取各阶段并集并去重）。
- 结构：标题/指纹 · 目标 · 阶段（批量入口命令 + 所有不同 next 技能 + 约定）· 必守（always + 约定并集 + stage 并集，去重）· 状态（每单 `stage → next | 首待办 | units | cost/hardCap` + 合计）· 指针（逐单 workorder 路径 + 状态命令 + 共享规则）· 预算（25 steps/单 · context 450k）。可选 `## 判断（模型补，最多 5 行）`。
- `--check` 同法重算对比，过期/超限 exit 1；JSON 返回 `{ok,mode:'batch',out,chars,estTokens,stage,count,ids,nextByOrder,stale?,written?}`。
- 单件和批量的 notes 分别存各自 ctx 目录的 `<stage>.notes.txt`；不要手改 pack 正文（重生成覆盖）。
- 反例：批量时把规则重复写 5 遍（超限）→ 错；旧单/不同 stage 强行推同一阶段 → 错，按 nextByOrder 各自推进；在 pack 里塞其他章全文 → 错。

## 反例
- ❌ 把 25k AGENTS 全文复制进 pack → 超限报错。
- ❌ 让模型「总结上一段对话」生成必守 → 不机械、易漂；应改 `rules-slices.json`。
- ❌ 旧包不重打就带进下一阶段 → 阶段 / next / 状态过期；先 `--check`。
