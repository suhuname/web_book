## 2026-12-27 03:45 · 验收机制优化（一张表、一次判、到点停）

- 触发：用户「这一次核心是优化验收机制」→ 方案原文追加到《web_book_new 影视化 Token 优化方案.md》03:40 节 → 用户「按方案优化」。基线 session-40b：raw 齐→喊停 121 步 / 87,699 output；成片后 99 步 / 68,950 output、read_image 25 次；e25d 并发把同一批写成 verified；flow 只用了 1 次。
- `xl-flow-run` v2→3，新 `flow finish`（同选择器；= `run --stage finish`）：一条命令串 `subtitles → audio-qc → report → 视觉判决 → review --apply-pass → stitch → audio-qc(final) → verify → finalize`。回执三种：`decision:'pending'`（`pendingItems[]` = unit + 1 张 contact sheet）、`done:true`（终点；含 acceptance 摘要/warningCount/artifacts/costUsd）、`blockers[]`（每条带 `action`：reject_unit+reasonCode+frame / rerun_stage / stop_manual）。已 verified 回 `alreadyDone:true`（不重验）。`--dry-run` 只报 wouldRun。
- 新 `lib/acceptance.mjs`：一张 `temp/xl-flow/<id>/acceptance.json`（批量 `temp/xl-flow/acceptance/<batchLabel>.json`）。`decision=pass|pending|fail`（fail 优先→pending→pass）、`counts{pass,warn,fail,pending}`、`items[]`（id/wo/unit/scope/code/artifact/artifactSha/rubricVersion/status/measured/threshold/owner）、`blockers[]`、`pending[]`、`warningCount`、`final{path,sha256,bytes}`。复用 qc.json 全部实测证据（不另起测量）+ 验收专属机械项：成本、重试≤3、来源映射、成片 sha、ASS Dialogue 条数 = subtitleTimings 条数、verified。`warn` 只记录不阻断、不进回执待办。`audio-qc`/`review`/`verify`/`finish` 自动刷新；`status --qc` 读 acceptance 摘要（带 stale 标记）。
- 新 `lib/verdicts.mjs` + `references/acceptance-rubric.json`（id `xl-accept-2026-12-27.1`）：每 unit 1 张 4 帧 contact sheet（ffmpeg select not(mod(n,30))+scale 400:225+tile 4x1 → 1600×225；路径 `temp/xl-flow/<id>/sheets/<unit>-<sha10>.png` 按 clipSha 固化）。只 4 类硬失败：`character_mismatch` / `key_action_missing` / `ghosting` / `watermark_text`（旧「有疑点=reject」作废）。一次 `--verdicts '{"wo/u1":"pass","wo/u2":"code@2"}'`（JSON 或 kv）提交；没列到=仍 pending；非法码/未知 unit/帧号越界 → ok:false 不写缓存。缓存 `temp/xl-flow/review-cache.json`，key=`clipSha|rubricId@sheetSpecVersion`，同字节不重判；旧 verified 沿用旧 clip-review pass（legacy，不重看图）；成片后默认 0 次目视。
- 新 `lib/claims.mjs`：`temp/xl-flow/claims/<id>.json`（owner/pid/token/stage/acquiredAt/heartbeatAt/leaseUntil/ttlMs=180000），`wx` 排他创建，30s 续租，exit 时 token 匹配才释；批量 acquireMany 全拿或全不拿（任一被占 → 释放已拿、exit 3、不 spawn 子进程），子进程 env `XL_CLAIM_TOKEN` 继承校验；被占回 `{ok:false,locked:true,lockedBy}` exit 3 不写。`saveWo()` 写前重读磁盘比对 expected `{updatedAt,stage}`，不符抛 `stateChangedByOther` → 顶层 catch 回 `stateChangedByOther:true` exit 1 不覆盖（subtitles/reject/finalize/migrate 等直写库调用后 syncExpected/reloadWo）。
- 老入口同一引擎：`review` 技术预检后 buildAcceptance → pending 列 sheet（不再凭 `--apply-pass` 放行）；`verify`/`finalize` 非 verified 先 ensureAcceptanceGate（qc.json 缺 final 项而成片已在 → 重算 qc）要求 decision=pass；`audio-qc` 后刷 acceptance；`stitch` 后清掉 route 中 `xl-production-log`/`xl-verify-evolve`，`STAGE_NEXT` stitched/logged=null；verify-evolve 退出交付链（SKILL、agents/verify-evolve.md）。`xl-clip-review` v11→12（硬失败码 + 缓存）、`xl-stitch` v15→16、`xl-verify-evolve` v14→15、`xl-flow-run` 2→3；reject 的 REASONS 加入 4 个视觉硬失败码。
- 文档：AGENTS.md（4928 字符≤5000，常规路径改为 videos→flow finish；pending/done/blockers 处理法）、`agents/context-protocol.md` 第 3 节、`flow-spec.md`（新增 finish / acceptance.json / claims 三节 + review/stitch/verify 更新）、STATUS 版本表、本 CHANGELOG。
- 回归：`temp/token-optimization/acceptance-regression-20261227.mjs` → `ACCEPTANCE-REGRESSION-20261227.json` **55/55**：批量 finish 成功路径（2 单 verified → done、聚合 acceptance、退出后 claims 释放）也纳入；rubric/parse、ch14_seg12 归档 acceptance pass（warn 4 保留不阻断，legacy visual ×3，final sha 绑定）、finish 已 verified 幂等 alreadyDone 且 workorder 字节不变；合成 ch99_seg99 全链：pending 3（3 张 sheet，4 帧）→ invalid verdict 拒 → `ghosting@2` → fail + blockers(action reject_unit reasonCode ghosting frame 2) → 改判 3×pass → done:true + verified + acceptance pass + verify.md/ledger 写入 + 最终 sha 一致 → 再 finish alreadyDone → status --qc 带 acceptance；内存注入 truePeak/subtitle/final fail → 对应 action；claim：他人占用 exit3 且文件不变、stale 租约接管、批量 all-or-none（99 被释放、98 仍 other）；`XL_TEST_SLOW_SAVE_MS=1200` 窗口内改 updatedAt → exit1 + stateChangedByOther + 磁盘 updatedAt 保留/stage 未覆盖。回归结束自动恢复 ledger/PROGRESS/review-cache、删除 ch99 派生目录。旧 `regression-20261227.mjs` 32/33：唯一失败是「migrate-v5 dry-run 21/21 pending v3」——现 ch14 已无 v3 pending（只有 ch14_seg01 verified v3；其余已 v5/verified，是 02:30 之后别的工作改的），非本次回归。
- 未做：没新开真实 xl-video LLM 会话做同型 A/B（目标 raw齐→verified ≤3 步 / 窗口 output ≤8000 / 成片后 read_image 0 / verified 后 0 步）；DSH GUI 仍是 12-25 20:47 启动的旧进程，0.45/32000 需重启 GUI 后才生效。未改价格/阈值(qc-spec 未动)/旧 verified workorder；未花视频费用。

## 2026-12-27 凌晨 · 测试复盘落地（session-956571fd：output / 压测失败 / 验收停不下来）

- 触发：用户「按当前方案继续优化」——《web_book_new 影视化 Token 优化方案.md》文末《2026-12-27 测试复盘与详细落地计划》P0→P3。实测：318 步、assistant output 174,454；83 次压缩只 7 成功、76 失败，合计约 829,145 output（含估算失败 608,000）；44.9 分钟耗在压缩；build-pack/flow/budget 全程 0 次调用；成片后还跑 82 步 / 57,721 output。
- **P0**：`.dsh/xl-video-preset/cordis.patch.yml` 仍 `auto:true`，只把 `thresholdRatio 0.09→0.45`（约 472k）、`maxTokens 8000→32000`，headroom 8000 / retain 12000 不变。`budget.mjs` 重写统计：`assistant` 主循环实测、`compaction.usage` 成功摘要（638,910，其中 output 46,691）、`failedEstimate`（76×8000=608,000 output / 输入 10,594,902），顶层合计 40,782,163 total / 829,145 output；`compactions{started,succeeded,failed}`、`compactionFailed`、`noProgressStreak`；audit/check `compactionFailed>0 → decision:'stop', stop:true`；默认 context 100k→450k。
- **P1**：`xl-context-pack` v1→2：新增 `scripts/batch-pack.mjs` + `xl-flow-run/lib/select.mjs`，`--workorders a,b` / `--chapter --from --count` / `--pending` / `--segments` 生成 `ch14_seg07-11/<stage>.md` 批量包（共享规则一次 + 每单状态，≤6000 字符/≤3000 estTokens），单件=批量=1；`flow.mjs` v1→2：同选择器逐单 spawn 聚合并回 `{total,pass,fail,nextByOrder,needModelDecision,artifacts,costUsd,budget}`，混合状态逐单 next；**不做 preflight 拒绝**。
- **P2**（按 output 分布：写/改脚本 72,270、检查测量 62,128）：收编到 `xl-flow-run/scripts/lib/` + `py/flow_audio.py` + `py/wrap_plan.py`：`subtitles`（faster-whisper 词级对齐→subtitleTimings 全局秒；narration/message 不动；写 wrap-plan；未匹配 needModelDecision；写前备份）；`audio-qc`（`references/qc-spec.json` 固定阈值：ffprobe/EBU/真峰值/VAD/STT 覆盖；`qc-cache.json` 按 clip SHA-256+rubricVersion 缓存；只 fail 交模型）；`report`（从 qc 机械生成 review.md + ≤5 行 reviewNotes）；`reject`（归档旧 clip、clips rejected、只回退该 unit gate_pass / stage=gate / next=xl-happywan；已付 attempts/cost 保留；attemptCount≥3 或超 hardCap 拒绝）；`migrate-v5`（v3→v5 机械转换旁白/手机消息只上字幕；带备份/校验，支持 21 个 v3 pending 的 narration+spoken / narration+message 混合）；`finalize`（costAudit + 候选 verified validate/verify 通过才落盘 → verify.md / ledger / PROGRESS / 经验模板；verify 通过自动调 finalize，回 done:true，不再 `--apply-verified` 手记）；`status --qc` 一张表。
- **P3**：固定验收表 qc-spec（clip 4.99s/854×480/h264/AAC/TP≤−1，成片 15±.05/24fps/-18~-14 warn/相邻差>3 warn；voice STT 阈值 -1.0/0.45、覆盖/精度≥0.75、旁白 VAD 0 段、STT 高置信 0 段）；artifact 哈希缓存；每阶段回执自动调 `budget.mjs audit` 带 budget（`compactionFailed>0` 或 `noProgressStreak≥3` → stop）；`stitch` 后直接 next=`xl-verify-evolve`（production-log 并入 finalize）。
- **文档/回归**：AGENTS ≤5000 字符、`.dsh/agents/context-protocol.md`、skill-index、STATUS 版本表（pack/budget/flow 1→2）、三份 references 更新；`xl-verify-evolve` 未改脚本。回放 session-956 数字对齐（output 829,145、compactionFailed 76、total 40,782,163）；ch14 seg07–11 归档数据 dry-run：批量 pack 1128 estTokens、批量 status 5/5、STT 对齐 15 个 voiced unit 与归档终版 spans 一致、audio-qc 5/5 无 fail（warn 保留）、finalize dry-run validate+verify exit0、migrate-v5 dry-run 21/21 v3 pending 通过。**未改任何视频业务规则/价格/旧 verified 单，未新增视频花费**。

## 2026-12-26 深夜 · Token 优化落地（xl-video 预设 + 上下文协议 + xl-flow-run 固定 CLI，xl-* 49→55）

