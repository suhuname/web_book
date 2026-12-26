# web_book_new 影视化 Token 优化落地报告

- 日期：2026-12-26 23:53 → 2026-12-27 00:20（Asia/Shanghai）
- 依据：`E:\book\mybook\工作笔记\web_book_new 影视化 Token 优化方案.md` 第二轮方案；用户指令「落地当前方案的优化」。
- 范围：**DSH agent（deepseek-flash）的 token**，不是视频生成费用。
- 证据目录：`temp/token-optimization/`（测试输出、备份、干跑副本、scope/audit 快照）。

## 一、结果（先看）

| 指标 | 基线 | 落地后 | 备注 |
|---|---:|---:|---|
| 工具数 | 142（standard） | **41**（xl-video，Windows） | allow 42 条 = 41 实际 + 非 Windows 的 bash |
| 工具定义权重（同法估） | 50,938 | **10,414** | 从 164,252 字符 → 34,067 字符 |
| 首步 context tokens | 73,642（方案基线） | **23,386** | 实测 session-1c055970…`firstStepContextTokens`，含 2,096 字符 gate pack |
| 首步 total tokens（含 output） | — | 23,571（output 185） | 同一实测会话 |
| 项目 AGENTS.md | 18,222 字符 / 28,018 B | **4,252 字符 / ≤5,000** | 价格铁律原文保留；旧索引/进度/其他线原样拆到 `.dsh/agents/` |
| 技能目录（首会话 catalog 字符） | 14,283（全部 skills） | **1,994**（34 个影视线） | 无关技能 0；office + 4 个 host skill 已排除 |
| 非白名单工具 | — | **0** | `check-scope --session` 验证 |
| `check-skills` | 49 个 | **55 个通过** | +6 上下文技能；旧 49 个未回退 |

首步 context 相对方案基线 73,642 → 23,386（**−68.2%**），目标 ≤35k 达成。
测试会话为 `session-1c055970-973e-4498-b373-39016556e1fe`（已改名「（测试）xl-video 预设 · 23.4k 首轮」），
在**临时 web profile 实例**上以同一 `.dsh/xl-video-preset` patch + desktop 的 memory/OpenTV 两个 MCP overlay 跑出；
desktop profile 的 `include:preset-xl-video` 已 active（plugin_manager 安装回执 `application: applied`）。
未在桌面窗口另开会话（desktop 的 Web 服务需要 UI 侧 auth），所以这 23,386 是**同预设、同工具面**的实测而非桌面内实测。

## 二、批次 1：xl-video 预设 + AGENTS 分家 + 技能目录裁剪

### 预设（`.dsh/xl-video-preset/`，`@local/dsh-xl-video-preset`）
- `plugin_manager install_bundle E:\Project\web_book_new\.dsh\xl-video-preset` → `application: applied`；
  desktop `list_plugins` 显示 `include:preset-xl-video` enabled/active。标准预设完全未动。
- 工具缩到 **I/O 7（read/write/edit/apply_patch/glob/grep/read_image）+ pwsh + job 3 + skill/todo_write/subagent + memory 4 + OpenTV 23**（allow 共 42；Windows 缺 bash → 41 实际）。
  关掉：scrapling 10、windows-mcp 14、mijia 13、pricelab 5、model-video 3、gequhai 2、impeccable 2、web / cua / workflow / schedule / goal / cordis_inspect / present / ask_user_question / plugin_manager 等。
- 技能：`skill-filesystem.includeDefaultRoots:false`、`customSkillDirs:['E:/Project/web_book_new/.dsh/video-skills']`、`tool-skill.excludedSkills:[office, computer-use, diagnose-windows-sandbox-acl, official-plugins, personalized-pages]`。
  `.dsh/video-skills/` 是 `.dsh/skills/xl-*` 去掉 `xl-write-*`(9) / `xl-web-*`(7) / `xl-old-*`(5) 后**全部 34 个**目录 junction（18 film + 8 canvas + 2 维护 + 6 上下文）；脚本 `sync-video-skills.mjs`（新增 xl 技能自动补链）。
