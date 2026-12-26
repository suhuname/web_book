# xl-flow-run 规格（参考；2026-12-27 修订）

## 入口 / 选择器（单件 = 批量=1 的特例）
```
flow.mjs run --workorder <id|path> --stage <stage> [flags]
flow.mjs run --workorders a,b,c --stage <stage> [flags]
flow.mjs run --chapter 14 --from 07 --count 5 --stage <stage> [flags]
flow.mjs status --workorders a,b,c [--qc]
flow.mjs status --chapter 14 --segments 07-11 [--qc]
flow.mjs finish --chapter 14 --segments 12-16 [--verdicts '{"ch14_seg12/u1":"pass"}']
flow.mjs finish --workorder <id> --verdicts '{"<id>/u1":"pass"}'
```
- `--workorder` 可传 id（读 `data/workorders/<id>.json`）或任意路径（dry-run 用 temp 拷贝）。
- 同一套选择器也用于 `xl-context-pack` / `budget` 的入口文案；`--pending K` 取未 verified/blocked 的前 K 单；`--segments 07-11` 或 `07,09,11`。
- **不做 preflight 拒绝**：选择器不存在/写错才 exit 2；stage 不匹配只在该单回执里 ok:false / skipped，其他单照常。
- 批量回执（stdout 一行 JSON）：
```
{ok, mode:'batch', stage, total, pass, fail, costUsd, nextByOrder:[{workorder,woStage,stage,next,ok,skipped,decision}],
 needModelDecision:[...带 [wo] 前缀], artifacts:[...去重], issues:[...带 [wo] 前缀], warnings:[...],
 rows?[...仅 status 或 gate/review/subtitles/audio-qc/report/finalize/migrate 的压缩行], budget?{...}}
```
- `ok = (fail===0)`；`pass = ok:true 的子单数`。混合状态按 `nextByOrder` 逐单看，不强行一个阶段推所有单。
- 单件回执：`{ok, workorder, stage, woStage, next, artifacts[], needModelDecision[], costUsd, budget, ...}`。`ok:false` → `issues[]`；exit 0/1 对应 ok（参数错 exit 2）。
- 每个非 status 回执自动附 `budget`（`budget.mjs audit --session <--session || $DSH_SESSION_ID>` 的摘要：steps/outputTokens/measured/estimated/compactionFailed/maxContext/noProgressStreak/decision/warnings）。`compactionFailed>0` 或 `noProgressStreak≥3` → `stop:true`、`budgetDecision:'stop'`，并把提示加入 `needModelDecision`。
- `--dry-run` 只报计划不写盘、不提交、不花钱。写前备份到 `temp/xl-flow/<id>/backup/`。

## gate
`stage==='frames'` 时对 `units[].status==='frame_ready'` 的 unit 检查：
videoModel `opendesign:happywan-lite` / 480p / 5s / 3 units / `0-5,5-10,10-15` /
accepted 首帧存在且画幅对 / refs 非空 / prompt>80 / attemptCount<3 / v5 dialogue 断言（inner（）、narration【】只字幕、message 只字幕、spoken 逐字）/
negative 含「背景音乐、配乐、BGM」不压回音 / 预算 `costUsd + n*0.0095 ≤ hardCapUsd` / route 队首若存在须为 xl-video-gate。
- 默认只检查：`ready:true, pending[], needModelDecision:['抽看首帧视觉项…']`；
- `--apply-pass`：pending → `gate_pass`；`wo.stage='gate'`；checks 追加 gate 记录；route-step 到 `xl-happywan`。
- 已在 gate 之后且没有 frame_ready → `idempotent:true, ok:true`。
- 失败重试用：`videos` 失败把失败 unit 设 `frame_ready`、stage 回 `frames`；再 `flow gate --apply-pass` 只放行这些。