- 触发：用户 2026-12-26 23:53「落地当前方案的优化」——《web_book_new 影视化 Token 优化方案.md》第二轮方案（上下文由技能按阶段按需整理）。
- 新增 6 个上下文技能（55 个 = 影视 18 + 上下文 6 + 写作 9 + 主站 7 + 旧版 5 + 画布 8 + 技能维护 2）：`xl-context-pack`（build-pack 机械生成 ≤2k token / ≤4,000 字符六段上下文包，规则切片 `references/rules-slices.json`）、`xl-context-budget`（budget start/check/audit/show；决策 continue/compact/newSession/stop；`xl-token-audit` 子命令读会话 usage）、`xl-tool-scope`（check-scope 查预设实际暴露面）、`xl-flow-run`（固定 CLI：status/gate/videos/review/stitch/verify/sync 短 JSON 回执）、`xl-reasoning-tier`、`xl-subagent-budget`。新建 6 个 SKILL.md 均 ≤4KB、description 10–30 字、带 references。
- 预设：`.dsh/xl-video-preset/`（`@local/dsh-xl-video-preset`，`plugin_manager install_bundle` 安装；desktop profile 的 `include:preset-xl-video` active）。`tool-registry-native.allow` 42 项（Windows 实际 41 = I/O 7 + pwsh + job 3 + skill/todo/subagent + memory 4 + OpenTV 23）；`skill-filesystem.includeDefaultRoots:false` + `customSkillDirs:[.dsh/video-skills]` + `tool-skill.excludedSkills`（office + 4 个 host 技能）→ 技能目录 34 个全为影视线；`compaction-basic` thresholdRatio 0.09（1M 窗口约 90k）、headroom/maxTokens 8000、retainTokens 12000，tool-result-pruner 4000/1800/600；`tool-subagent` 只留干净 spawn、maxDepth 1。标准预设未动。
- 工具/技能面：`.dsh/xl-video-preset/sync-video-skills.mjs` 把 `.dsh/skills/xl-*` 去掉 write/web/old 三线后 junction 到 `.dsh/video-skills/`（34 个，不复制）；`check-scope.mjs` 读 preset allow + 会话日志 `request/header.tools`、首条 assistant usage、`session.agentPreset`、`<available_skills>`。
- AGENTS 分家：`AGENTS.md` 18,222 → 4,252 字符（≤5,000；价格铁律原文保留），原「小技能索引 / 工作单总线 / 目录约定 / 谁还管什么 / 验证与自我进化 / 当前进度」原样拆到 `.dsh/agents/` 7 个文件（skill-index 更新为 55 个 + 上下文优化线 6）；新增 `.dsh/agents/context-protocol.md`（pack → 阶段技能 → flow-run → budget 主线、阶段边界、预算、档位、子代理）。备份 `temp/token-optimization/backup/AGENTS.original.md`。`check-skills.mjs` 改读 `.dsh/agents/skill-index.md`，增 AGENTS ≤5000 字符 / 按需文件 / 分组上下文 6 的校验；`xl-verify-evolve` 13→14、`xl-skill-authoring` 5→6、`xl-skill-compose` 7→8（只改索引路径）。
- 验收（$0 视频；只测试会话花了模型 token）：`check-skills.mjs` 通过（55 个）；validate+verify ch14_seg06 通过；临时拷贝 ch14_seg06 跑 `flow gate`（check-only → --apply-pass → next xl-happywan）与 `flow videos --dry-run`（3×$0.0095=$0.0285，不提交）、review precheck、stitch dry-run；隔离副本 ch98_seg06 真跑 `flow stitch`（ffmpeg 15.000s/854×480/24fps/h264+AAC，audio-qc 过，$0）、validate+verify 过、`--apply-verified`；`flow sync --dry-run`（6 节点）通过。测试后删掉 ch98 隔离输出目录，真实工作单/成片未动。
- 新 xl-video 测试会话（session-1c055970-973e-4498-b373-39016556e1fe，临时 web 实例同 preset + desktop 同款 memory/OpenTV MCP overlay；标题「（测试）xl-video 预设 · 23.4k 首轮」）：`agentPreset=xl-video`、41 tools（allow 42 − Windows 无 bash）、unlistedTools 0、技能 34 个全在 video-skills、无 office/4 host 技能；首条 request/header 工具定义权重 50,938→10,414（同法估），首步 context **23,386** tokens（计划基线 73,642 → −68.2%），首步 total 23,571 / output 185；`budget.mjs audit` 同数。`session/selectModel low` 成功（`medium` 被 deepseek-flash 拒：session/model-unavailable → 档位改为 low/high/max，无 medium）；推理档仍是会话级手选，无 preset 级默认。
- 未做 / 边界：没有真实跑一轮完整影视任务 A/B（不花视频钱）；compaction 在 xl-video 预设里已加载且会话正常（配置有效），但未把测试会话推到 90k 去实际触发一次压缩；`flow frames`（首帧）不在 CLI（仍交 xl-firstframe 手工/模型流程）；flow review 不做 STT/视觉判断、stitch 不自动做长字幕换行计划（可放 `temp/xl-flow/<id>/wrap-plan.json`）、不做 convert（v3→v5 一次性历史迁移）；xl-video 测试是在临时 web profile + MCP overlay 上测的（未在桌面窗口另开会话）；未做 git commit。

## 2026-12-26 深夜 · v13：点名局部返工可 unit 级 `subtitleConvention` 覆盖（xl-verify-evolve 12→13）

- 触发：用户发 ch14_seg01 u3 预览「这个片段重新生成，规则已经改了，手机消息不用念出来」。原单 `params.subtitleConvention=v3`（u1/u2 按旧规），只把 u3 按 v5 重做为「消息 + 旁白只上字幕、不念」→ 同段需要并存 v3 旧 unit 与 v5 新 unit。
- 改动：`verify-workorder.mjs` 引入 `convFlags` / `flagsOfUnit`：unit 有 `subtitleConvention` 就覆盖 `params.subtitleConvention`（未写=继承）；inner / narration / message / prompt / ASS 检查都按该 unit 的约定走；voiceCast 旁白检查看 anyV5。`workorder.schema.json` 的 units.items 增可选 `subtitleConvention`（v2/v3/v4/v5）；`_shared/workorder.md`、`verify-spec.md`、`xl-verify-evolve/SKILL.md`（12→13）同步；旧版存档 `xl-verify-evolve/archive/xl-verify-evolve/v12/`（重建后字节数与改前 23881 / 3983 / 7743 一致）。
- 回归：ch13_seg38（v3 verified）validate + verify 通过；负例（复制 ch13_seg38，仅给 u1 加 `subtitleConvention:"v5"`，其 prompt 仍写旁白原文）validate 通过、verify 只报 u1 的两条 v5 旁白 fail（其余 unit 仍按 v3 不误报）→ 证明 override 生效且不污染别的 unit；`check-skills.mjs` 通过（49 个）。
- 边界：仅验证器 / 契约兼容扩展，不改旧单、旧成片，不调模型；同段允许并存旧规 unit 与新规 unit，`checks[]` / `review.md` 要写明范围。
- 实跑：ch14_seg01 u3 按 v5 局部返工完成（u1/u2 旧 v3）→ 重新验证 alidate-workorder + erify-workorder 通过（0 警告），workorder stage=verified / costUsd $0.0505；成片 ssets/renders/ch14/ch14_seg01_15s.mp4 15.000s / 854×480 / 24fps / h264+AAC；u3 STT(VAD) 0 段语音（旧 v1 3 段）；详见 xl-verify-evolve/cases/CASE-20261226-ch14-seg01-u3-v5-rework.md。并发外部操作误触发 u3 take2（prompt 截断，$0.0095）已如实记 attempts failed、不采用。

## 2026-12-26 晚 · v5：旁白只上字幕、不再念（不写进视频生成提示词）

- 触发：用户「改下旁白也不用念出来，只需要字幕显示就好，这个也不用在视频生成的时候做，后期加字幕的时候会处理」。
- 口径（v5，新单起；旧 v2/v3/v4 单与旧成片不回改）：`kind:"narration"` 仍保留（speaker `旁白`、第三人称原文），`subtitle` / `subtitleTimings[].text` / ASS 照旧用 `【原文】`；**只上字幕、不念**——15 秒 / 5 秒 prompt 不写旁白原文，也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句；旁白不进 `delivery` / `voiceCast`，`xl-dialogue-voice` 不写 cue、不验声，`xl-clip-review` 不验旁白人声；`xl-stitch` 按 `subtitleTimings` 显示时段后期烧【】字幕。声音 = 人物说话声（对白 + 内心独白）+ 音效。新单默认 `params.subtitleConvention="v5"`（`xl-workorder-init`）；旧 v3/v4 单的旁白仍照旧念、旧 v2/v3 单的 message 仍照旧念、不回改。
- 改动（12 个 xl-* version +1）：`xl-workorder-init` 5→6（默认 v5）；`xl-storyboard-beats` 7→8（旁白只上字幕、不写进提示词）；`xl-storyboard-prompts` 9→10（check-prompts 增 v5：旁白原文 / 朗读句不进提示词、呈现=后期字幕；旧 v3/v4 仍验念出）；`xl-unit-plan` 11→12（narration 只上字幕【】、不进 prompt / delivery，params v5）；`xl-dialogue-voice` 10→11（narration 不进 voiceCast / delivery / cue、不验声；check-voice 判 v5 narration 带 delivery 或 voiceCast 含旁白 fail）；`xl-ambient-sound` 8→9（旁白不算说话声）；`xl-video-gate` 11→12（旁白只上字幕不念；prompt 无原文 / 朗读句，无 delivery / voiceCast / 验声）；`xl-happywan` 9→10；`xl-clip-review` 10→11（不验旁白人声）；`xl-stitch` 14→15（旁白【】按 subtitleTimings 显示时段烧，不对出声点）；`xl-verify-evolve` 11→12（verify-workorder 新增 v5 旁白检查：只在 subtitle / timings / ASS【】，prompt 无旁白原文 /「旁白 / 叙述者」声线句，无 delivery / voiceCast）；`xl-skill-compose` 6→7（旁白不排 dialogue-voice）。
- 共享契约 / 文档：`_shared/workorder.md`（字幕约定 v2→v5、旁白只上字幕、prompt 所有权）、`workorder.schema.json`（subtitleConvention 加 `v5`）、`AGENTS.md`（含人物声音 / 声音段）、`data/xl/voice-cast.md`（旁白声线标为仅旧 v3/v4 单用）、相关 SKILL / references / checklist、`_evolution/STATUS.md` 版本表；备份 `temp/xl-v5-narration-subtitle-only-20261226/backup/`；旧版归档 `xl-verify-evolve/archive/<skill>/v<旧>/`。
- 回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 通过（49 个）；`node temp/xl-v5-narration-subtitle-only-20261226/regression/test.mjs` 全部通过：v5 正例 validate + verify + check-prompts 过；反例全被拦（prompt 仍写旁白原文 / 朗读句、narration 带 delivery、voiceCast 含旁白、字幕缺【】、呈现仍写画外音、ASS 缺【】）；v3 / v4 旧单（含真实 ch13_seg06 v3 旁白仍念、ch13_seg02 v2）不误报；check-voice v5 narration 无 delivery 过 / 带 delivery fail / voiceCast 含旁白 fail；new-workorder 默认 v5。v2 / v3 回归重跑通过；v4 回归的 new-workorder 默认断言改为 v5 后重跑通过。250 张工作单未动（validate 246 过；4 张 ch14 在制单原有 `attempts[].jobId` 类型报错非本次引入）。
- 未做 / 边界：旧 v2/v3/v4 单与已出成片不回改（ch13 的 v3 旁白仍念；ch14 现存 32 张仍 v3）；没有重新生成任何视频、没有调模型，$0。

## 2026-12-26 晚 · v4：手机消息只上字幕（发送者：原文）、不再念

