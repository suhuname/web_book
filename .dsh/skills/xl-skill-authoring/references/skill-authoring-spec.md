# xl 小技能写作规范（xl-skill-authoring）

## 为什么短

拆小是为了每一步都能单独加载、替换、测试；`SKILL.md` 是操作卡，不是说明书。规则只放在最该出现的地方：共享字段归 `_shared`；细节 / 依据归 `references`；机械检查归 `scripts`。

## 硬门槛（`check-skills.mjs` 会查）

- `SKILL.md` ≤ 4096 bytes（UTF-8），目标 2–3 KB、约 20–30 行（参照 `xl-happywan`、`xl-stitch` 的体量）。
- `description` 10–30 字符（含中文句号），一句话说清做什么。
- 必须有 `## 接口卡`；至少指向一个存在的 `references/` 文件；不能出现 `.roo/skills` 路径或项目外绝对路径。
- 顶层 active 目录只能有名录里的 `xl-*`；新增 / 删除要同步 `check-skills.mjs` 的 groups 与计数。
- 改技能 bump frontmatter `version`，改 `STATUS.md` / `CHANGELOG.md`；新技能要在 ``.dsh/agents/skill-index.md`` 索引加一行。

## 主文件固定结构

```markdown
---
name: xl-<name>
description: 一句话10–30字。
version: 1
---

# xl-<name>

> 只做一件事：……

## 接口卡
- **读**：……（文件 / 字段）
- **写**：……（文件 / 字段）
- **不做**：……

## 步骤
1. **动词**：做什么。完成判据。
2. ……

## 硬规则
- 只写 3–6 条会改变行为的约束。

细则见 `references/<spec>.md`。
```

写步骤时每步一个动词开头的小结果；不要写「确保高质量」「注意安全」这类空话。用具体的文件名 / 字段名 / 命令；用项目里已有的词（`workorder`、`gate`、`next`、`handoff`）。

## 拆分与组合

- **拆**：如果一句话里有两个无关动作、两个交接物或两个不同工具门类，拆成两个技能。例如：台词归 `xl-dialogue-voice`，环境音归 `xl-ambient-sound`，接缝归 `xl-clip-bridge`，不要合成一个「音频与剪辑大技能」。
- **组合**：上游只写自己字段，下游读文件 / 字段接住；用 `next` 或入口条件串联。共享字段只在 `_shared/workorder.md` + `workorder.schema.json` 定义，派生技能不得复制整段契约。
- **不写路由**：普通技能不在正文里堆「其他技能一览」；技能目录靠 ``.dsh/agents/skill-index.md`` 索引发现，跨技能组合 / 顺序交 `xl-skill-compose`，普通技能只做自己那一步并用 `next` / 文件字段交接。
- **共享处只改一次**：多个技能要改同一字段 / 同一规则时，先改 `_shared` 或指定一个 owner，其他技能只引用；不各写一份说得不一样的规则。

## 长短边界

- 主文件留下：这一步走不走、读什么、写什么、怎么算过、失败回哪。
- 塞进 `references/`：官方链接 / 行号、完整字段 schema、长示例、失败对照表、模板、更细的验声方法。
- 塞进 `scripts/`：零依赖 Node 静态检查 / 抽帧 / 抽表；读工作单相对项目根；脚本要能正反例验证。脚本不调用付费模型。
- 指针要写到文件名和用途，如 `references/voice-spec.md`、`scripts/check-voice.mjs`；不要写「见文档」。

## 新增 / 修改 skill 的回归清单

1. 读 ``.dsh/agents/skill-index.md``、`_shared/workorder.md`、目标技能与相邻技能；确认这一小步以前没人负责。
2. 写 / 改 `SKILL.md` + `references/`（+ `scripts/`），控制在体量内。
3. `check-skills.mjs`：组名 + 计数按实际改对；``.dsh/agents/skill-index.md`` 索引计数 / 主线 / 目录 / 谁管什么同步。
4. 共享字段才动 `workorder.md` + `workorder.schema.json`（向后兼容：新增可选字段 / 扩展枚举，不改旧含义）。
5. 版本：新技能 `version:1`；被改的旧技能 bump；`STATUS.md`、`CHANGELOG.md` 写清「改了什么 / 未做什么」。
6. 验证：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 通过；新脚本在 `temp/` 建正反 fixture；现有 `verify-workorder.mjs` 若受影响也跑。没有生成 / 花费用途就没有付费测试。
7. 默认不动现有 `data/workorders/*`、成片、已有例子；要改另报方案等用户确认。

## 反例

- 把官方文档、完整字段表、几十行例子、失败表全塞 `SKILL.md` → 主文件变长，重点被淹没；拆到 `references/`。
- 一个技能同时写台词、环境音、配乐、剪辑、字幕 → 不是一小步；拆开，各自通过文件 / `next` 组合。
- 把上游契约又抄一遍，后续两处改不一致 → 契约只在 `_shared`，技能里只写「读哪些字段 / 写哪些字段」。
- 加字段 / 改 `audioPolicy` 只改一个技能文档，不改 schema / 联动技能 → 下游 gate 会把合法状态拒掉；改契约必须全局同步。
- 只跑语法检查就说技能可用 → 至少跑 `check-skills.mjs` + 新脚本正反例；有付费链路只能写「未实测」并留给用户确认。

## Hermes 外链（`.hermes/skills/`）

- 目的：`xl-*` 在 `.dsh/skills`（DSH 项目技能根）；Hermes 只扫全局技能目录 + 项目内 `.hermes/skills`（或 `.agents/skills`）且项目根须在 `skills.trusted_project_dirs`。外链后 Hermes 侧 `skill_view('xl-*')` 可直接加载，DSH 侧不受影响。
- 只外链、不复制：普通技能整目录 junction（Windows）/ dir symlink（其它）指向 `.dsh/skills/<id>`；改原文件即生效。
- 含嵌套 `SKILL.md` 的技能（如 `xl-verify-evolve/archive/<skill>/vN/SKILL.md`）不能整目录外链——Hermes 会把旧版当同名技能报 `Ambiguous skill name`。脚本自动改建壳目录：`SKILL.md` 硬链接 + 顶层子目录各自外链，跳过含嵌套 `SKILL.md` 的子目录。
- 命令：`node .dsh/skills/xl-skill-authoring/scripts/sync-hermes-links.mjs`（幂等补链）/ `--check`（只查不改，缺链退出码 1）。`.hermes/skills` 不存在则跳过（未接 Hermes 的本子不建目录）。
- 自动：`check-skills.mjs` 第 6 步每次回归都会先自动补链，再核对每个 active 技能在 `.hermes/skills` 下都有可见 `SKILL.md`，缺则红。
- `.hermes/` 已进 `.gitignore`；不要把外链或拷贝提交进库。