## videos（= run / happywan）
1. 目标 `units[].status==='gate_pass'`；必须全在章节画布有 `s{SS}-video-{uid}` 节点（读 `data/xl/ch{N}/canvas.json`）。
2. POST `/api/projects/{pid}/canvases/{cid}/nodes/{node}/run` → jobId → 轮询 `GET /api/jobs/{id}?projectId=` 到终态（默认超时 30 分钟，`--timeout-min`）。
3. completed：取 canvas node `data.outputAssets[0]`，从 `E:/Project/opentv-projects/{pid}/<relativePath>` 拷到 `temp/xl-flow/<id>/videos/<uid>.mp4` + canonical `assets/renders/ch{N}/seg{SS}/raw/<uid>.mp4`；ffprobe → push `clips[]`(status generated)、`attempts[]`(success)、unit `generated`、`attemptCount+1`、`videoCostUsd`、`wo.costUsd`。
4. 全部 generated → `stage='clips'`，route-step → `xl-clip-review`。
5. 失败：`attempts[]` 记 failed（cost 用 job.totalCostUsd，缺省 0），attemptCount+1，unit 回 `frame_ready`，`stage='frames'`；route 非空时 `route-step --done xl-happywan --next xl-video-gate`，否则 next=['xl-video-gate']。`attemptCount>=3` → `needModelDecision` 停手报告。
6. `--dry-run` 只列 `plan[]` / `plannedCostUsd`，不 POST。
7. 并发默认 5；结果落 `temp/xl-flow/<id>/videos-result.json`。只跑 gate_pass；reject 后只有被回退的 unit 是 gate_pass。

## subtitles（= stt-timing；2026-12-27 新增）
- 适用 stage：`clips` / `review`（stitched/logged/verified 返回 skipped/idempotent；gate 前 ok:false）。
- 本地 faster-whisper small（`temp/xl-batch/stt-venv` / `XL_STT_PYTHON`；模型快照离线）`word_timestamps=True`、无 initial_prompt、`vad_filter=False`。按 clip SHA-256 缓存 STT 结果（`temp/xl-flow/cache/stt/<sha>.json`），不重复抽听；`--dry-run` 只用缓存不跑模型。
- 只处理 voiced timings（非 narration / message）：把各条 timing 文本清洗后与 ASR 字符流做 Needleman-Wunsch 对齐（同音/错字按替换对齐，保留原字幕文本），每条 span = 首词 start + unit.startSec ~ 末词 end + unit.startSec（3 位小数）。
- narration/message 原显示时段保持不动；要求所有 STT 段 `avg_logprob > -1.0` 且 `no_speech_prob < 0.45`，否则该 unit 进 `unresolved` → `needModelDecision`，不写该 unit。
- 校验：单条在 unit 起止内、每条 end>start、同 unit 内/跨 unit 0–15s 不重叠；不合法也进 unresolved 不改。
- 写前备份 workorder 到 `temp/xl-flow/<id>/backup/subtitles-*.json`；每个改动 unit 追加 checks（gate=`xl-stitch`）、notes；写 `temp/xl-flow/<id>/wrap-plan.json`（Pillow msyh 28px；只影响 ASS 显示层，正文/时间码不动；阈值 760px）。
- 回执：`{ok, changedUnits, changedSpans, changes[], wrap{wrapped,rows}, applied, issues[], needModelDecision[]}`；随后 `stitch` 自动读 `temp/xl-flow/<id>/wrap-plan.json`。
- 不自动写 ASS 以外的文件；已有 stitched 单不重改（要改字幕走 resubtitle 流程）。

## audio-qc（= qc；2026-12-27 新增）
- 固定阈值：`references/qc-spec.json`（`rubricVersion` 变化 → `temp/xl-flow/qc-cache.json` 旧结论失效）。
  - clip：duration≥4.99s；尺寸按画幅（16:9 854×480 / 9:16 480×854 / 1:1 480×480）；h264；AAC 2ch/48k；真峰值 ≤ −1 dBFS（>−1 fail）；integrated 在 −35~−14 LUFS 外只 warn；成片 integrated 在 −18~−14 外 warn；相邻 clip 响度差 >3 LU warn。
  - 成片：15±0.05s、尺寸、24/1 fps、h264、AAC 2ch/48k、真峰值 ≤−1 fail。
  - voice：STT 段全部 `avg_logprob > -1.0` 且 `no_speech_prob < 0.45`；voiced 要有有效词，字幕原文去标点后与 ASR 的 LCS `coverage≥0.75` 且 `precision≥0.75`（同音误识不改稿，只作覆盖证据）；narration-only：高置信 STT 段=0 且 Silero VAD 过滤复听（faster-whisper `vad_filter=True`）0 段；*不把低置信幻觉当朗读*。