- 触发：用户「之前说发的手机消息需要对应角色读出来，这条去掉，因为去当前模型还是有些太复杂，后续发消息只需要字幕显示，只需要在消息前面加上角色名」。用户确认：**只改新单规则，ch14 两单不动**（`ch14_seg01` / `ch14_seg14` 仍 v3、仍按旧规念）。
- 口径（v4，新单起；旧 v2/v3 单与旧成片不回改）：手机消息 `kind:"message"` 只上字幕、不念；`dialogues[]` 仍写 `speaker`=发送者本人名（不带「·消息」后缀）、`text`=原文；**字幕显示 `发送者：原文`**（全角冒号，例 `顾深：到了说一声。`、不加括号）。`units[].subtitle` 的消息行带前缀；`subtitleTimings[]` 消息条写 `kind:"message"`, `sender`, `text`=原文, `displayText`=`发送者：原文`, `render:true`，可沿用 ch11 消息卡 `style:"Message"` + 名字加粗；入点跟画面里手机亮屏 / 消息出现，不对画外音。**不念**：15 秒 / 5 秒 prompt 不写消息原文、不写「手机消息语音 / 本人念出 / 画外音」朗读句（画面只写手机亮屏、不要屏幕可读文字）；消息不进 `voiceCast` / `delivery`，`xl-dialogue-voice` 不写 cue，`xl-clip-review` 不验消息人声。`inner` 仍 `（…）`、`narration` 仍 `【…】` 且照旧念。新单默认 `params.subtitleConvention="v4"`。
- 改动（12 个 xl-* version +1）：`xl-workorder-init` 4→5（默认写 v4）；`xl-storyboard-beats` 6→7（消息 `X：原文`、只上字幕）；`xl-storyboard-prompts` 8→9（台词表消息行 `字幕文案`=`X：原文`、`呈现`=后期字幕；check-prompts 增 v4：prompt 不得有消息原文 / 朗读句、缺前缀 fail）；`xl-unit-plan` 10→11（message 带前缀 subtitle / displayText，不进 prompt / delivery）；`xl-dialogue-voice` 9→10（v4 message 不进 voiceCast / delivery / cue、不验声；check-voice 判 v4 message 带 delivery fail；voice.md speaker 只算被念的）；`xl-ambient-sound` 7→8（去掉手机消息语音措辞）；`xl-video-gate` 10→11（过闸核消息只上字幕、prompt 无原文 / 朗读句）；`xl-happywan` 8→9；`xl-clip-review` 9→10（不验消息人声；旧 v2/v3 仍验）；`xl-stitch` 13→14（消息烧 `displayText` 消息卡、入点跟手机亮屏）；`xl-verify-evolve` 10→11（verify-workorder 对 v4 核 `发送者：原文`（subtitle / displayText / ASS）、prompt 无消息原文 / 朗读句、speaker 本人名、timings kind/sender/displayText）；`xl-skill-compose` 5→6（措辞）。
- 共享契约 / 文档：`_shared/workorder.md` 字幕约定 v2→v4；`workorder.schema.json`（subtitleConvention 加 `v4`、subtitleTimings 补 kind/sender/displayText/render 字段说明）；`data/xl/voice-cast.md` 删除「手机消息语音」段、改「只上字幕」段；`AGENTS.md` 铁律；相关 SKILL / references / checklist；`_evolution/STATUS.md` 版本表；旧版归档 `xl-verify-evolve/archive/<skill>/v<旧>/`；备份 `temp/xl-v4-message-subtitle-20261226/backup/`。
- 回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 通过（49 个）；`node temp/xl-v4-message-subtitle-20261226/regression/test.mjs` 全部通过（v4 正例 validate+verify+check-prompts；反例：subtitle 缺前缀、timings 缺 displayText、prompt 仍写消息原文 / 朗读句、speaker 带消息后缀、像消息但 kind 不是 message、ASS 缺「发送者：」前缀 全被拦；旧 v2/v3 fixture 与 ch13_seg02 / ch7_seg02 verify 仍过；check-voice v4 message 无 delivery 过 / 带 delivery 拦；new-workorder 默认 v4；ch14 两单仍 v3）；v2 / v3 回归脚本重跑通过。全程 $0、不调模型、不改旧成片、不改 ch14_seg01 / ch14_seg14。

## 2026-12-26 晚 · 长字幕换行（xl-stitch v13 + xl-verify-evolve v10，$0 只重烧）

- 触发：用户反馈 ch13 seg06 字幕过长超出屏幕（截图「【星澜文化的团队被安排在靠前的桌位。…】」），「这种可以换行处理，不用重新生成视频，用脚本改下字幕就行」。
- 处理：只改 5 段 ASS 显示层——7 行长字幕按标点插入 ASS `\N`（seg06×2、seg07×1、seg08×1、seg09×2、seg10×1）；Microsoft YaHei 28 量宽，换行后每行 ≤760px（854 屏宽 − MarginL/R 30 = 794）；不改 `dialogues[].text` / `subtitleTimings[].text` / 时间码 / 台词，不重生成视频、不花钱。
- 重烧：既有 `data/xl/ch13/segXX/concat.mp4` + 旧成片音轨 `-c:a copy` → 15.000s / 854×480 / 24fps h264+AAC，音轨 MD5 与旧成片一致；preview 重出；旧 ASS / 成片留 `data/xl/ch13/segXX/_backup_subtitle_v1/`。seg06 原成片被 PotPlayer 占用 → 曾暂存 `assets/renders/ch13/ch13_seg06_15s_wrap.mp4`，用户关闭后已换回规范名 `ch13_seg06_15s.mp4`（hash 同、删 wrap、deliverables.finalPath 已恢复）；其余 4 段原地覆盖。
- 技能改动：`xl-verify-evolve` 9→10（verify-workorder 的 `plainAss` 比对先去掉显示层 `\N`，再比原文 / 括号；verify-spec 加「ASS 显示层换行」注）；`xl-stitch` 12→13（`references/stitch-sop.md` §7 长字幕换行规范：只在标点后断行、≤760px、只改 ASS、音轨 MD5 不变、preview 两份重出、播放器占用时另存 `_wrap`）；旧 SKILL 归档 v9 / v12；STATUS 版本行同步。
- 证据：5/5 再次 validate + verify-workorder 通过（0 warn），成本仍 $0.1585（无新增 attempts）。脚本 `temp/xl-ch13-rest/wrap-subtitles.py`、`wrap-plan.txt`、`wrap-report.json`；`data/xl/ch13/BATCH_REPORT_06-10.md` 追加「字幕过长换行返工」；case `CASE-20261226-subtitle-wrap-ch13.md`。

## 2026-12-26 傍晚 · v3：旁白 vs 内心独白（归属四问 + 当前状态描述归旁白）

- 触发：用户「旁白和人物内心独白需要分清楚，调整下技能……人物内心独白只知道当前发生的和已经发生的事情……未发生的事情应该是旁白，不需要人物内心独白……人物不知道的事情也不能用内心独白」；随后追加「像这种人物当前状态的描述，也属于旁白，不用人物用内心独白念出来」（配图字幕「（我的眼眶红了，声音颤抖得厉害。）」）。只改技能 / 契约 / 验证器，旧段不回改，不重生成，$0。
- 口径（新段起）：**归属四问**——① 是人物**心里的话 / 念头**吗？② 谁的视角（只能本人）？③ 该角色**此刻**知道吗？④ 已发生 / 正在发生，还是未发生 / 全知？四问全过才可 `kind:"inner"`；角色说出口的 → `spoken`（逐字正文）；其余 → **`kind:"narration"` 旁白**（第三人称）。**人物当前状态 / 神态 / 表情 / 生理反应 / 动作 / 处境的客观描述 = 旁白**（例「我的眼眶红了，声音颤抖得厉害。」→ 旁白、第三人称「林晚的眼眶红了……」；即使第一人称、角色本人知道也一样）。
- 新第四类 dialogue `narration`：speaker 固定 `旁白`、第三人称、**也要念出来**——独立「旁白声线」画外音（`data/xl/voice-cast.md` 新增；不是角色声线、不套内心独白声线、干声无回音）；字幕用全角方头括号 `【…】`（内心独白仍 `（…）`、对白 / 消息不加括号）；`subtitleTimings[].speaker:"旁白"`；prompt 写 `旁白，沉稳清晰的叙述声，音高中等，标准普通话，语速平稳，音量中等。画外旁白，叙述者声音，不是任何角色；画面中人物嘴唇闭合、不对口型：“原文”`。声音 = 人物说话声（对白 / 内心独白 / 手机消息）+ 旁白 + 音效；仍不写 BGM，negative 不压「旁白」「回音／混响」。
- 新单默认 `params.subtitleConvention:"v3"`（xl-workorder-init）；v3 继承 v2（inner `（）`、手机消息必须发送者本音画外念出）；旧 v2 / 无字段旧单不按 v3 强检、不回改。
- 改动（13 个 xl-* version +1）：`xl-workorder-init` 3→4（默认 v3）；`xl-storyboard-beats` 5→6（归属四问 + 状态描述归旁白）；`xl-storyboard-prompts` 7→8（旁白行 / 字幕【】 / prompt 旁白声线；check-prompts 增旁白断言 + 内心独白疑似预叙 / 状态 / 动作描写 warn）；`xl-unit-plan` 9→10（`kind:"narration"` + 字幕规则 + 模板）；`xl-dialogue-voice` 8→9（narration delivery/cue + check-voice 旁白断言 + 旁白独立 voiceCast）；`xl-ambient-sound` 6→7（旁白语音并入「额外人声」、不写「旁白」负向）；`xl-video-gate` 9→10；`xl-happywan` 7→8；`xl-clip-review` 8→9（听独立旁白声线、不是角色声线）；`xl-stitch` 11→12（旁白 `【…】` 字幕）；`xl-verify-evolve` 8→9（verify-workorder：v3 narration 检查、ASS 检查、疑似预叙 / 状态描写 warn）；`xl-narration-to-inner` 3→4（只改角色此刻知道的心里话；状态 / 预知 / 未知保留旁白、不硬转）；`xl-skill-compose` 4→5（旁白可选项 / 措辞）。
- 共享契约 / 文档：`_shared/workorder.md`「旁白 vs 内心独白」大节 + `workorder.schema.json`（kind 加 `narration`、subtitleConvention 加 `v3`）；`data/xl/voice-cast.md` 新增「旁白声线」；`AGENTS.md` 铁律；相关 SKILL.md / references / checklist；旧 SKILL.md 归档 `xl-verify-evolve/archive/<skill>/v<旧>/`；备份 `temp/xl-v3-narration-20261226/backup/`。
- 回归：`check-skills.mjs` 通过（49 个）；`node temp/xl-v3-narration-20261226/regression/test.mjs` 通过（v3 旁白正例 validate+verify+check-prompts；3 反例 verify+check-prompts 拒；2 警告例；check-voice 3 例；旧单 ch13_seg02 / ch12_seg01 / ch7_seg02 verify 仍过）；`node temp/xl-v2-regression/test.mjs` 通过（顺手修 ch11 ASS 已带括号后旧测试 makeAss 叠双括号的陈旧 fixture）；217 张工作单 validate 全过；未改旧工作单 / 不成片 / 不花钱。
- 未做：不批量回改旧段 / 旧 inner，不自动把旧 `kind:"inner"` 改 narration（包含截图那句）；要旧章回改另说。

## 2026-12-26 早晨 · 第十章内心独白字幕补全角括号（沿用 xl-subtitle-parens v2）