- DSH 原生 compaction：`compaction-basic` thresholdRatio 0.09（1M 窗口约 **90k** 触发）· headroomTokens 8000 · maxTokens 8000 · retainTokens 12000 · auto true；`tool-result-pruner` thresholdChars 4000 / head 1800 / tail 600。
- 子代理：只留干净 `subagent`（spawn、maxDepth 1）；无 fork / workflow / list_subagent_models。
- 推理：preset 没有 per-preset reasoning 字段；默认仍继承全局 `high`。`session/selectModel {reasoningEffort:'low'}` 实测成功；
  实测 `medium` 被拒（`session/model-unavailable`）→ 档位按本机模型实际为 **low / high / max**。

### AGENTS 分家
- `AGENTS.md` 18,222 → **4,252** 字符；备份 `temp/token-optimization/backup/AGENTS.original.md`。
- 原样拆出（未删改）：`.dsh/agents/skill-index.md`（更新到 55 + 上下文优化线）、`workorder-bus.md`、`directory.md`、`who-does-what.md`、`verify-evolve.md`、`progress.md`；
  新写 `.dsh/agents/context-protocol.md`（主线、pack、预算、工具面、flow-run、档位、子代理）。
- `check-skills.mjs`：改读 `.dsh/agents/skill-index.md`，新增 `context` 组（6）、AGENTS ≤5,000 字符 / 按需文件 / 价格铁律指针的回归；`xl-verify-evolve` 13→14。
  `xl-skill-authoring` 5→6、`xl-skill-compose` 7→8（只改索引路径为 `.dsh/agents/skill-index.md`）。

## 三、批次 2：xl-context-pack + xl-context-budget / audit

### `xl-context-pack`（`.dsh/skills/xl-context-pack/`）
- `node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder data/workorders/<id>.json --stage <stage>`
  → 写 `temp/xl-context/<id>/<stage>.md`，**只六段**：目标 / 阶段 / 必守 / 状态 / 指针 / 预算（含「不带入」）；可选 `--note` 最多 5 行。
- 规则切片 `references/rules-slices.json`：always 4 条 + convention（v5/v4/v3/v2/default）+ stage（init..verified）。
  机械选 **route[0] → next[0] → stage 映射** 作为 next skill；--check 用同法重算对比（过期报 exit 1）；超过 4,000 字符或 2,000 estTokens 直接报错。
- 实测 ch14_seg06 stage=gate：**2,096 字符 / 980 estTokens**；`--check` ok；stage=verified 包 1,828 字符 / 879 estTokens。
- 不含旧推理、旧工具输出、其他章；不是模型总结对话。
- 实测新会话第一句只喂这个 gate 包，模型正确复述「stage gate → next xl-happywan；预算 25 steps / 100k context / 4000 output / subagent 0」。

### `xl-context-budget`（`.dsh/skills/xl-context-budget/`）
- `budget.mjs start <workorder> [--stage s]` 以当前会话 usage 打基线写 `temp/xl-context/<id>/budget.json`（默认 limits：context 100000 / steps 25 / output 4000/步 / subagent 0 / 空转 5 步 / 同错 2 次）。
- `budget.mjs check <workorder>` → `continue / compact / newSession / stop`（blocked 或同错≥2→stop；context≥100k→compact，压缩过仍超→newSession；步数≥25 或连续 5 步无新产物→newSession）。
- `budget.mjs audit [--session a,b] [--workorder id]` = `xl-token-audit`：读 DSH 会话日志 `assistant/message.usage` 报 steps / totalTokens / outputTokens / maxContext / avgContext / outputPerStep / compactions / warnings；带 `--workorder` 写 `temp/xl-context/<id>/audit.json`。
- 实测：audit 379198d3 → steps 239 / total 88,920,384 / output 184,631 / maxContext 541,623 / warnings；audit 新测试会话 → steps 1 / total 23,571 / output 185 / maxContext 23,386 / warnings []。
- 只读审计不花钱、不改 workorder。

