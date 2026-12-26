> 2026-12-26 token 优化：从 `AGENTS.md` 拆出（原内容未删改；新增 6 个上下文技能）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 小技能索引（55 个，按需加载）

> 全部在 `.dsh/skills/`（DSH 项目技能根；在 web_book_new 工作目录的 DSH 会话会自动发现）。按需加载；跨技能顺序由 `xl-skill-compose` 编排。

### 影视化线（18 个）

| # | 技能 | description | 只负责 / 产出 |
|---|---|---|---|
| 1 | [xl-storyboard-beats](.dsh/skills/xl-storyboard-beats/SKILL.md) | 章节正文拆成15秒分镜总表。 | 片段总表、视觉基调 |
| 2 | [xl-storyboard-prompts](.dsh/skills/xl-storyboard-prompts/SKILL.md) | 为每段写微镜头提示词和台词表。 | 补全每段 15 秒提示词；过校验 |
| 3 | [xl-unit-plan](.dsh/skills/xl-unit-plan/SKILL.md) | 把15秒分镜拆成3条5秒单元。 | 3 个单元的镜头、动作、台词和预算 |
| 4 | [xl-firstframe](.dsh/skills/xl-firstframe/SKILL.md) | 给5秒单元做首帧，锁脸和服装。 | 首帧图片（定妆图 / 上一段尾帧） |
| 5 | [xl-video-gate](.dsh/skills/xl-video-gate/SKILL.md) | 花钱前核首帧、素材和预算。 | 闸门通过与拒绝理由 |
| 6 | [xl-happywan](.dsh/skills/xl-happywan/SKILL.md) | HappyWan Lite 480P 生5秒片段。 | 调模型、存片段、记 task 和费用 |
| 7 | [xl-clip-review](.dsh/skills/xl-clip-review/SKILL.md) | 验收5秒片段，判通过或重做。 | 人物、动作、时长、可用性结论 |
| 8 | [xl-stitch](.dsh/skills/xl-stitch/SKILL.md) | 3条5秒拼成15秒，烧字幕核时长。 | 最终 MP4、字幕文件 |
| 9 | [xl-production-log](.dsh/skills/xl-production-log/SKILL.md) | 记进度、成本、失败和下一步。 | 台账、进度表、经验记忆 |
| 10 | [xl-verify-evolve](.dsh/skills/xl-verify-evolve/SKILL.md) | 验产出、追偏差、改技能并留回归。 | 验证报告、技能修改提案与回归记录 |
| 11 | [xl-dialogue-voice](.dsh/skills/xl-dialogue-voice/SKILL.md) | 管人物台词原声：写声线、开音频、验人声。 | 声线卡、逐字台词进 prompt、`generateAudio` 与验声结论 |
| 12 | [xl-ambient-sound](.dsh/skills/xl-ambient-sound/SKILL.md) | 管视频环境音：写声景、开音频、验氛围。 | 环境底噪 / 动作拟音（bed / events）、`generateAudio` 与验声结论 |
| 13 | [xl-clip-bridge](.dsh/skills/xl-clip-bridge/SKILL.md) | 设计相邻5秒片段的接缝与转场并验收。 | 接缝计划（硬切 / 尾帧交接 / 视听衔接）、抽帧证据与重做归因 |
| 14 | [xl-workorder-init](.dsh/skills/xl-workorder-init/SKILL.md) | 新建一段15秒影视工作单。 | 空白工作单（init 初始字段 / 默认参数） |
| 15 | [xl-role-lock](.dsh/skills/xl-role-lock/SKILL.md) | 给新角色或换装版本定妆并登记素材。 | 定妆图（3:4 全身）+ manifest locks 登记 |
| 16 | [xl-narration-to-inner](.dsh/skills/xl-narration-to-inner/SKILL.md) | 把第三人称旁白改成角色第一人称内心独白并补录。 | 旧段 v2：旁白→内心独白 + 字幕/时段 + Qwen3-TTS 克隆后期补录 |
| 17 | [xl-music-removal](.dsh/skills/xl-music-removal/SKILL.md) | 把旧段原音轨里的背景音乐去掉，保留音效和人声。 | 去音乐 bed（HPSS/demucs）+ 重混 + 重出 15s 成片 |
| 18 | [xl-subtitle-parens](.dsh/skills/xl-subtitle-parens/SKILL.md) | 旧章内心独白字幕批量补全角括号并重烧。 | 旧章 `kind:"inner"` 字幕括号批处理：只换 subtitle/timings/ASS/成片，$0、可回滚 |