- 触发：用户「第十章也调整下」（承接第十一章）。用刚升 v2 的 `xl-subtitle-parens` 原样跑 ch10（无新脚本改动/无版本 bump），$0、不重生成、不改正文；旧 `params.subtitleConvention` 不补写。
- 结果：ch10 23 段中 **21 段**有 `kind:"inner"` 并重烧；**48 条独白原文 → 48 条字幕行**全部新加全角括号（新加 48 / 原有 0），对白 41 条不加；ASS 共 89 行。**seg10（3 对白）、seg19（5 对白）无 inner → SKIP**，不重烧、不备份、不写 check、画布节点未动。本批无消息卡、无拆行独白、无 raised。成片仍 15.000s/854×480/24fps/h264+AAC 48k；逐段 `-c:a copy`、audio stream SHA-256 同旧；`dialogues[].text`、prompt、costUsd、attempts、stage、next、route、subtitleConvention 未动。v2 的行号式 `_preview_u` 自动识别生效；重抽 4/5/7 张旧名预览。
- **备份 / 报告**：`data/xl/ch10/_backup_subtitle_v1/`（默认目录本批首次使用）；`data/xl/ch10/RESUBTITLE_INNER_REPORT.md`；QA `temp/xl-subtitle-parens/ch10/qa*`、候选/脚本在 `temp/xl-subtitle-parens/ch10/`。
- **同批 Canvas 同步（$0）**：上传 21 段新成片 → 替换 `proj-2532c180 / canvas-1` 的 `s{SS}-final.outputAssets` → 回读 sha/size 全等；workorder 新增 `deliverables.openTvAssetId/RelativePath/Sha256` 三指针（其它 deliverables/updatedAt 未动）。seg10/seg19 节点 sha 与本地未改成片一致。rev `85c04acf…` → `411dd064…`；快照 `_backup_subtitle_v1/canvas-before.json` / `temp/xl-subtitle-parens/ch10/canvas-after.json`；脚本 `temp/xl-subtitle-parens/ch10/sync_canvas.mjs [--restore]`。
- **验收**：`--check` OK（21 段 / 48 行）；`validate-workorder` 23/23 PASS；`verify-workorder` **21/23 PASS（0 警告），seg01 FAIL 6 + seg02 FAIL 4**——全是改前旧 prompt 静态断言（u* prompt 的内心独白没写「更重的回音/混响」「更轻/更内收/气声的别声线」），对改前备份工作单重跑 verify 同样失败 → **历史遗留、不是本批字幕改动引入**；按技能硬规则不改 prompt，留作另项（若补 prompt 也只是字面，不等于音频已重配）。摘要 `temp/xl-subtitle-parens/ch10/verify-node-summary.txt`；48 条候选/交付 QA 逐条看过，全角括号完整、无裁切。

## 2026-12-26 早晨 · 第十一章内心独白字幕补全角括号（xl-subtitle-parens v1→v2）

- 触发：用户「把第十一章的字幕按照规范调整下，角色内心的独白要用括号括起来」。只做已点名旧章的字幕括号重烧，$0、不重生成、不改正文；旧 `params.subtitleConvention` 不补写。
- 结果：ch11 23 段里 **22 段**有 `kind:"inner"` 并被重烧；**56 条独白原文 → 57 条字幕行**全加全角括号（新加 57 / 原有 0），对白 39 行 / 消息卡 13 行不加。seg16 只有 7 条对白、无独白 → SKIP 不重烧。ASS 共 109 行（另 4 条 `render:false` 原画面气泡不叠、跳过）。成片仍 15.000s/854×480/24fps/h264+AAC 48k；逐段 `-c:a copy`、audio stream SHA-256 同旧；`dialogues[].text`、prompt、costUsd、attempts、stage、next、route、subtitleConvention 未动。
- **拆行独白**：seg03 u3 一条 inner 原文被 timings 拆成 10.80–12.50 与 13.36–14.66 两条；两条片段各自包 `（…）`（`（他的目光还落在我脸上，）` / `（像在等我再说点什么。）`），`unit.subtitle` 整句包括号，不改 timing/原文。脚本按 `speaker 内心独白 + 按序拼接 == inner 原文` 校验，不再假设 inner↔timing 只能一对一。
- **消息卡批次后兼容**：ch11 上一批已把 7 段消息改为消息卡（`displayText` 带发送者前缀、ASS 行内 `{\b1}…{\b0}` 加粗；`render:false` 内嵌气泡不叠）。v2 的 `ass_texts` 去全部覆盖标签，`expected_ass_texts` 取 text/displayText 并跳过 suppressed；消息卡/气泡显示文字与 `displayText` 等字段一律不动、不加括号。`innerTotal=57` 是字幕行口径，另记 `innerDialogues=56`。
- **预览/备份适配**：ch11 交付 `_preview_u1..uN` 是渲染 ASS 行号（N 可 >3 个 unit）；`preview_u_line_indexed()` 自动识别并逐条点重抽（消息用 displayStart/End），只重抽旧有名字 + build 另出 s 名；seg22 两条 `placement:"raised"`/`Style:Elevated` 的 QA 裁切提高到 y=300 以免漏图。前一批的 `data/xl/ch11/_backup_subtitle_v1/` 不动；本批独立 `--backup-dir data/xl/ch11/_backup_subtitle_parens_v1`，报告的回滚命令带该参数；无 inner 段 SKIP。
- **同批 Canvas 同步（$0）**：API 上传 22 段新成片→替换章节画布 `s{SS}-final.outputAssets`→回读 sha/size 全等；workorder 仅 `deliverables.openTvAssetId/RelativePath/Sha256` 三指针更新（check_all 只豁免这三个键，其余 deliverables 仍深等）。seg16 节点未动；快照 `_backup_subtitle_parens_v1/canvas-before.json` / `temp/xl-subtitle-parens/ch11/canvas-after.json`；rev `a4fb5d23…` → `de441305…`；脚本 `temp/xl-subtitle-parens/ch11/sync_canvas.mjs [--restore]`。
- **技能 v1→v2**：改 `.dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py`（消息 displayText/render:false、拆行 inner、无 inner SKIP、line 预览、raised QA、独立 backup-dir 回滚提示、deliverables 指针豁免）+ `tests` 13 tests（原 9 + 4 新）；`SKILL.md` + `references/subtitle-parens-sop.md` §10；旧版存 `xl-verify-evolve/archive/xl-subtitle-parens/v1/`（SKILL.md 3250 B + 旧脚本/SOP）；STATUS v1→v2。
- **验收**：`--check` OK（22 段 / 57 行）；23/23 `validate-workorder` + `verify-workorder` PASS 0 warn；`test-subtitle-parens.py` 13 tests OK；`check-skills.mjs`；57 条带标签候选 QA + 交付 QA 图均逐条看过全角括号/安全区（`temp/xl-subtitle-parens/ch11/qa_preview/`、`qa/`）。报告 `data/xl/ch11/RESUBTITLE_INNER_REPORT.md`。
- **未做 / 遗留**：未改 timing、画面、音频、prompt、正文、旧 ch8。QA 发现 seg12 u2 内心独白 6.82–9.69 与 AI 原画面自带气泡「快了。一起走？」重叠，旧成片（上一批消息卡处理留下）已存在，不是本批引入；本批严格只包括号、不改样式/位置，如需修复另开布局返工（可参考 seg22 Elevated 上移）。

## 2026-12-26 · 新增 xl-subtitle-parens（旧章内心独白字幕批量补全角括号）

## 2026-12-26 凌晨 · ch9 v4 独白重录 14 条 + 独白字幕加（）（xl-narration-to-inner v2→v3）

- 触发：用户发 14 条字幕截图「这些文本需要重新生成，人物音色偏离比较严重。同时人物内心独白需要用（）框起来和人物实际说话在字幕上要区分开来」（补充：都是第九章）。
- 查因：用 CAM++（`E:/Project/index-tts/checkpoints/hf_cache/campplus_cn_common.bin`）对克隆参考音打分，选中的 14 条 mean sim_ref **0.365**，其余 62 条 0.596（Qwen 自带 speaker encoder 无区分力，全是 0.94+）；同参考音默认采样（temp 0.9）多次生成 sim_ref 0.20–0.75 波动大 → 原批次 14 条偏低是采样噪声。
- 做法（$0）：Qwen3-TTS 0.6B 同参考音每条重生成 6–14 候选（仅保留时长能进原空档的），按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优，14 条 0.365 → **0.665**；全章 86 条独白字幕加全角括号（76 配音 + 10 未配音 `speaker:"字幕"` 第一人称独白），对白/手机消息不加；不改 `dialogues[].text`/prompt；**不给旧单补 `params.subtitleConvention`**（ch9 有手机消息字幕而无 kind=message，v2 强检会 fail seg30 u2/seg31 u1）；35/35 从 concat.mp4 + v3 净底床（`temp/ch9-music-scan/segNN_bed_clean.wav`）+ TTS（逐条 −21.5 LUFS）重混重编码；备份 `data/xl/ch9/segNN/_backup_v3/`（旧 TTS 干声 `_backup_v3/voice/`）。
- 技能：`xl-narration-to-inner` 2→3（SKILL 加「已出片段二次返工」规则 + references §9 完整做法/坑）；`xl-subtitle-parens` 不改（它只换字幕、AAC 直拷；本次同时要重录 TTS 音频必须重混，故用 narration-to-inner 合并做）。
- 验收：35× validate-workorder + verify-workorder PASS、0 警告；ASS 86 条独白全带（）且无对白/消息误加；14 条新干声 faster-whisper 回读逐字命中；抽帧核括号在 Microsoft YaHei 正常显示。证据 `data/xl/ch9/BATCH_REPORT.md` §独白重录 14 条、`data/xl/ch9/segNN/voice.md` §v4、`temp/ch9-inner-v3/`。$0，costUsd 未变（$1.115）。

- 触发：用户「把当前字幕批处理部分也做成单独的技能」（承接第八章 25 段 / 56 条内心独白字幕加 `（）` 的批量批处理）。
- 新增 `.dsh/skills/xl-subtitle-parens/`（version 1）：`SKILL.md`（操作卡）+ `references/subtitle-parens-sop.md` + `scripts/resubtitle_inner_parens.py` + `scripts/test-subtitle-parens.py`。
- 职责边界：只给旧章 `dialogues[].kind=="inner"` 的字幕补全角括号并重烧（`subtitle` / `subtitleTimings[].text` / ASS / 成片 / 预览）；不改 dialogues/prompt/clips/音轨/成本/attempts/stage，不碰手机消息和 `speaker:"字幕"` 旧旁白，不把旧单升级 `subtitleConvention=v2`。$0，不调用生成模型。
- 脚本从 ch8 一次性脚本泛化为 `--chapter N`，自动发现 `ch{N}_seg*.json`；`--build` 候选（可 `--only`）→ `--apply`（先备份 `_backup_subtitle_v1/` → 重烧 → 内置 check → 报告）→ `--check` / `--restore`。从 `concat.mp4` 取视频、旧成片 AAC `-c:a copy`（audio stream hash 必须等于旧成片）；逐段写 `checks[]`（id=`resubtitle-inner-parens-v1`）；带括号旧 v2 行跳过（幂等），支持部分已带括号的旧章增量补全。
- 登记：`check-skills.mjs` groups.film 加名并核对计数；`AGENTS.md` 48→49 / 影视 17→18 / 索引第 18 行 / 目录行 / 「谁还管什么」；`STATUS.md` 加版本行 `xl-subtitle-parens | 1`；`.hermes/skills/xl-subtitle-parens` 外链自动补。
- 回归：`test-subtitle-parens.py` 9 tests 正反例通过；隔离 fixture（ch8_seg01 原始 pre-paren 备份，`--root` 指向）`--chapter 8 --build/apply/check/restore` 全过，候选 sha 与真实已交付 seg01 成片一致，重建返回 SKIP，坏 dialogue 文本 build 退出 1；真实 ch8 用 `--work-dir temp/ch8-resubtitle-inner --check` 仍通过（25 段 / 56 条）；`check-skills.mjs`。
- 未做：未把本技能应用到其它章（ch9–ch11 等），未改任何旧章成片/工作单；第八章仍保留当时执行报告与备份，不改 v2 规则。

## 2026-12-26 · 字幕括号（）+ 手机消息必须念出来（v2，新段起；旧段不回改）