## 四、批次 3：xl-flow-run 固定 CLI（`.dsh/skills/xl-flow-run/`）

```
node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorder <id|path> --stage <status|gate|videos|review|stitch|verify|sync> [--dry-run] [--apply-pass] [--apply-verified]
```
- 一行 JSON 回执：`{ok, workorder, stage, woStage, next, artifacts[], needModelDecision[], costUsd, ...}`，失败 `issues[]`；exit 0/1。
- **gate**：静态核价格档（HappyWan Lite/480p/5s/3 units/连续时间码）、accepted 首帧存在且画幅对、refs、prompt、v5 dialogue（inner（）/ narration【】只字幕 / message 只字幕 / spoken 逐字）、negative、预算、attemptCount<3 → 默认 check-only（`needModelDecision` 要模型看首帧）；加 `--apply-pass` 才写 `gate_pass` / stage gate / checks / route-step → xl-happywan。
- **videos**（别名 run/happywan）：只跑 gate_pass unit，提交章节画布 `s{SS}-video-<u>` 节点 → `waitJob` 内置轮询（默认 30 分钟超时，`--concurrency` 默认 5）→ 取 outputAssets → 落 `temp/xl-flow/<id>/videos/<u>.mp4` + `assets/renders/chN/segSS/raw/<u>.mp4` → 写 clips/attempts/cost / stage clips → route-step xl-clip-review。失败记 failed attempt（cost 取 job.totalCostUsd）、attemptCount+1、unit 回 frame_ready、stage 回 frames、route 偏离回 xl-video-gate（不换档）；`--dry-run` 只报 plan 和 plannedCost（3×0.0095 = 0.0285），不 POST。
- **review**：技术预检（ffprobe 5s± / 854×480 / h264 / AAC 2ch 48k / volumedetect mean > -50），默认只回 units + `needModelDecision`；模型确认后 `--apply-pass` 标 clip/unit pass → stage review → route-step xl-stitch。不做 STT/视觉判断。
- **stitch**：3 条 pass clip 各 scale/fps/t 5s → concat → ASS（Default/Elevated，按 subtitleTimings；可用 `temp/xl-flow/<id>/wrap-plan.json`）→ 烧录保留原带 AAC → 校验 15±0.05s / W×H / 24fps / h264 / AAC → preview png → audio-qc → deliverables → stage stitched → route-step → 尝试挂章节画布 `s{SS}-final`（失败仅 warnings）。
- **verify**：包 validate-workorder + verify-workorder，回 exit/last；`--apply-verified` 两者都 0 时写 stage verified/next/route 清空/checks。
- **sync**：把 units 的 prompt/negativePrompt 同步到章节画布 video 节点（及存在的 frame 节点 framePrompt），PUT `expectedRevision` 冲突重试 ≤12，最后 GET 核对 0 mismatch；`--dry-run` 只报 wouldSync/nodes。
- 实测（都不花钱）：
  - `flow status ch14_seg06` / `flow verify ch14_seg06` → ok:true、validate/verify exit 0。
  - 临时副本 ch14_seg06：stage frames / route [] / next [] → `flow gate`（ready，pending 3）→ `--apply-pass`（next 计算为 xl-happywan）→ `flow videos --dry-run`（3 个 plan / plannedCostUsd 0.0285）→ 副本 review 预检 pass（3 unit 5.042s 854×480 24/1 h264 aac 2ch 48000，mean -24.8/-23/-24.6dB）→ `--apply-pass` → stitch --dry-run。
  - 隔离副本 **ch98_seg06**：真跑 `flow stitch` → **15.000s / 854×480 / 24fps / h264+AAC**，6 条字幕，audio-qc 通过（有 warn），warnings[]，$0；随后 validate + verify 过、`--apply-verified` 把 stage 置 verified。**测试产生物在 data/xl/ch98 与 assets/renders/ch98，验证后已删除**；真实 ch14 workorder/成片未动。
  - `flow sync --dry-run ch14_seg06` → wouldSync 6，nodes s06-video-u1..3 + s06-frame-u1..3；未 PUT。

