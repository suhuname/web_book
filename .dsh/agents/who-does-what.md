> 2026-12-26 token 优化：本条从 `AGENTS.md` 原样拆出（未删改）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 谁还管什么

- 写正文：`xl-write-*`；改大纲 / 人设：`xl-write-outline`。旧的 `write-book-content` 已退役。
- 新段入口：`xl-workorder-init`（建空工作单，`data/workorders/ch{N}_seg{SS}.json`）；定妆资产：`xl-role-lock`（补 3:4 定妆图 + 登记 `assets/manifest.json`，先复用已有 lock）。
- 人物声音（对白 + 内心独白；旧 v3/v4 单的旁白仍含）：默认 `subtitle-only` 就在 `xl-storyboard-prompts` / `xl-unit-plan` 把声线与逐字原句写进 prompt，不加载音频技能；要走 `native-*` 独立设计 / 验声才加载 `xl-dialogue-voice`（声线卡、delivery、`generateAudio`、验声）。**手机消息（v4）与旁白（v5）只上字幕，不写声线、不进 prompt、不验声**（消息 `发送者：原文`，旁白 `【…】`）。
- 视频音效：默认同样在 prompt 写音效（见《旁白 vs 内心独白》），不加载音频技能；要走 `native-*` 才加载 `xl-ambient-sound`（bed / 拟音进 prompt、`generateAudio`、验声；与对白同时用 `native-audio` 共用开关）。
- 相邻 5 秒接缝：`xl-clip-bridge`（硬切 on action / shot-reverse / match-cut / continuous-handoff 尾帧交接；出片后抽尾头接触表验收）。
- 旧段旁白→人物独白（用户点名才做）：`xl-narration-to-inner`（第三人称旁白改林晚第一人称内心独白 + 字幕同步 + Qwen3-TTS 克隆音色后期补录；画面沿用 v1、不重跑视频）。
- 旧段去背景音乐（用户点名才做）：`xl-music-removal`（原音轨里的和声/旋律垫音去掉，保留现场对白/内心独白 + 音效；HPSS 只留瞬态 + 纯底噪床；有对白 unit 用 demucs；纯脚本 $0、画面不动）。
- 旧章内心独白字幕批量补括号（用户点名才做）：`xl-subtitle-parens`（只按 `dialogues[].kind=="inner"` 给 `subtitle` / `subtitleTimings[].text` / ASS 的独白行补全角括号，`concat.mp4` 视频 + 旧成片 AAC `-c:a copy` 重烧；$0、可 `--check` / `--restore`、不改对白/消息/旧旁白）。
- 写 / 改 `xl-*` 技能：`xl-skill-authoring`（一技能一小步；`SKILL.md` ≤4 KB；细则下放 `references/`；`check-skills.mjs` 回归；新技能自动外链 `.hermes/skills/`，让 Hermes 也能 `skill_view`）。
- 技能组合 / 下一步顺序：`xl-skill-compose`（读 `AGENTS.md` 索引 + 工作单现状 → `route[]` / `compose.md`；只排不做）。
- 主站 web_book_new 维护：`xl-web-*`；旧 write_book 维护：`xl-old-*`；OpenTV 画布：`xl-canvas-*`。
- 旧 5 本技能（`web-book-apply` / `write-book-apply` / `write-book-content` / `write-book-storyboard` / `write-book-video-prod`）**已删出 active 索引**，原文和 memory 归档在 `.dsh/skills/_archive/legacy-skills/`（只读；其中 H3 / 768P / 整段 15 秒的旧默认值已失效）。旧进度快照：`.dsh/skills/_evolution/archive/AGENTS-2026-11-17.md`。
- `gsap-*` 只在 `.roo/skills/` 留了项目副本（DSH 不扫 `.roo`；同名新版在 `~/.dsh/skills/`，要用直接走全局技能），不属于这 49 个。
- 旧的 `data/storyboard_ch*.md` 是已验收分镜，**只读上游**；新流程写 `data/xl/`。