- 触发：用户「后续要注意人物内心独白需要用（）框起来和人物实际说话在字幕上要区分开来，同时角色发的手机消息不会读出来，需要改成和台词一样让人物读出来，因为有时候会不知道这个消息是谁发的」。
- 口径（新段起，已出成片 / 旧工作单 / 正文 / 分镜都不回改）：**内心独白字幕行用全角圆括号包住** `（我……）`，对白与手机消息字幕不加括号；括号只进 `subtitle` / `subtitleTimings[].text` / ASS，不进 `dialogues[].text` 与 prompt 引号原文。**角色手机消息必须念出来**：`dialogues[]` 新增 `kind:"message"`（`speaker`=发送者本人名、`text`=消息原文），由**发送者本人的固定声线画外念出**（平时声线、干声、无回音、不套「内心独白声线」）；收信人 / 画面人物嘴唇闭合、不对口型。不再写「无语音 / 消息字幕」。
- 新单标记 `params.subtitleConvention="v2"`（`xl-workorder-init` 默认写入），`workorder.schema.json` 加 `dialogues[].kind="message"`、`params.subtitleConvention`、`subtitleTimings` 契约。验证器只对 v2 强检，旧单没有该字段不受影响。
- 改动：`xl-workorder-init` 2→3；`xl-storyboard-beats` 4→5；`xl-storyboard-prompts` 6→7（check-prompts 加 v2 独白字幕括号 + 消息念出断言）；`xl-unit-plan` 8→9；`xl-dialogue-voice` 7→8（check-voice 接受 message 并检 cue）；`xl-ambient-sound` 5→6（措辞含消息语音）；`xl-video-gate` 8→9；`xl-clip-review` 7→8（验声：发送者本音逐字念出）；`xl-stitch` 10→11（独白带括号、消息不带、入点对发送者画外音）；`xl-verify-evolve` 7→8（verify-workorder 对 v2 强检 subtitle/timings/ASS 括号、message prompt 断言）；`xl-narration-to-inner` 1→2（以后新做的 v2 返工也用括号，旧 v2 不动）。`AGENTS.md` 铁律、`_shared/workorder.md`、`data/xl/voice-cast.md` 同步加规则；STATUS 版本表更新。
- 回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 通过（48 个）；`node temp/xl-v2-regression/test.mjs` 通过（ch11_seg22 按 v2 改写的正例 verify+check-prompts 通过；6 反例全被拦：独白 subtitle/timings/ASS 缺括号、手机消息仍写「无语音」、message 误标 spoken、prompt 没写念出；旧单 ch11_seg22 / ch7_seg02 verify 仍通过；new-workorder 默认写出 subtitleConvention=v2）。全程不花钱、不重生成、不动旧成片。
- 旧版快照：11 个改前 `SKILL.md` 存 `xl-verify-evolve/archive/<skill>/v<旧版本>/SKILL.md`（字节数与改前一致）。

## 2026-12-25 晚 · 第九章 ch9_seg01–35 批量去背景音乐（xl-music-removal 第二次批量）

- 触发：用户「把第九章的背景音乐也去了」。范围 ch9 seg01–seg35（105 unit；seg18 无 TTS 为 v2，其余在 v2 内心独白版上出 v3）。
- 做法同 ch8：无对白 58 unit HPSS 只留 percussive + 无谐波底噪床；有对白 47 unit htdemucs vocals + 底噪床；TTS 干声 −21.5 LUFS（与 v2 render_*.json 逐条吻合）；amix normalize=0；post 0.8–2.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。$0、画面/字幕/人声不动。
- 新经验落 `xl-music-removal/references/music-removal-sop.md`：①有对白判定以 v1 ASR 词时标为准（ch9 seg13/17/07/20/26 有工作单未列但 HappyWan 原带真有的现场人声）；②验收 ASR 要用 48 kHz 立体声解码（16k 单声道会让 whisper 漏弱词：seg12「林婉」、seg02 周明两句）；③无 TTS 分段（seg18）用 `[bg]anull`、缺 voicePatch 时补建、备份指 `_backup_v1/`；④处理后 Hfrac 复核（58 unit → ≤0.151）与语音区 rms 对比 v1（多数 −0.0~−0.8 dB）。
- 结果：35/35 成片 15.000s/854×480/24fps/360 帧/h264+AAC 48k，−17.7~−17.9 LUFS、TP −5.5~−1.6 dBTP；35× validate/verify PASS；每段 `_backup_v2/`（seg18 用 `_backup_v1/`）；证据 `data/xl/ch9/BATCH_REPORT.md` §去背景音乐、`data/xl/PROGRESS.md`；脚本 `temp/ch9-music-scan/`。



## 2026-12-25 晚 · 新增 xl-music-removal（旧段去背景音乐）+ 第八章其余片段批量去背景音

- 触发：用户「当前效果不错，把这个也做成一个技能，同时把第八章的其他片段都去掉背景音」（seg02 已试点 v3→v4；用户补充 seg01/seg02 不用改）。
- 新增 `.dsh/skills/xl-music-removal/SKILL.md`（version 1，3.9 KB）+ `references/music-removal-sop.md`：判音乐（HPSS 谐波比 H/(H+P) + 频谱图）→ 备份 `_backup_v{N}/` → 做 bed（无对白 unit：HPSS 只留 percussive、丢 H 与 residual，增益 min(0.0075/rms, 0.22/peak) + 无谐波底噪床 rms 0.0035；有对白 unit：htdemucs vocals stem + 底噪床）→ 混已有 TTS 干声（各 −21.5 LUFS）、amix normalize=0、post −17.8 LUFS、`alimiter limit=0.84:level=0` → 从 concat.mp4 + 原 ASS 重编码 → ffprobe/ebur128/频谱/ASR 验收 + 工作单 voicePatch.musicRemoval/checks + voice.md/verify.md；$0。
- demucs 走通细节写进 SOP：`uv pip install demucs`（voicebox backend venv，4.1.0）；权重用 hf-mirror `adefossez/HTDemucs/955717e8.safetensors`（6 线程 Range 分块秒下；fbai 直连 ~80kB/s 太慢）；safetensors metadata 的 `kwargs.segment` 是 `{_type:fraction,39/5}` 要转 Fraction；`load_state_dict(strict=False)` missing 0；vocals stem ASR 逐字等于原对白；`other` stem 只剩音乐。
- 批量（ch8_seg03–25 共 23 段，均已 verified）：无对白 unit 全走 HPSS-P-only+底噪床；有对白 unit（seg05/06/14/15/16/17/18/19/20/21/22 的 25 个 unit）走 demucs vocals+底噪床；字幕/独白/画面未动；成片全部 −17.8~−17.9 LUFS / TP −1.5~−5.3 dBTP、15.000s/360 帧/h264+aac 192k；ASR 里原现场对白 + TTS 独白全部逐字保留；每段工作单 validate/verify 0 警告（ch8_seg01–25 全绿）。
- 文档：`AGENTS.md` 47→48 / 影视线 16→17 / 索引加第 17 行 / 谁还管什么加一行 / 目录行改 48；`check-skills.mjs` groups.film 加 `xl-music-removal` 与计数；`STATUS.md` 版本行 `xl-music-removal | 1`；`.hermes/skills/xl-music-removal` 外链自动补上（48 个）。
- 未做：未重生成视频/首帧；未改正文/分镜/`raw/`；未动 seg01/seg02（用户明确不用改）；未花钱。
# xl-* 技能变更记录

## 2026-12-25 · v1 初始落地

- 按《星落之城影视化技能拆分计划》创建 10 个项目级 `xl-*` 小技能（`description` 各一句，详细规范外置 `references/`）。
- 新建共享契约：`.dsh/skills/_shared/workorder.md` + `workorder.schema.json`；工作单 `data/workorders/ch7_seg02.json`。
- 新建 recipes：`redo-single-5s-unit` / `resubtitle-only` / `new-vertical-task`。
- `write-book-storyboard`、`write-book-video-prod` 改为只读导航；旧 SKILL.md 原文归档为各自 `references/legacy-SKILL.md`。
- 价格铁律入 `AGENTS.md`：HappyWan Lite / 480P / 5 秒 → `$0.0095`/条，15 秒 `$0.0285`；不静默升级。
- 新增 `xl-verify-evolve/scripts/check-skills.mjs` 与 `verify-workorder.mjs`。

## 2026-12-25 · 试点回归后的 v2 低风险修订（ch7_seg02）

- `xl-video-gate` v1→v2：预算口径纠正 — `budgetUsd` 是首次基础计划（$0.0315），`hardCapUsd`（$0.06）含同档重试；重试可在 hardCap 内超 budget，不换档。`references/gate-checklist.md` 同步。（PROP-20261225-01）
- `xl-unit-plan` v1→v2：关键「不做」的动作写死成正面约束 + negative（「头也不回」→ 后脑勺正对镜头、头一动不动、绝不扭头不露侧脸；negative 加 转头/回头/侧脸/正脸）。（PROP-20261225-02）
- `xl-stitch` v1→v2：字幕入点跟片段实际开口帧（u1 改为 2.80–4.80s），不照 3 秒节拍起点；`references/stitch-sop.md` 新增 3b。（PROP-20261225-02）
- 归档：`xl-verify-evolve/archive/<skill>/v1/`（三个技能改前整目录）。
- 回归：`check-skills.mjs` 通过；`verify-workorder.mjs data/workorders/ch7_seg02.json` 通过（成片 15.000s / 854×480 / cost $0.042）；无花钱测试。
- 首个交付验证：`CASE-20261225-ch7-seg02.md` → PASS（1 次重试）。

## 2026-12-25 · 技能树迁移 .dsh + 三本旧技能拆分 + OpenTV 画布维护线

- 整棵技能树从 `.roo/skills/` 迁到 `.dsh/skills/`（DSH 项目技能根：`<项目根>/.dsh/skills`）；`gsap-*` 项目副本留在 `.roo/skills/` 不动（`~/.dsh/skills` 已有同名新版）。所有 `.roo/skills` 路径引用改成 `.dsh/skills`。
- 新增 **写作线 9 个** `xl-write-*`、**主站维护线 7 个** `xl-web-*`、**旧版维护线 5 个** `xl-old-*`、**OpenTV 画布线 8 个** `xl-canvas-*` —— 连同原影视线 10 个，共 39 个 `xl-*`。
- 旧 5 本技能（web-book-apply / write-book-apply / write-book-content / write-book-storyboard / write-book-video-prod）移出 active，原文 + references + memory 归档到 `_archive/legacy-skills/`；`write-book-content/memory`（50 条写作记忆）迁到 `xl-write-log/memory/`。
- `xl-happywan` / `xl-firstframe` 的 OpenTV 提交 / 连线 / 轮询细节改为引用 `xl-canvas-*`（gate / 预算 / 记账仍归它们）。
- `AGENTS.md` 加「写作线 / 主站维护线 / 旧版维护线 / 画布维护线」索引（39 个，按需加载）。
- `xl-verify-evolve/scripts/check-skills.mjs` 改为校验 39 个 active 技能 + 旧技能归档。
- 回归：`check-skills.mjs` 通过；`verify-workorder.mjs data/workorders/ch7_seg02.json` 通过（warn 3 条同前）；无花钱测试。

## 2026-12-25 · 新增 xl-dialogue-voice（人物台词与语音）