## 五、批次 4：xl-reasoning-tier + xl-subagent-budget

- **xl-reasoning-tier**：low = 机械执行阶段；high = 常规改写/语义判断（当前默认）；max = 方案/新规则/连续异常。
  实测 deepseek-flash **无 medium**；`session/selectModel low` 成功（响应 selected reasoningEffort low）。
  DSH 只能会话级设档（无 preset/per-call 默认）；阶段分会话时手选。
- **xl-subagent-budget**：派单模板四块（目的/只带 pack 或 ≤2 文件/步数上限默认 15/回执 JSON ≤200 字）；默认干净 subagent（无 fork）；
  回执验收 + `budget.mjs audit --session parent,child` 对账 + `temp/xl-context/<id>/subagent-<name>.json` 记录；`--subagent` 默认 0（不派），要派显式给额度。

## 六、验证 / 回归

- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → **通过**：55 个齐全、全部 SKILL.md ≤4096 B、description 与 frontmatter/索引/STATUS 一致、Hermes 外链 55 个、AGENTS.md 4,252 ≤5,000。
- `validate-workorder` + `verify-workorder` ch14_seg06 → exit 0；隔离 ch98_seg06 stitch 后 → exit 0。
- `check-scope --session session-1c055970…` → `ok:true`：preset xl-video，tools 41，unlistedTools []，missingAllowed ['bash']（Windows），skills 34 全在 video-skills，skillsOutsideVideo []，agentsChars 4195（改前）→ 现 4252。
- 证据快照：`temp/token-optimization/scope-result2.json`、`audit-new-session.json`、`web-test-session2.json`、`dryrun/`、`backup/AGENTS.original.md`。
- 没新增视频生成花费（$0）；只测试会话调了 deepseek-flash 一次（23,571 tokens）。

## 七、怎么用（新会话）

1. 新建会话 → 选 agent 预设 **xl-video**；发第一句前把模型选择器的推理等级选 **low**（改写/语义判断 high，方案/异常 max）。
2. `node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder data/workorders/<id>.json --stage <stage>` → **只读** `temp/xl-context/<id>/<stage>.md`。
3. 按包里的 next 加载阶段技能；阶段执行用 `flow.mjs run --workorder <id> --stage …`；`gate`/`review` 需模型确认视觉/听感后加 `--apply-pass`。
4. 阶段开始 `budget.mjs start <id> --stage <stage>`；阶段结束 `budget.mjs check <id>` → 按 decision 继续/压缩/新会话/停；阶段边界必重新打包（必要时新会话）。
5. 任务结束 `budget.mjs audit --workorder <id>` 留一行报告。

## 八、未做 / 边界（如实）

- 没有真实跑一轮完整影视任务 A/B（不做视频花钱）；优化数值来自首轮实测 + 旧的 142 工具基线 + 干跑（gate/review/stitch-隔离）。
- compaction 已在 xl-video 预设加载（会话正常创建/应答，无错误日志）但未把测试会话推到 90k 实际触发；`compactions` 日志为 0。需要下一个长会话观察 `compaction/summary`。
- 推理档默认仍继承全局 high（DSH 无 preset 级默认）；需新会话模型菜单手选 low。medium 不支持。
- xl-flow-run 不含 `frames`（首帧仍走 xl-firstframe 模型流程）；review 不做 STT/视觉判断；stitch 不自动生成 wrap-plan（提供文件才用）；`convert` 不纳入（v3→v5 一次性历史脚本）。
- 在临时 web profile + MCP overlay 上测得首步 23,386；desktop profile 的预设已 active，但未在桌面窗口另开会话复测。
- 未做 git commit；未改旧正文/分镜/成片/真实工作单。