- 按 artifact SHA-256 + expectationHash（kinds/dialogues/start/end）缓存结论；同一字节不重复测量。缓存 `temp/xl-flow/qc-cache.json`（entries[hash]），单次结果写 `temp/xl-flow/<id>/qc.json`（含 units[].evidence 数字：时长/尺寸/码率、EBU I/TP、STT 文本/有效段/低置信段、VAD 段数、checks pass/warn/fail）。
- 新单（非 verified/logged）写/更新一条 check（gate=`xl-stitch-audio`，id=`flow-audio-qc-<id>-<rubric>`）；verified/logged 旧单只读复核，不改 workorder。
- 回执：`{ok:qcfail===0, qc:{verdict,counts,cache,units[unit/verdict/fail],final}, issues, warnings, artifacts}`；exit 1 仅 fail。
- `flow status --qc` 只读渲染表 `qcTable[]`（每 unit/final 一行：verdict + 数字证据）+ `qcSummary`；仍会写 temp 缓存（不写 workorder）。
- 仅 `fail` 交模型；warn 原样保留记录，不压响度、不重生成。

## report（2026-12-27 新增）
- 适用：非 verified/logged；需 `temp/xl-flow/<id>/qc.json` 且 verdict≠fail，否则 ok:false。
- 从 qc.json / wrap-plan.json / workorder 机械生成 `data/xl/ch<N>/seg<SS>/review.md`（逐 unit 规格/EBU/STT/VAD、warn、换行、证据路径）；旧 review.md 备份到 `temp/xl-flow/<id>/backup/review-before-report-*.md`。
- `--note "..."`（最多 5 行 / 400 字）写 `temp/xl-flow/<id>/review-notes.txt` 并落入 reviewNotes；不虚称人工听审。`--dry-run` 只回 wouldWrite/chars。

## review（2026-12-27 起走验收引擎）
- 只读：每个 unit 取最后一条 generated/pass clip；ffprobe：duration≥4.99、尺寸=aspect 映射、h264、AAC 2ch 48000；ffmpeg volumedetect mean > -50dB。
- 技术预检过后读 `qc.json`，`buildAcceptance()` → 写 `acceptance.json`：
  - `pending`（缺模型视觉判决）→ 回 `{ok:true, decision:'pending', pendingItems[], needModelDecision[], acceptance}`，next=null；不再凭一句「模型已确认」放行。
  - `fail` → 回 blockers（带 action）。
  - `pass` 且没 `--apply-pass` → 只回 `decision:'pass'`；`--apply-pass` → latest generated clip pass、unit pass、stage='review'、checks（detail 引用验收表）、route-step→xl-stitch。
- 不再做听感/人脸/动作识别；不写 review.md（由 report 做）。

## reject（= reject-retry；2026-12-27 新增）
- 只在 `stage==='clips'`、目标 unit 有 latest generated clip 时；参数 `--unit uK --reason-code audio_overload|no_voice|noise|wrong_shot|continuity|subtitle|other`，`--evidence "..."` 或 `--evidence-file <path>`（截 500 字符）。
- **reject 是定向操作**：批量选择命中多单时 flow 直接 exit 2 拒绝（避免把同一 unit 误拒收到多单）；用 `--workorder <要拒收的那一单>`，其他单按 `nextByOrder` 走。批量选择用于 gate/videos/subtitles/audio-qc/report/review/stitch/verify/finalize/migrate-v5。
- 检查：`max(unit.attemptCount, 付费 clip attempts) >= 3` → ok:false `retry_exhausted`；`costUsd+0.0095 > hardCap` → ok:false；缺文件/无 generated → ok:false。
- 非 dry-run：备份 wo → 把当前 clip 改名为 `raw/<uK>.v<N>.mp4` 留证 → clip 条 status=rejected（reviewReason/reviewedAt）→ 归档 `temp/xl-flow/<id>/videos/<uK>.mp4` → `unit.status='gate_pass'`、`clipPath=归档` → 追加 fail check（gate xl-clip-review）→ `stage='gate'`、`route=['xl-happywan','xl-clip-review','xl-stitch','xl-production-log','xl-verify-evolve']`、`next=['xl-happywan']`。**不增加 cost、不改已经成功的 attempts**（已付事实保留），不直接提交生成。
- 之后运行 `flow videos` 只重跑该 unit（同档同 prompt、同首帧）；下一次成功 attempts 记第 attempt+1 条，unit attemptCount 递增。回执 `{ok,applied,unit,archived,attempt,next:'xl-happywan',projectedCostUsd,needModelDecision,backup}`；dry-run 只回 wouldArchive/wouldRetry。