- 按 `temp/xl-pilot/audio-check/diagnosis.md` 新增第 40 个 `xl-*` 小技能 `xl-dialogue-voice`：负责人物的逐字台词进 prompt、角色声线卡（`voiceCast` / `delivery.cue`）、`generateAudio` 开关与生成后验声（ASR / 听校逐字对上才算 pass）。
- 新技能带静态闸门 `scripts/check-voice.mjs` 与 `references/voice-spec.md`（官方 schema / 帮助 / prompt 指南依据、本机 OpenTV 断点、voice.md 模板、验声证据表）。
- 契约扩展：`stage` 加 `voice`；`params.audioPolicy` 加 `native-dialogue`；新增 `voiceCast[]`、`dialogues[].delivery`、`units[].generateAudio`、`source.voiceFile`；`workorder.md` / `workorder.schema.json` 同步。
- 联动更新（no-op 默认仍 `subtitle-only`）：`xl-storyboard-prompts` v2、`xl-unit-plan` v3、`xl-video-gate` v3、`xl-happywan` v2、`xl-clip-review` v2、`xl-stitch` v3 —— 原声只在过 `xl-dialogue-voice` 闸后走；旧「一律不要传 generateAudio」「不要求原声」规则加默认档限定；`AGENTS.md` 索引 39→40（影视 10→11）并补 main line / mermaid。
- 未做：未改 OpenTV 服务端 native-audio 名单（仍缺 `happywan-lite`，descriptor `supportsAudioOutput:false`），未花钱重生成；现有 `ch7_seg02` 工作单与成片保持 `subtitle-only` 不变。
- 回归：`check-skills.mjs`（40 个） + `check-voice.mjs` 正反例 + `verify-workorder.mjs data/workorders/ch7_seg02.json`；详见本次验证输出。

## 2026-12-25 · 新增 xl-ambient-sound（环境音）+ xl-clip-bridge（相邻 5 秒接缝）

- 新增 `xl-ambient-sound`（第 41 个）：为每个 5 秒 unit 写环境底噪 `bed` + 动作拟音 `events[]`（`{source, action, atSec, spanSec, distance, level, cue}`），写进 prompt、设 `generateAudio`、生成后验声；`references/ambient-spec.md` + `scripts/check-ambient.mjs`。不配乐、不加旁白；环境音不抢对白。与 `xl-dialogue-voice` 同时启用时用 `audioPolicy="native-audio"`，`generateAudio` 共用一次生成。
- 新增 `xl-clip-bridge`（第 42 个）：为 `u1→u2`、`u2→u3` 设计接缝 `bridges[]`（`method`: `continuous-handoff` / `cut-on-action` / `shot-reverse-shot` / `match-cut` / `time-jump-cut`；`handoff`: `tail_to_firstframe` 仅配同镜连续）；先写 `fromEndState` / `toStartState`，出片后用 `scripts/seam-sheet.mjs` 抽每道尾 / 头 6 格 + 末/首帧，`scripts/check-bridges.mjs` 静态 / `--final` 校验。默认硬切、不叠化、不加帧、保持 3×5.000s→15.000s；同镜连续可用上一 clip 尾帧直接作下一首帧（`tail_from_clip`，0 元，串行）。
- 契约扩展：`stage` 加 `ambience` / `bridges`；`params.audioPolicy` 加 `native-soundscape` / `native-audio`；新增 `units[].soundscape`、`source.ambienceFile` / `bridgesFile`、`bridges[]`（含 `evidence`）；`workorder.md` / `workorder.schema.json` 同步。
- 联动：`xl-dialogue-voice` v2（接受 `native-audio`，soundscape 存在时必须 `native-audio`）；`xl-firstframe` v2（`tail_to_firstframe` 不调生图，从上一 clip 抽尾帧，`model="tail_from_clip"`、`costUsd=0`）；`xl-video-gate` v4、`xl-happywan` v3、`xl-clip-review` v3、`xl-stitch` v4、`xl-unit-plan` v4 同步音频策略 / 接缝 gate；`AGENTS.md` 40→42（影视 11→13）+ main line / mermaid。
- 验证：`check-skills.mjs` 42 个通过；`check-ambient.mjs` soundscape / native-audio 两正例 + 2 个失败例 + 旧字幕档 skip；`check-voice.mjs` `native-audio` 正例 + 冲突 `native-dialogue` 失败例；`check-bridges.mjs` plan / final 正例 + reject / 坏 handoff 失败例 + 旧工作单 skip；`seam-sheet.mjs` 从现有 ch7_seg02 3 条 clip 抽出 2 道接缝共 8 张图（看过 6 格尾 / 头图，画面正常）；`verify-workorder.mjs ch7_seg02` 仍通过。
- 未做：未改 OpenTV 服务端 `NATIVE_AUDIO_VIDEO_MODELS`（仍缺 happywan-lite → `supportsAudioOutput:false`）；未花钱重生成，未改现有 `ch7_seg02` 工作单 / 成片 / 数据目录下的 bridges（仅 temp fixture 自测）。

## 2026-12-25 · 精简新技能 + 新增 xl-skill-authoring

- 按用户反馈（技能拆分就是为了一技能一小步、主文件要短，可单独加载也可组合）：把 `xl-dialogue-voice`（4.5→2.9 KB）、`xl-ambient-sound`（4.3→2.8 KB）、`xl-clip-bridge`（4.1→2.8 KB）的 `SKILL.md` 重写成操作卡：只留职责 / 接口卡 / 步骤 / 硬规则 / references / scripts 指针；长依据、字段表、模板、失败对照移回或压缩进各自 `references/*-spec.md`（11.2→5.3 / 8.4→3.9 / 8.5→4.7 KB）。版本：dialogue v3、ambient v2、clip-bridge v2。
- 新增 `xl-skill-authoring`（第 43 个 `xl-*`，新「技能维护线」1 个）：定义写 / 改 xl 小技能的规则——一技能一小步、`SKILL.md` 20–30 行 / 2–3 KB（硬上限 4 KB）、固定接口卡 + 步骤 + 硬规则结构、细则下放 references、脚本下 scripts、共享契约只放 `_shared`、`description` 一句 10–30 字、登记 / bump / 回归清单 + 反例。`references/skill-authoring-spec.md` 放骨架与 checklist。
- `check-skills.mjs`：groups 加 `meta: ['xl-skill-authoring']`；总数 42→43（影视 13 + 写作 9 + 主站 7 + 旧版 5 + 画布 8 + 维护 1）；新增每个 `SKILL.md` ≤4096 bytes 的硬检查。`AGENTS.md` 索引 43 + 技能维护线 + 谁管什么 / 计数同步。
- 回归：`check-skills.mjs` 通过（43 个全部 ≤4 KB，新技能 description 21 字）；`check-voice` / `check-ambient` / `check-bridges` / `seam-sheet` fixture 回归全过；`verify-workorder.mjs ch7_seg02` 仍通过。无付费测试、未改工作单 / 成片。

## 2026-12-25 · 新增 xl-skill-compose（技能组合编排）

- 新增 `xl-skill-compose`（第 44 个 `xl-*`，技能维护线）：只排不做——读 `AGENTS.md` 索引 / `_recipes/` / workorder 状态，选最小技能链并写 `workorder.route[]`（剩余有序队列，可重复出现设计→验声）、`next=[route[0]]`、`source.composeFile` 与 `data/xl/ch{N}/seg{SS}/compose.md`。定义基础链、可选分支（对白 `xl-dialogue-voice`、环境音 `xl-ambient-sound`、接缝 `xl-clip-bridge` 的设计+验声/计划+验收两次插入）、阻塞停排、不越过 `xl-video-gate` / 不授权花费。
- 契约：`workorder.schema.json` / `workorder.md` 加可选 `route[]` 与 `source.composeFile`，语义为「xl-skill-compose 只排不做，业务字段仍归各技能」；现有工作单未回填 route、不受影响。
- 规则联动：`xl-skill-authoring` v2 把「跨技能选序/路由」统一指向 `xl-skill-compose`（普通技能不再自带路由表）；`AGENTS.md` 顶部去掉「没有大总管技能」、改为需要组合时用 `xl-skill-compose`；索引 44 个（维护线 2 个）；`check-skills.mjs` meta 组加 compose，总数/计数 44，主文件 ≤4096 bytes 检查继续生效。
- 验证：`check-skills.mjs` 44 个通过；新增 compose SKILL 2.9 KB、description 21 字；schema 用例（带 route/composeFile）校验；原 `check-voice` / `check-ambient` / `check-bridges` / `seam-sheet` fixture 与 `verify-workorder.mjs ch7_seg02` 回归重跑通过。无付费测试、未改现有工作单 / 成片。

## 2026-12-25 · 小切片缺漏补齐（用户确认后落地）

- **新增 2 个影视小技能（总数 44→46，影视 13→15）**：
  - `xl-workorder-init`：建空工作单 `data/workorders/ch{N}_seg{SS}.json`（`stage=init`、默认 params、`budgetUsd/hardCapUsd/costUsd=0`、`units=[]`），`scripts/new-workorder.mjs`；同 id 拒绝覆盖；不预填剧情 / 预算 / 花钱。补齐「初始化字段没有 owner」。
  - `xl-role-lock`：新角色 / 换装版本的三比四全身定妆图 + `assets/manifest.json` 的 `locks[]` / `variants[]` 登记，`scripts/check-role.mjs`；不复用旧 `tools/gen-portrait.py`（旧 `data/shots/portraits.json` 路线）。补齐「定妆资产没有 owner」。
- **路由单一真源**：`route[]` 是唯一队列，`route` 非空 ⇒ `next == [route[0]]`。新增 `xl-skill-compose/scripts/route-step.mjs`：普通技能完成后 `--done <本技能> --next <默认下一步>` 弹队首 / 偏离重排、`--stop "<原因>"` 清队并置 blocked；`route` 为空或没有 `route` 的旧工作单照旧写默认 next。`xl-skill-compose` 负责在目标变化 / reject / 阻塞解除 / 插可选分支时重排 `route`。12 个影视线技能与 `_shared/workorder.md`、`compose-spec.md` 同步；`xl-skill-compose` v2。
- **验证器通用化**：新增 `xl-verify-evolve/scripts/validate-workorder.mjs`（按 `workorder.schema.json` 的 JSON Schema 子集 + route/next 不变量，无依赖）；重写 `verify-workorder.mjs` 按该工作单自己的 `params.aspectRatio / audioPolicy` 判（不再写死 ch7_seg02 / 16:9 / subtitle-only），支持 16:9 / 9:16 / 1:1、native-* 音轨与 gates；`workorder.schema.json` 加 `deliverables`、`costAudit` 定义并放开 `units.minItems=0`（init 空单合法）。
- **重做归因 + prompt 所有权**：`xl-clip-review` / `xl-video-gate` reject 写 `归因: prompt | frame | model|audio|other`；prompt 类回 `xl-unit-plan`（新增第 7 步「回炉改词」），frame 类回 `xl-firstframe`；`xl-firstframe` 明确不改 prompt/action。prompt 顺序固定 **主干（unit-plan）→ 对白（dialogue-voice）→ 环境声（ambient-sound）**，追加幂等。
- **音频 QC**：`xl-stitch/scripts/audio-qc.mjs`（ffmpeg ebur128：每条 clip + 成片 integrated LUFS / true peak）；native-* 时真峰值 > −1 dBFS 或没音轨 → fail，不成片 stitched；成片不在 −18~−14 LUFS 或相邻 clip 响度差 >3 LU → warn；写 `checks[] gate="xl-stitch-audio"`。`xl-stitch` 记 `deliverables{finalPath,subtitlePath,previewPath}`；`xl-verify-evolve` 记 `costAudit`。仍未做混音 / BGM。
- **登记对账**：`check-skills.mjs` 新增核对 AGENTS.md 小技能总数 / 6 组分组计数 / 41 个 description 与 frontmatter；`_evolution/STATUS.md` 版本表补齐全部 46 个技能并与 frontmatter `version` 对账。`STATUS.md`、`AGENTS.md`（46 个、15 影视、主线加 workorder-init、目录加 data/xl/roles）同步。
- **资产规则**：`assets/manifest.json` 的旧 `draft_then_final`（720p→1080p）与 480P 铁律冲突，改为 `price_floor`（HappyWan Lite 480P 5s；升档先报预算等确认）。
- **版本 bump**：beats 2, prompts 3, unit-plan 5, dialogue-voice 4, ambient-sound 3, clip-bridge 3, firstframe 3, video-gate 5, happywan 4, clip-review 4, stitch 5, production-log 2, verify-evolve 2, skill-authoring 3, skill-compose 2（新技能 version 1）。旧版已存入 `xl-verify-evolve/archive/<skill>/v<旧版本>/`。
- **回归**：见 `proposals/PROP-20261225-03-slice-gaps.md`；`check-skills.mjs` 通过（46 个，≤4096 bytes，AGENTS/STATUS 对账通过）；`validate-workorder.mjs` + `verify-workorder.mjs ch7_seg02` 通过；新脚本 fixture 正反例通过。无付费测试、未改现有工作单 / 成片 / 正文 / 分镜。
- **未做**：native-* 真片未实测（descriptor 断点仍在）；竖屏变体独立 id / 输出目录约定未扩展（recipe 已标注）。