主线：`workorder-init → beats → prompts → unit-plan → firstframe → video-gate → happywan → clip-review → stitch → production-log → verify-evolve`。
缺角色 / 服装版本的定妆图 → `xl-role-lock` 补图并登记 `assets/manifest.json` 后再 `firstframe`。
声音：新段在 `xl-storyboard-prompts` → `xl-unit-plan` 就把「人物说话声（对白 + 内心独白）+ 音效」写进 15 秒 / 5 秒提示词（`subtitle-only` 也不留空，见上）；**手机消息（v4）与旁白（v5）只上字幕，不写原文进提示词、不念**（旁白 `【…】`、消息 `发送者：原文`）。只有要走 `native-*` 独立设计 + 验声时，才在 `unit-plan` 后插 `xl-dialogue-voice`（对白 + 内心独白，不含手机消息与 v5 旁白）和 / 或 `xl-ambient-sound`（bed / 拟音；两者同时 `native-audio`，共用 `generateAudio=true`，过静态闸与 descriptor 探测）再 `firstframe`；出片后由它们验声。接缝计划按需插 `xl-clip-bridge`（可连上一 clip 尾帧做首帧）；`clip-review` 后若 `bridges[]` 存在，先过接缝验收才进 `xl-stitch`。默认不叠化。
`xl-verify-evolve` 是**横向**的：每个阶段结束都可以把偏差交给它。稳定组合看 [`.dsh/skills/_recipes/`](.dsh/skills/_recipes/)（只重做单条 5 秒 / 只换字幕 / 新增竖屏任务）。

### 上下文优化线（6 个）

| 技能 | description | 只负责 |
|---|---|---|
| [xl-context-pack](.dsh/skills/xl-context-pack/SKILL.md) | 为当前阶段编一份最小上下文包。 | 按 workorder + stage + 规则切片机械生成 ≤2k token 的新会话唯一输入 |
| [xl-context-budget](.dsh/skills/xl-context-budget/SKILL.md) | 检查当前任务预算并审计用量。 | 预算条 / 停损点 `continue / compact / newSession / stop`；`xl-token-audit` 子命令 |
| [xl-tool-scope](.dsh/skills/xl-tool-scope/SKILL.md) | 切换到视频任务的最小工具指令范围。 | 进入 `xl-video` 预设；检查首轮暴露的工具 / 指令 / 技能目录 |
| [xl-flow-run](.dsh/skills/xl-flow-run/SKILL.md) | 用固定脚本跑一个影视阶段。 | 固定 CLI：单件/批量 gate / videos / subtitles / audio-qc / report / review / reject / stitch / verify(auto finalize) / migrate-v5 / sync；一行 JSON + budget，QC 表 |
| [xl-reasoning-tier](.dsh/skills/xl-reasoning-tier/SKILL.md) | 按步骤难度选推理档位。 | high / medium / low 的选档与阶段分会话 |
| [xl-subagent-budget](.dsh/skills/xl-subagent-budget/SKILL.md) | 按预算派子代理并验收回执。 | 派单四块（目的 / 继承 / 步数 / 返回格式）+ 回执验收 + 对账 |

上下文协议（新会话第 0 步、预算、档位）：`.dsh/agents/context-protocol.md`。
`xl-video` 预设工具白名单 / 技能目录：`.dsh/xl-video-preset/cordis.patch.yml` + `.dsh/video-skills/`。

### 技能维护线（2 个）

| 技能 | description | 只负责 |
|---|---|---|
| [xl-skill-authoring](.dsh/skills/xl-skill-authoring/SKILL.md) | 定义xl小技能的简短写法、边界与回归规则。 | 新建 / 修改 `xl-*` 时的体量、拆分、组合与登记回归规则 |
| [xl-skill-compose](.dsh/skills/xl-skill-compose/SKILL.md) | 按任务编排 xl 小技能的顺序与交接。 | `route[]` 队列 / `compose.md` 路线、可选分支插入与阻塞停排 |

### 写作线（9 个）—— 写正文