## stitch
- 前置：`stage==='review'` 且 units 全 pass、有 pass clip。`--dry-run` 只回 inputs/outputs。
- 三 unit 各 `ffmpeg scale=W:H,fps=24 -t 5 → libx264 crf20 + AAC 128k 48k stereo` 到 `data/xl/ch{N}/seg{SS}/trim/<uid>.mp4` → `concat.mp4`（-c copy）
- ASS（Microsoft YaHei 28 / Default+Elevated；按 subtitleTimings；可选 `wrap-plan.json` 做显示层 \N，来源 `temp/xl-flow/<id>/wrap-plan.json`）
- 烧 ASS 输出 `assets/renders/ch{N}/{id}_15s.mp4`（-t 15 -r 24，AAC 保留）→ probe 校验（15±0.05s / W×H / 24fps / h264 / AAC 2ch 48k）
- 每条字幕中点 preview png → `xl-stitch/scripts/audio-qc.mjs`（非 0 fail）→ deliverables → checks + stage stitched → route-step 后把 route 里残留的 `xl-production-log` / `xl-verify-evolve` 清掉，next=[]（2026-12-27 验收机制：verify/finalize 由 `flow finish` 内部收口，verify-evolve 退出交付链）→ 挂章节画布 `s{SS}-final`（失败只进 warnings）。
- 产物：`stitch-probe.json`、`subtitle-timings.json`、`ass-display-wrap.json`、`trim/`、`concat.mp4`、成片/ASS/preview。不自动校时（先 subtitles）、不自动换行计划（subtitles 写）。

## verify / finalize（2026-12-27 改为自动收尾；同日加 acceptance 门）
- **验收门（gate，2026-12-27）**：非 verified 的单先 `ensureAcceptanceGate()`：读 qc.json（缺 final 项而成片已在 → 重算 evaluateWorkorderQc+writeQcArtifacts）→ build/write acceptance.json → 只有 `decision==='pass'` 才继续 runFinalize。`pending`/`fail` → `{ok:false, done:false, decision, blockers, pendingItems, needModelDecision, acceptance}` 不写任何 workorder；已 verified 的单直接走 runFinalize 的 alreadyVerified 幂等返回。
- `runFinalize` 是 verify 与 finalize 的同一实现：前置 stage∈{stitched,logged,verified}；已 verified 且 route/next=[] → `{ok:true,alreadyVerified:true,idempotent:true,done:true}`（不写盘）。
- 成本审计：Σ attempts.costUsd 与 wo.costUsd 差 ≤0.00051、≤hardCap；units 全 pass；deliverables.finalPath 存在；qc.json 若存在 verdict≠fail。不通过 ok:false 且不写盘。
- 在 `temp/xl-flow/<id>/_finalize-candidate.json` 副本上写 `stage='verified' / route=[] / next=[] / checks(verify+log) / costAudit` → 跑 validate-workorder + verify-workorder；两者 exit0 才继续。dry-run 到此回 `ready:true,verified:false,done:false`。
- 正式：备份 wo + 旧 verify.md → 写回工作单 → 机械生成 `data/xl/ch<N>/seg<SS>/verify.md`（对照契约：成片/成本/attempts/字幕/audio-qc/checks/产物/警告/边界）→ 更新 `data/xl/ledger.csv`（按表头 id 更新或追加，verified）与 `data/xl/PROGRESS.md`（对应行全 ✓ + 已验证 PASS 摘要；缺行插入）→ 写 `temp/xl-flow/<id>/experience-template.md`（占位待模型补 1–3 条，不伪造经验）。
- 回执：`{ok,applied,verified,done:true,validate{exit,last},verify{exit,last},warnings,artifacts,costUsd,costAudit,ledger,progress,backup}`；不再需要 `--apply-verified`（保留参数无副作用）。成片后 ≤10 步 / ≤3 分钟收尾。