## 2026-12-25 · 用户决定：后续成片不加背景音乐（BGM）

- 触发：用户反馈「后面生成的视频可以不用加背景音乐，因为不连贯会显的很奇怪」。定位：`subtitle-only` 成片仍保留了 HappyWan 自带 AAC 音轨（实测 ch8_seg24 成片有 aac，mean −29 dB），其中模型生成的配乐跨 5 秒 / 15 秒不连贯。
- `AGENTS.md` 影视化铁律新增：后续成片不加背景音乐；默认 `subtitle-only` 成片静音（拼接 `-an`，丢掉模型自带 AAC 音轨），只留画面 + 字幕；要人声走 `xl-dialogue-voice`、要环境音 / 拟音走 `xl-ambient-sound`（也不配乐）；旧片不回改。
- `xl-stitch` v5→v6：`SKILL.md` / `references/stitch-sop.md` 改 `subtitle-only` 一律 `-an`；烧字幕命令默认 `-an`；验收要求 subtitle-only 成片无音频流；native-* 才保留原声。
- `xl-verify-evolve` v2→v3：`verify-workorder.mjs` 对 subtitle-only 成片有音轨时 warn 提示重拼（旧片兼容，不 fail）；clip 自带音轨只提示拼接时丢弃；`verify-spec.md` 同步。
- 旧版归档：`xl-verify-evolve/archive/xl-stitch/v5/`、`archive/xl-verify-evolve/v2/`。
- 未做：不回改已交付的 42 段旧成片；不改模型 / 价格；未重新生成任何片段、无花费。

## 2026-12-25 · 纠偏：subtitle-only ≠ 静音，保留 HappyWan 原带音轨（ch9 35 段重拼）

- 触发：用户反馈「我只是说不要环境背景音乐，现在视频都没有声音了」。定位：v6 把「不加 BGM」误读成「subtitle-only 成片一律 `-an` 静音」，ch9 35/35 成片无音轨；105 条 raw 全部带 AAC 且非静音（39 个有台词 unit 响度中位 −19.9 LUFS，无台词 −26.7），ch7/ch8 原本保留音轨。
- 修复：不改生成、不花钱。用原 raw 重拼 ch9 35 段，trim/成片保留 AAC 48k 立体声（`-c:a aac -b:a 128k -ar 48000 -ac 2`），ASS 字幕/时长/画面参数不动；静音版留档 `data/xl/ch9/_backup_silent_v1/`；逐条写 `xl-stitch-audio` 与复验 check；证据 `data/xl/ch9/AUDIO_FIX.md`。
- `xl-stitch` v6→v7：SKILL.md / references/stitch-sop.md 改回默认保留原带音轨（`subtitle-only` 只是不额外做 native 声音设计，≠静音），不另配乐；audio-qc 改为 clip 有音轨就跑。
- `xl-verify-evolve` v3→v4：verify-workorder.mjs 对 subtitle-only 改判「clip 有音轨 ⇒ 成片必须有音轨，缺了 fail」；有音轨不再 warn；verify-spec 同步。
- `_shared/workorder.md` / `AGENTS.md` / `STATUS.md` 同步；archive 到 `xl-verify-evolve/archive/xl-stitch/v6/`、`archive/xl-verify-evolve/v3/`。
- 回归：`check-skills.mjs` 通过；35× validate + verify 通过；35× audio-qc exit 0（warn 若干：原带模型音轨偏轻 / 相邻跳，未改音量）；35 条成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo。案例 `cases/CASE-20261225-ch9-audio.md`。

## 2026-12-25 晚 · 新段：旁白改角色「有声音的内心独白」+ 提示词声音只写人物说话声 + 音效（无背景音乐）

- 触发：用户看 ch9 后指出「当前旁白太多了…主要是旁白是没有声音，好几分钟都是这样会很奇怪，视频和小说不一样。让角色用内心独白念出来会更合适」；补充「提示词里只要音效 + 人物说话的声音，背景音乐可以不用」。核对：ch9 105 units 中 64 个只有字幕旁白、无 `dialogues` 声音（旁白字数约 1217，台词约 542）。确认口径：内心独白 = 主视角角色（默认林晚）第一人称「我……」、由该角色固定声线画外念、嘴唇闭合不对口型；旧 ch7–ch9 不回改、不重新生成。
- 默认档仍 `subtitle-only`（不设 `generateAudio`；本机 OpenTV descriptor `supportsAudioOutput:false` 未变），但在 `xl-storyboard-prompts` / `xl-unit-plan` 的提示词里**必写声音**：人物说话声（对白 + 内心独白，固定声线 + 引号原文）+ 音效（环境底噪 + 动作拟音）；不写背景音乐／配乐／BGM，`negativePrompt` 加「背景音乐、配乐、BGM」，有内心独白时不写「旁白」负向。原带 AAC 音轨照 `xl-stitch` v7 保留。
- `xl-storyboard-beats` v2→v3（+beats-spec）：字幕文案 / 台词表支持「林晚·内心独白」；第三人称旁白改第一人称内心独白（有声音 / 画外音），对白逐字。
- `xl-storyboard-prompts` v3→v4（+prompt-spec、check-prompts.mjs）：台词表内心独白行 = 说话人含「内心独白」、第一人称、呈现「画外音 + 后期字幕」，跳过正文逐字比对但仍比对字幕；总字数仍 40–70；提示词含音效、负向压背景音乐 / 配乐 / BGM 才 pass。
- `xl-unit-plan` v5→v6（+unit-spec）：`dialogues[]` 新增可选 `kind:"inner"`（`spoken` 默认）；内心独白 `text` 第一人称、同角色声线、画外 + 嘴唇闭合写进 prompt；prompt 必带人物说话声 + 音效；`_shared/workorder.md`、`workorder.schema.json` 同步。
- `xl-dialogue-voice` v4→v5（+voice-spec、check-voice.mjs）：接受并验 `kind:"inner"`（cue 必须含「内心独白」「画外 / 内心声」「嘴唇闭合」等词；不写「旁白」负向）；`xl-ambient-sound` v3→v4（+ambient-spec、check-ambient.mjs）：negative 不再要求「旁白」，改压背景音乐 / 配乐；`xl-video-gate` v5→v6、`xl-happywan` v4→v5、`xl-clip-review` v4→v5、`xl-skill-compose` v2→v3、`xl-stitch` v7→v8、`xl-verify-evolve` v4→v5 联动；`data/xl/voice-cast.md` 说明内心独白同样用固定声线。
- 回归：`check-skills.mjs` PASS（46 技能 / 主文件 ≤4096 bytes / AGENTS+STATUS 对账）；77 个现有工作单 validate 全过、77 个 prompts check 全过、ch9_seg33 / seg02 verify 仍过；`temp/xl-pilot/inner-monologue/test-inner-prompts.mjs` 正例 pass + 4 反例被拦；`test-inner-voice.mjs` 正例 pass + 2 反例被拦；既有 check-voice / ambient-bridge 自测仍通过；archive：`xl-verify-evolve/archive/<skill>/v{旧版本}/`（改前整目录；verify-evolve 按旧例只存 SKILL.md/references/scripts）。
- 未做 / 待验：不重新生成、不花钱、不改旧片与正文；默认 `subtitle-only` 下「prompt 声音 → 实际人声 / 音效」尚未实拍验证；首条新段要按新规抽听，缺内心独白人声或缺音效 / 出现 BGM → `xl-clip-review` 不判 pass。案例 `cases/CASE-20261225-inner-monologue-voice.md`。

## 2026-12-25 晚 · 一章一张 OpenTV 章节画布（不再一个片段一个 project）

- 触发：用户「另外后续在 opentv 里面 同一章都放到一个画布里面，而不是一个片段一个」。核对：OpenTV 当时 83 个 project，其中 ch7 18 / ch8 25 / ch9 35 个都是分段 project（各 7–8 个节点），另有 `proj-722ea1b9` 旧主画布（80 个 15s 成片节点）。ch10_seg01 当时刚由另一条正在跑的批处理新建了分段 project `proj-2532c180`（首帧 + 5 秒 clip 已生成，costUsd 0.0315，停在 clips 待 review）。
- 现场处置（不中断生成、不搬迁节点）：把 ch10_seg01 的 project `proj-2532c180` 直接改作第十章章节画布 —— PATCH project 名 `星落之城 第十章 · 章节画布`、tags 加「章节画布」；canvas-1 改名 `第十章 · 全章`。8 个节点 / 7 条边 / 3 帧 + 3 clip 输出 / 费用原样保留。新写 `data/xl/ch10/canvas.json` 登记 `{openTvProjectId:"proj-2532c180", openTvCanvasId:"canvas-1", ...}`。脚本 `temp/xl-batch/ch10-canvas-adopt.mjs`。
- 规则 / 契约：`AGENTS.md` 加「一章一张 OpenTV 画布」铁律；`_shared/workorder.md` 加「章节画布」段 —— 每章 `data/xl/ch{N}/canvas.json` 唯一登记；新段节点 id `s{SS}-frame-u{K}` / `s{SS}-video-u{K}` / `s{SS}-final`，参考图 `ref-{key}` 全章共用；布局每段块 `y0=80+(seg-1)*1100`、行 `+[0,341,682]`、x 80/676/1292；旧 ch7–ch9 分段项目 + `proj-722ea1b9` 留档不动。ch10_seg01 旧脚本建的 `frame-u{K}` / `video-u{K}` 保留不改。
- 技能：`xl-canvas-read` v1→v2、`xl-canvas-create` v1→v2（+create-spec）、`xl-canvas-layout` v1→v2、`xl-firstframe` v3→v4（+firstframe-sop）、`xl-happywan` v5→v6（+happywan-sop）、`xl-stitch` v8→v9（成片 `s{SS}-final` 挂回同章画布，不往旧主画布追加）；全部先归档 `xl-verify-evolve/archive/<skill>/v{旧}/`。
- 验证：API 回读 `proj-2532c180` = 1 个 canvas / 8 nodes / 7 edges / 名字已改；`data/xl/ch10/canvas.json` 已写；`check-skills.mjs` 通过。未改 ch10_seg01 的节点内容、费用、工作单 stage（clips）；未移动 / 合并 / 删除旧 77 个分段项目 + 旧主画布（当时留档）；不花钱。案例 `cases/CASE-20261225-chapter-canvas.md`。

## 2026-12-25 晚 · 按用户「之前错的也改下，一章都放一起，多的删一下」：合并 ch7–ch9 旧分段项目并删多余