| 技能 | description | 只负责 / 产出 |
|---|---|---|
| [xl-write-brief](.dsh/skills/xl-write-brief/SKILL.md) | 写章节前读大纲前文，出本章需求单。 | 读 outline/前文/设定 → 本章需求单，交用户确认 |
| [xl-write-outline](.dsh/skills/xl-write-outline/SKILL.md) | 改大纲剧情或人设，先给方案再落盘。 | 大纲 / 人设修改（先方案后确认） |
| [xl-write-draft](.dsh/skills/xl-write-draft/SKILL.md) | 按已确认的需求单写章节正文。 | 正文草稿（≥2000 中文字、结尾钩子、白描） |
| [xl-write-revise](.dsh/skills/xl-write-revise/SKILL.md) | 按用户反馈改已有章节正文。 | 按反馈改稿，不动没让改的 |
| [xl-write-check](.dsh/skills/xl-write-check/SKILL.md) | 交稿前验字数格式设定和钩子。 | 交稿 pass / fail 清单 + 证据 |
| [xl-write-sync](.dsh/skills/xl-write-sync/SKILL.md) | 把定稿写回章节文件并同步 novel 索引。 | chapters JSON + novel.json + novel.js |
| [xl-write-insert](.dsh/skills/xl-write-insert/SKILL.md) | 在两章之间插新章并自动重编号。 | `tools/insert-chapter.js` + outline 骨架 |
| [xl-write-backup](.dsh/skills/xl-write-backup/SKILL.md) | 定稿前备份章节，按需回滚。 | `tools/backup-chapter.js` → `temp/` |
| [xl-write-log](.dsh/skills/xl-write-log/SKILL.md) | 记一章写作用的字数决定和伏笔。 | `memory/` 新条目 + INDEX |

主线：`xl-write-brief → xl-write-draft → xl-write-check → xl-write-sync → xl-write-log`；改稿 `xl-write-revise`；改大纲 `xl-write-outline`；插章 `xl-write-insert`；备份 `xl-write-backup`。过程稿在 `data/writing/`。

### 主站维护线（7 个）—— web_book_new

| 技能 | description | 只负责 |
|---|---|---|
| [xl-web-map](.dsh/skills/xl-web-map/SKILL.md) | 查 web_book_new 的目录文件和接口职责。 | 只读地图 / API 速查 |
| [xl-web-data](.dsh/skills/xl-web-data/SKILL.md) | 守 novel.json、章节与 novel.js 一致。 | 数据层结构 / 一致性 / 迁移 |
| [xl-web-server](.dsh/skills/xl-web-server/SKILL.md) | 改 server.py 的接口与本地服务。 | server.py / config.py / API 契约 |
| [xl-web-editor](.dsh/skills/xl-web-editor/SKILL.md) | 改写作端编辑器的章节保存与导出。 | index.html + js/app.js |
| [xl-web-reader](.dsh/skills/xl-web-reader/SKILL.md) | 改阅读端的主题目录分享与渲染。 | reader.html + js/reader.js |
| [xl-web-deploy](.dsh/skills/xl-web-deploy/SKILL.md) | 发布 web_book_new 到 Vercel 并核短链。 | publish.bat / vercel.json / `/read` |
| [xl-web-debug](.dsh/skills/xl-web-debug/SKILL.md) | 按症状定位 web_book_new 的故障起点。 | 症状 → 文件 / 函数 起点表 |

### 旧版维护线（5 个）—— 旧 write_book（`E:\Project\write_book`）

`xl-old-map` / `xl-old-storage` / `xl-old-render` / `xl-old-ui` / `xl-old-debug`：旧版纯前端写书工具的只读地图、存储、渲染、界面、排障。**和主站 web_book_new 是两套代码，不要混。**

### OpenTV 画布维护线（8 个）

| 技能 | description | 只负责 |
|---|---|---|
| [xl-canvas-read](.dsh/skills/xl-canvas-read/SKILL.md) | 读画布快照，清点节点边和作业。 | 画布摘要 / canvasRevision / job |
| [xl-canvas-create](.dsh/skills/xl-canvas-create/SKILL.md) | 在画布上建画布或新节点。 | create_canvas / add_node / batch DAG |
| [xl-canvas-edit](.dsh/skills/xl-canvas-edit/SKILL.md) | 改节点参数，或导入素材挂到节点。 | update_node / import_asset |
| [xl-canvas-layout](.dsh/skills/xl-canvas-layout/SKILL.md) | 按列给画布节点排坐标。 | 只写 position（列 x，行 y） |
| [xl-canvas-wire](.dsh/skills/xl-canvas-wire/SKILL.md) | 按模式连边，写对 first_frame 等句柄。 | connect / disconnect + handle |
| [xl-canvas-run](.dsh/skills/xl-canvas-run/SKILL.md) | 按授权跑节点或工作流并跟到结束。 | run_node / run_workflow / job |
| [xl-canvas-check](.dsh/skills/xl-canvas-check/SKILL.md) | 跑前核画布接线、模型和素材。 | validate_canvas 预检报告 |
| [xl-canvas-remove](.dsh/skills/xl-canvas-remove/SKILL.md) | 删节点或断边，先留快照。 | delete_node / disconnect + 快照 |

这批只做画布机械操作：改前 `opentv_get_canvas` 拿 `canvasRevision`，mutation 带 `expectedRevision`；布局 / 连线规则以 `opentv-director` 为准；花钱仍先过 `xl-video-gate`；`run_workflow` 只传明确授权的 `nodeIds`，绝不 `all:true` 推断。