## migrate-v5（= migrate；2026-12-27 新增）
- 只处理 `params.subtitleConvention==='v3'`、`audioPolicy==='subtitle-only'`、stage∈{units,frames,gate}（已验证/已花视频钱的旧单不动）；已是 v5 返回 `skipped/idempotent`。
- 对每 unit：解析 prompt 的 `人物说话声：… 音效：…` 引号块；删掉旁白块与手机消息块（按原文精确匹配）；若删后无剩余声线，加「全程无人物说话声，无人声。」并去尾部 `、不对口型`；保留 spoken/inner 原文和声线；断言旁白/消息原文与朗读词不再出现在 prompt，音效仍在。
- 手机消息格式升级：`subtitle` / `subtitleTimings[].text` 加「发送者：原文」前缀；timing 加 `kind:'message', sender, text(原文), displayText:'发送者：原文'`。旁白不朗读；字幕/原文不动。
- 同时改 `prompts.md`（15 秒提示词删旁白/消息行与声线块；表格旁白/消息「呈现」改后期字幕、消息字幕列改「发送者：原文」；`## 声音` 重写为 v5 摘要）、`beats.md` 呈现行、`compose.md` 追加 v5 转换节；unit.notes 追加说明。
- `--dry-run`：只算不写，回 `wouldChange{units,narr,msg,inner,spoken,removedVoiceBlocks,promptsMdChangedRows}` + 每 unit 统计；自检失败 ok:false。
- 非 dry-run：备份 wo/prompts.md/beats.md/compose.md 到 `temp/xl-flow/<id>/backup/pre-migrate-v5-*/` → 写回 → 跑 `check-prompts.mjs`，exit 非 0 报 issues；原 stage=gate 的设 statuses frame_ready、stage=frames、route=[xl-video-gate,xl-happywan,xl-clip-review,xl-stitch,xl-production-log,xl-verify-evolve]、next=[xl-video-gate]；stage=units/frames 保持 stage/route（frames 的 unit 不动状态）。
- 只机械改格式，不改台词、首帧、旧成本；不要对已验证旧单套 v5。

## sync
- 读章节 canvas：`s{SS}-video-<u1..3>` 的 `data.prompt / negativePrompt` ← workorder units；存在 `s{SS}-frame-<u>` 且 u.framePrompt 有 → 同步 frame prompt / frameNegativePrompt。
- GET → 改副本 → PUT `{nodes, edges, expectedRevision}`；冲突重取重试 ≤12；最后 GET 校验 mismatch 必须 0；`--dry-run` 只回 wouldSync / nodes。

## finish（2026-12-27 验收机制 · 一条命令收口）
- 入口：`flow.mjs finish` + 任意选择器（单件 `--workorder <id|path>`；批量 `--workorders a,b` / `--chapter 14 --segments 12-16` / `--from --count` / `--pending`）。与 `run --stage finish` 等价。
- 逐单串（回执 `ran[]` 记录走过的子步；每次子步各自 load 最新 wo）：
  1. `clips`：`subtitles` → `audio-qc`（写 qc.json + 刷 acceptance）→ 机器 fail → blockers 停；缺模型视觉判决 → `pending` 停；`report` → `review --apply-pass`（acceptance pass 后才落盘）→
  2. `review`：`stitch` → `stitched`
  3. `stitched/logged`：`audio-qc`（成片出来后重测，qc.json 带 final：15s/尺寸/fps/编解码/EBU/ASS 条数）→ 刷 acceptance（fail/pending 停）→ `verify`（acceptance pass 才 finalize）→ 读回 wo → 刷 acceptance → `done:true`。