- 上一条只对 ch10 生效（旧 ch7–ch9 当时留档）；用户补充后把 ch7–ch9 也改成章节画布。先快照全部 83 个 project / 83 个 canvas / 741 nodes 到 `temp/xl-canvas-migration-20261225/snapshots/`，并整目录备份 `E:\Project\opentv-projects` → `temp/xl-canvas-migration-20261225/backup/opentv-projects`（1031 files / 1,098,598,466 bytes，robocopy exit 1 = ok）。
- 迁移（`migrate.mjs --apply`）：
  - ch7：种子 `proj-e9b3000a`（原 ch7_seg02）→ `星落之城 第七章 · 章节画布` / `第七章 · 全章`；17 段来源 → **130 nodes / 138 edges**（51 首帧 + 51 视频 + 17 成片 `s02..s18-final` + 2 旧试片 `s01-trial-shot1` / `s01-trial-h3` + 9 个共用参考图）。
  - ch8：种子 `proj-456ac12a`（原 ch8_seg01）→ `星落之城 第八章 · 章节画布` / `第八章 · 全章`；25 段 → **181 nodes / 178 edges**（75 首帧 + 75 视频 + 25 成片 `s01..s25-final` + 6 refs）。
  - ch9：种子 `proj-be9c3c20`（原 ch9_seg01）→ `星落之城 第九章 · 章节画布` / `第九章 · 全章`；35 段 → **251 nodes / 232 edges**（105 首帧 + 105 视频 + 35 成片 `s01..s35-final` + 6 refs）。
  - 做：资产按 sha 去重后经 `POST /api/projects/:id/assets/copy` 复制（共 540 次，0 失败）；节点/边重新映射 id（非种子段 `s{SS}-frame-u{K}` / `s{SS}-video-u{K}`；参考图全章跨段按 sha 合并为一份 `ref-{key}`，同 sha 不同旧名如 ref-linwan/ref-lin_cf/ref-full 归并）；节点 data 的 outputAssets / takeHistory 相对路径全部重映射；按 `y0=80+(seg-1)*1100`、行 `+[0,341,682]`、x 80/676/1292 重排，final x=1900 重排；旧主画布 77 个 15s 成片节点 + ch7 3 个 07-01 试片节点全部并入对应章。
  - 回写：77 个 `ch7–ch9` 工作单的 468 条 frames/clips `openTvProjectId` / `openTvNodeId` 改成合并后章节画布 + 新 id，并加 `openTvCanvasId:"canvas-1"`；ch10_seg01 的 6 条也补了 `openTvCanvasId`。`data/xl/ch{7,8,9}/canvas.json` 登记写入（ch10 registry 补 mergedFrom/migratedAt）。
- 删除（`delete-old.mjs --apply`，先 verify OK）：删 74 个旧分段 project + 旧主画布 `proj-722ea1b9` = 75 个（`DELETE /api/projects/:id?deleteFiles=true`，ok 75 / failed 0）。OpenTV 剩 **8 个 project**：7/8/9/10 四张章节画布 + 2 个定妆项目（`proj-87d2d66a` / `proj-16ee5c4e`）+ 2 个无关项目（《妲己·缘起》、`新建项目 1`）未动。
- 验证（`verify.mjs` after delete OK）：三章节点数 / 边数 = 记录值，node/edge id 无重复，无坏边；每个源段节点都有映射且存在于目标 canvas；77 个 final 全在；每节点所有资产路径在目标项目根存在；无旧源 pid 字符串残留；同一 x/y 无重叠；`workorders` 468 条 openTv 引用全部命中目标 canvas；78 个工作单 validate 全过、ch9_seg33 verify-workorder 通过、check-skills 通过。
- 文档：`AGENTS.md` / `_shared/workorder.md` / 6 个相关技能（canvas-read/create/layout、firstframe、happywan、stitch）里的「旧 ch7–ch9 留档」字样改成「已合并删除，四张章节画布 = 七/八/九/十」。旧数据只保留在 `temp/xl-canvas-migration-20261225/backup/`（OpenTV 列表看不到）。不花钱、不重生成、不改成片 / 正文。

## 2026-12-25 晚 · 46 个 xl-* 主文件正文压缩（保真轻压）

- 用户先要「要改就都改，不过不要改坏了」，随后限定「先只改当前项目的这几个技能」。范围：项目 `.dsh/skills/xl-*` 全部 46 个主文件，**没有动全局技能**。
- 只改 `SKILL.md` 正文并 `version` +1；`description` 原样、`references/`（除新增原文归档）、`scripts/`、memory、工作单、成片都没动。原文按技能各存一份 `references/full-original.md`（压缩前全文）；旧主文件同时存 `xl-verify-evolve/archive/<id>/v<旧版本>/SKILL.md`。
- 体量：46 个 SKILL.md 93,853 → 90,489 bytes（−3.6%），平均 2040 → 1967 B。这批卡本来已经接近操作卡密度，保真优先，没有为凑比例继续删。
- 压缩方式：删冗词、同义合并、去重复（如步骤/硬规则重复的说明）；只把已确认在 references/full-original.md 的举例/详述移出正文。硬规则、禁止项、前置条件、阈值、模型名、字段名、路径、命令、路由参数逐项保留；接口卡读/写/不做原样保留，标点与反引号 literal 与原文一致（检查：旧−新反引号 token 差集除同义合并的 5 处外为空，数值 token 无规则值丢失）。
- 验证：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 通过（46 技能 / description / 主文件 ≤4096 B / references / AGENTS / STATUS 对账）；46 个 frontmatter 与改前逐字节一致（version 是唯一改动的 frontmatter 字段）；全部 `references/...` 路径（含新加的 full-original.md）存在；工作单 validate 全量通过。
- 备份/流程：`temp/xl-skill-slim-20261225/backup/<id>.md` 原文、`drafts/<id>.md` 草稿、`applied.json` 变更表、`validate-drafts.mjs`。
- 未做：没改全局技能（另一批 155 个 >4KB 的 SKILL.md 待用户另说）；没动脚本/工作单/成片；没花钱调用任何模型。

## 2026-12-25 晚 · 新增 xl-narration-to-inner（旧段旁白 → 人物第一人称内心独白 v2）

- 触发：用户「当前效果可以，可以把这个做成一个技能，他主要是将旁边转成人物独白」。源实践：ch8_seg02 / ch8_seg03 两段（各 $0，不重跑视频）。
- 新增 `.dsh/skills/xl-narration-to-inner/SKILL.md`（version 1，3.7 KB）+ `references/narration-to-inner-sop.md`：旧段第三人称「字幕」旁白 → 主视角角色（默认林晚）第一人称内心独白（`dialogues[].kind:"inner"`、`subtitle`、`subtitleTimings`、`prompt`/`negativePrompt`）；本地 Qwen3-TTS 0.6B + `assets/renders/ch8/by_segment/12月25日 (1).mp3` 克隆林晚音色后期补录；从 `concat.mp4` 无字幕基片重烧 ASS，出 15s v2；v1 备份、参考文本必须准的 EOS 坑、逐条修剪/响度对齐、混音/编码命令、ffprobe/ebur128/ASR 验收、`rework`/`voicePatch`/`checks[]` 字段都已写进 SOP。
- 口径：只做用户点名的旧段（ch7–ch9 默认不回改）；不重跑 HappyWan / 不改正文首帧 raw；`audioPolicy` 保留 `subtitle-only`；口型沿用 v1；IndexTTS-2 太慢不纳入。
- 登记：`xl-verify-evolve/scripts/check-skills.mjs` 的 groups.film + `xl-narration-to-inner`（15→16）；`AGENTS.md` 索引 46→47、影视线 15→16、表加第 16 行 + 谁还管什么一行；STATUS 加版本行 `xl-narration-to-inner | 1`；未改其它技能版本。
- 回归：check-skills.mjs 通过（47 个）；ch8_seg02 / ch8_seg03 工作单 validate + verify 0 警告（源工作单回归）。未改其他旧片 / 成本。



## 2026-12-25 晚 · 技能外链接入 Hermes（`.hermes/skills`）+ 自动补链

- 背景：`xl-*` 技能在 `.dsh/skills`，Hermes 只扫全局技能目录与项目内 `.hermes/skills`（或 `.agents/skills`）——所以 Hermes 侧 `skill_view('xl-*')` 找不到。用户要求「以 .hermes/skills 外链指向 .dsh，不要复制一份」。
- 接入：`.hermes/skills/` 下 47 个 `xl-*` 外链（Windows junction，指向 `.dsh/skills/<id>`）；`hermes config.yaml` 的 `skills.trusted_project_dirs` 加 `E:\Project\web_book_new`（Hermes 项目技能需要信任该根）；`.hermes/` 写进 `.gitignore`。
- 特殊处理：`xl-verify-evolve/archive/` 有 91 个旧版同名 `SKILL.md`（`archive/<skill>/vN/SKILL.md`），整目录外链会让 Hermes 报 `Ambiguous skill name`；该目录改为壳目录——`SKILL.md` 硬链接（同 inode）+ `references/` `scripts/` `cases/` `proposals/` 各自 junction，跳过含嵌套 `SKILL.md` 的子目录。
- 自动化：新增 `.dsh/skills/xl-skill-authoring/scripts/sync-hermes-links.mjs`（幂等；普通技能整目录外链，含嵌套 `SKILL.md` 的自动走壳目录；`.hermes/skills` 不存在则跳过；支持 `--check`）。`check-skills.mjs` 新增第 6 步：每次回归先自动补链，再核对 47 个技能在 `.hermes/skills` 都有可见 `SKILL.md`（缺则红）。
- 文档：`xl-skill-authoring` v4→v5（步骤 5 登记补「外链」+ 接口卡写 `.hermes/skills/<name>`）；`AGENTS.md` 目录约定加 `.hermes/skills/` 一行；`_evolution/STATUS.md` 版本行同步。
- 验证：`node .dsh/skills/xl-skill-authoring/scripts/sync-hermes-links.mjs --check` 通过（47 就位）；`check-skills.mjs` 通过（含外链覆盖行）；正反例——临时建 `xl-zzz-probe`（普通）与 `xl-zzz-probe2`（含 `archive/xl-old/v1/SKILL.md`）→ 自动建 junction / 壳目录且 archive 不外链，硬链接 inode 一致，删除探针后回到 47。
- 未做：没动 `.dsh` 里任何技能内容（除 xl-skill-authoring 主文件）；没改全局技能目录；没拷贝任何文件进 `.hermes/skills`。

## 2026-12-25 晚 · 内心独白声线：更轻更内收 + 更重回音／混响

- 触发：用户「人物内心独白可以和人物的声音加上点区别，也可以写到声音描述里面。人物内心独白时候的声音的时候，回音的感觉可以更重些」。低风险措辞／检查项改动，直接落；不花钱、不重生成、不改旧段与正文。
- 口径：同角色固定声线短语仍逐字在前；内心独白后接 `data/xl/voice-cast.md` 新增的「内心独白声线」原句——同一个人的音色底子，但比平时说话更轻、更内收、气声更多，语速更慢，音量更小；回音明显更重，带空灵的空间混响，尾音有清楚的余响，像从脑海深处传来。现场对白保持干声、无回音。回音属于人物声线描述，不是环境音效、不叠 BGM，negative 不压「回音／混响／回声」。
- 改技能（version +1；旧 SKILL 存 `xl-verify-evolve/archive/<skill>/v<旧>/SKILL.md`）：
  - `xl-storyboard-prompts` 5→6（+prompt-spec；check-prompts.mjs 增内心独白回音 + 更轻／更内收／气声两项断言）
  - `xl-unit-plan` 7→8（+unit-spec）
  - `xl-dialogue-voice` 6→7（+voice-spec；check-voice.mjs 增 inner cue 的回音 + 与对白有别的声线两项断言）
  - `xl-video-gate` 7→8（+gate-checklist）
  - `xl-clip-review` 6→7（+review-checklist：内心独白听感区别 / 回音偏轻记 warn）
  - `xl-verify-evolve` 6→7（verify-workorder.mjs 增 inner prompt 的回音 + 更轻声线断言）
- 共享：`_shared/workorder.md`、`AGENTS.md`、`data/xl/voice-cast.md` 写入同一口径；六个 `references/full-original.md` 同步。
- 回归：`test-inner-prompts.mjs` 正例 + 6 反例（新增 no-echo、no-different-timbre）；`test-inner-voice.mjs` 正例 + 4 反例（新增 no-echo、same-timbre）；`check-skills.mjs`。旧段（ch10_seg01/02、ch8_seg01 v2 等）不回改、不重跑，新规则只约束新段。
- 未做：没调用模型、没花钱、没重生成任何片段、没改成片／正文／旧分镜；没改模型或价格。
