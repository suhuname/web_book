---
name: xl-skill-authoring
description: 定义xl小技能的简短写法、边界与回归规则。
version: 3
---

# xl-skill-authoring

> 新建或修改 `xl-*` 小技能时加载。一句话：**一个技能只负责一件小事；主文件要短；靠文件契约组合。**

## 接口卡
- **读**：`AGENTS.md` 索引、`_shared/workorder.md`、目标及相邻技能、`xl-verify-evolve/scripts/check-skills.mjs`
- **写**：`.dsh/skills/xl-<name>/`（`SKILL.md` + `references/`，可选 `scripts/`）、`AGENTS.md` 索引、需要时的 `_shared` 契约、`_evolution/STATUS.md` / `CHANGELOG.md`
- **不做**：不把多个阶段塞进一个技能，不在普通技能里铺跨技能路由（交 `xl-skill-compose`），不在 `SKILL.md` 抄大段规范，不自动改模型 / 价格 / 正文 / 分镜，不自动 git。

## 步骤
1. **切小**：先写一句职责（产出一件可交接的东西）。一句话里有两个无关动作或两个交接物 → 拆成两个技能；共享字段放 `_shared/`，不互抄。
2. **写短**：`SKILL.md` 约 20–30 行 / 2–3 KB（硬上限 4 KB），只留：frontmatter、标题、一句「只做一件事」、接口卡、编号步骤、硬规则、references 指针。详细字段 / 官方依据 / 长例子 / 命令放 `references/`；能跑的检查放 `scripts/`。
3. **定接口**：接口卡写清读什么、写什么、不做什么（文件 / 字段名）；每步有可核的完成判据；只写自己拥有的文件 / 字段。上下游用 `next` / 文件路径组合，不重述对方步骤；跨技能选序交 `xl-skill-compose`。
4. **写 description**：一句 10–30 字（含句号），说清触发能力；`AGENTS.md` 索引同一句。不写「大总管」「全流程」。
5. **登记**：`check-skills.mjs` 的组加技能名并改计数；`AGENTS.md` 索引 / 主线 / 目录 / 谁管什么同步；`_evolution/STATUS.md` 加版本；`CHANGELOG.md` 记改了什么、未做什么。改到旧技能就 bump 它的 `version`。`check-skills.mjs` 会核对 AGENTS.md 计数 / description 与 STATUS 版本行，漏一处会红。
6. **联调**：跑 `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` + 新 / 改脚本的正反例；不改现有工作单 / 成片（除非明确要求）。回归没跑不说通过。
7. **验收**：主文件 ≤4 KB、每步只做一件事、`description` / 索引 / references 路径一致、回归通过。细则 / 骨架 / 反例见 `references/skill-authoring-spec.md`。

## 硬规则
- `SKILL.md` 是操作卡不是说明书：禁止长段解释、重复规则、示例堆砌；细节下放 `references/`，脚本只读 / 可校验。
- 一技能一小步：能被另一个技能接住，也能单独加载。共享契约只在 `_shared/workorder.md` + schema 定义。
- 新技能 / 改模型价格 / 删硬规则 → 用户确认后才做；新技能默认不触发任何生成 / 花费。
- 回归：`check-skills.mjs` 必过；无现成检查的新行为补正反 fixture（放 `temp/`）。
- 修改先读磁盘当前版本，只改负责的文件 / 字段，刷新 `updatedAt`。