- 回执（单件 base）：`{ok, workorder, stage:'finish', woStage, next:null, done, decision, costUsd, ...}`：
  - pending：`{ok:true, decision:'pending', done:false, pending:N, pendingItems:[{id,wo,unit,kind:'clip_review',clipSha,rubric,sheet,sheetSha,frames:4,expect:{action,subtitle},refs,hardFails}], needModelDecision:[string...], acceptance:{decision,counts,warningCount,pending,blockerCount,path}, warningCount, ran}`
  - done：`{ok:true, done:true, verified:true, applied:true, acceptance:{decision:'pass',...}, warningCount, artifacts:[finalPath], costUsd, ran}`；已 verified 的单回 `{done:true, alreadyDone:true}`（不重验不重写）。
  - fail：`{ok:false, done:false, decision:'fail'|'blocked'|'pending', issues[], blockers:[{workorder,unit,code,detail,action:{kind,reasonCode?,stage?,hint?,frame?}}], ran}`；`blockers[].action.kind` = `reject_unit`（→ flow reject → flow videos → flow finish）/ `rerun_stage`（→ flow run --stage <stage>） / `stop_manual`（停手报告）。
- 批量聚合：`agg.done = 所有子单 done===true`；`agg.pending`、`agg.pendingItems[]`、`agg.blockers[]`、`agg.warningCount`、`agg.acceptance{decision,counts,warningCount,pending,blockerCount,path}`（汇总表路径）；`agg.rows[]` 含每单 decision/pending/warningCount/acceptance/blockers。
- `--verdicts '<json 或 kv>'`：先写判决缓存再继续同一条链。JSON：`{"<wo>/u1":"pass","<wo>/u2":"key_action_missing@2"}`（单件可省 wo 前缀：`{"u1":"pass"}`）；kv：`wo/u1=pass,wo/u2=ghosting@3`。只接受 pass 或 acceptance-rubric 的硬失败码@帧号(1-4)；未知 unit / 非硬失败码 / 帧号越界 → ok:false 并列出 issues（不合法的判决不写缓存）。`--verdicts` 为批量时整份传每个子进程，子进程只应用属于本单（key 带 wo）或没带 wo 的条目。判决写入 `temp/xl-flow/review-cache.json`，key=`clipSha|rubricId@sheetSpecVersion`，value=`{clipSha,rubric,sheetSpecVersion,verdict,code,frame,sheet,sheetSha,workorder,unit,judgedAt,judgedBy}`。
- `--dry-run`：只读，回 `{dryRun:true, wouldRun:[...], acceptance:brief(已有 acceptance.json)}`；已 verified 仍回 alreadyDone；不写不花钱不生成图。
- 没有 `--verdicts` 的情况下，pending 会一直 pending（缓存没有判决）。

## acceptance.json（一张表 · 判决）
- 路径：`temp/xl-flow/<id>/acceptance.json`（单件）；批量另写 `temp/xl-flow/acceptance/<batchLabel>.json`（与该 batch 的 context pack 同名：`ch14_seg12-16`）。
- 顶层：`{schema:1, kind:'xl-acceptance', workorder, stage, woUpdatedAt, generatedAt, rubric:'xl-accept-2026-12-27.1', decision:'pass'|'pending'|'fail', counts:{pass,warn,fail,pending}, items[], blockers[], pending[], warningCount, costUsd, final:{path,sha256,bytes}|null, path}`。
- item：`{id, wo, unit, scope:'raw'|'final'|'subtitle'|'ledger', code, artifact, artifactSha, rubricVersion, status:'pass'|'warn'|'fail'|'pending', measured, threshold, owner:'machine'|'model'}`。
  - raw/final/subtitle：来自 qc.json 的 checks（ffprobe/尺寸/编码/AAC/真峰值/响度 warn/STT 覆盖/VAD/字幕括号与时序/换行计划/成片 15s/fps/EBU/相邻响度 warn）。
  - 验收专属机械项：`ledger/cost`（|attempts 合计−costUsd|≤0.00051 且 ≤hardCap）、`ledger/retry`（attemptCount≤3）、`ledger/sources`（review 之后全 unit pass 且有 pass clip；成片三条 raw 来源映射）、`final/finalFile`（成片存在 + sha256 + bytes）、`final/assDialogueCount`（ASS Dialogue 行数 = subtitleTimings 条数）、`ledger/finalized`（stage=verified）。
  - 模型项：`<wo>/<unit>/visual`，owner=model；缓存命中 → pass/fail（带 code@帧）；旧 verified 的旧 xl-clip-review pass 沿用为 legacy pass（不改旧单、不看图）；都没有 → status=pending 并生成 `pending[]` 项（含 sheet 相对路径/sha、4 帧、expect{action,subtitle}、refs、hardFails）。
