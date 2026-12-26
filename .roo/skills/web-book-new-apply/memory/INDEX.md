<!-- 记忆索引文件 — 每个记忆的摘要入口。每次新增记忆时，必须在本表末尾追加条目 -->
# 记忆索引

| 编号 | 标题 | 标签 | 模块 | 摘要 |
|------|------|------|------|------|
| exp-20261225-001 | xl 小切片缺漏补齐 | xl-skills, route, validate, role-lock, audio-qc | .dsh/skills | 44→46：workorder-init / role-lock；route-step 唯一队列；validate-workorder + verify 通用化；reject 归因回 unit-plan；audio-qc；check-skills 对账 AGENTS/STATUS |
| exp-20261226-001 | ch11 只重烧字幕：消息卡+发件人+去重 | xl-stitch, resubtitle, ch11, message-subtitle, ffmpeg, OpenTV | temp/xl-ch11-resubtitle | 7 段 13 消息卡 + 4 气泡不叠；从 concat 重烧、音轨 copy；$0；报告/备份/画布同步；防 fad 透旧字 |
| exp-20261226-002 | xl-subtitle-parens 旧章内心独白字幕批量补全角括号 | xl-subtitle-parens, subtitle, inner-parens, skill, ffmpeg | .dsh/skills/xl-subtitle-parens | ch8 25 段/56 条实跑→泛化技能；kind=inner only；--chapter N build/apply/check/restore；concat 视频+旧 AAC copy；$0；fixture 回归 |
| exp-20261226-003 | v3 旁白 vs 内心独白（归属四问 + 当前状态描述归旁白） | xl-storyboard-beats, xl-storyboard-prompts, xl-unit-plan, narration, inner-monologue, v3 | .dsh/skills/_shared, xl-* | 内心独白只写此刻已知的心里话/念头；未发生/未知/人物当前状态描述→kind:narration（旁白声线画外、【】字幕、v3）；13 skill +1；新回归与旧单不误报 |
| exp-20261226-004 | 长字幕换行（只改 ASS 显示层 + $0 重烧） | subtitle, ASS, line-wrap, xl-stitch, xl-verify-evolve | ch13 seg06–10, assets/renders/ch13 | 7 行按标点 \N 换行（≤760px）；不改原文/时间码；concat+旧音轨 copy 重烧；音轨 MD5 不变；seg06 被播放器占用→_wrap 文件 |
| exp-20261227-001 | 衣橱扩展再增补三套（只追加 variant/full lock；苏漫闭嘴浅笑） | xl-role-lock, wardrobe, nano-banana-3-lite, OpenTV, 苏漫 | temp/xl-wardrobe-20261227, assets/role, data/xl/roles | 林晚·灰蓝背带裙 / 顾深·雾蓝半拉链 / 苏漫·电光紫连体裤；proj-90923f76；attempt1 3/3 PASS，$0.003；manifest 只追加 → 12 套；新总览 20261227 保留旧图 |
| exp-20261227-002 | Token 优化二次落地（output/压缩失败/批量入口/固定验收） | token-optimization, compaction, xl-flow-run, xl-context-pack, xl-context-budget, qc-cache | .dsh, AGENTS.md, temp/token-optimization | P0 ratio .45/maxTokens 32000 + budget 计压缩实测+失败估算（output 829,145 / 失败 76→stop）；P1 批量 pack/flow 选择器；P2 subtitles/audio-qc/report/reject/migrate-v5/finalize；P3 qc-spec+hash cache+每阶段 budget；回归 33/33 |

| exp-20261227-003 | 验收机制优化（一张表/一次判/到点停/单一写者） | acceptance, xl-flow-run, verdicts, contact-sheet, claims, review-cache | .dsh/skills/xl-flow-run, xl-clip-review, xl-stitch, xl-verify-evolve, AGENTS.md | flow finish（pending→contact sheet→--verdicts→done）；acceptance.json（pass/warn/fail/pending + blockers action）；4 类硬失败 rubric + clipSha+rubric 判决缓存；claims（locked / stateChangedByOther）；回归 53/53 |