- `decision`：有 fail → fail；否则有 pending → pending；否则 pass。`warn` 只落盘记录，不阻断、不返工、不进回执待办。
- blockers：每 fail item 一条 `{workorder, unit, code, detail, action}`。action.kind：raw 机器项 → `reject_unit`（truePeak→audio_overload；STT 覆盖类→no_voice；旁白静音失败→noise；其余 other）；视觉硬失败 → `reject_unit` reasonCode=硬失败码（character_mismatch/key_action_missing/ghosting/watermark_text，已加入 reject REASONS）；subtitle → `rerun_stage:subtitles`；final → `rerun_stage:stitch`；sources → `rerun_stage:videos`；cost/retry → `stop_manual`。reject_unit 带 `hint`（flow reject → flow videos → flow finish）。
- 写入时机：`audio-qc`（旧入口也自动刷）、`review`（每次进入都刷）、`verify/finalize`（门槛检查时刷 + 完成后刷）、`finish` 每步结束刷；`status --qc` 只读（附 `stale: woUpdatedAt!==wo.updatedAt`）。`acceptance.json` 是派生判决表，不是主数据；workorder 仍是状态真源。
- `review-cache.json`：`{version:1, entries:{...}}`；`saveReviewCache` 合并写；旧条目不清（键含 rubric/sheetSpec，改 id 自然失效）。

## claims（单一写者）
- `temp/xl-flow/claims/<id>.json`：`{id, owner(sessionId 或 pid:N), pid, token, stage(命令), acquiredAt, heartbeatAt, leaseUntil, ttlMs:180000}`；`acquiredAt/heartbeatAt/leaseUntil` 为 epoch ms。持有者 setInterval 每 30s 续租（unref，不阻塞退出）；`process.on('exit')` 释放（token 匹配才删）。
- 获取：`wx` 排他创建；遇到他人活跃租约 → `{locked:true, lockedBy:{owner,pid,stage,acquiredAt,heartbeatAt,leaseUntil}, issues:[...]}`，**不写任何业务文件**，exit 3。租约过期 → 删旧再竞争；竞争失败重试耗尽同样 locked。`status`/`--dry-run`/help 不拿锁。
- 批量：父进程 `acquireMany` 给所有子单拿锁（全拿或全不拿；任一被占 → 释放已拿的并打印 `{ok:false,mode:'batch',locked:true,lockedBy:[...]}` exit 3，不 spawn 子进程）；子进程通过 env `XL_CLAIM_TOKEN` 继承（校验 claim.token 一致，不再拿新锁）。`finish` 的派生 `finishSub` 子进程同理（env 继承自父进程）。
- 乐观锁：进程启动记录 `expected={updatedAt,stage}`；`saveWo()` 写前重读磁盘，若与 expected 不符 → 抛 `stateChangedByOther` → 顶层 catch 回 `{ok:false,stateChangedByOther:true,done:false,issues:[...]}` exit 1，不覆盖。直接改 wo 的库调用（subtitles.applySubtitles / reject / finalize / migrate）由 flow 在调用后同步 expected / reloadWo。

## 退出码
- 0 = ok:true（含 idempotent / dry-run / needModelDecision 待确认）；1 = ok:false；2 = 参数 / 文件找不到；3 = locked（claim 被别的活跃会话占着，未写）。
