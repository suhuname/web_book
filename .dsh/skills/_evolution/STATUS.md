# xl 技能演化状态（STATUS）

> 2026-12-26 晚 v5（新单起；旧 v2/v3/v4 单与旧成片不回改）：**旁白也只上字幕、不念**。`kind:"narration"` 仍写 `dialogues[]`（speaker `旁白`、第三人称原文），`subtitle` / `subtitleTimings[].text` / ASS 仍用全角方头括号 `【…】`；**15 秒 / 5 秒 prompt 不写旁白原文，也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句**；旁白不进 `delivery` / `voiceCast`，`xl-dialogue-voice` 不写 cue、不验声，`xl-clip-review` 不验旁白人声；`xl-stitch` 按 `subtitleTimings` 显示时段后期烧【】字幕。声音 = 人物说话声（对白 + 内心独白）+ 音效。新单默认 `params.subtitleConvention="v5"`（`xl-workorder-init`）；旧 v3/v4 单的旁白仍按旧规画外念出并验声。v5 涉及 12 个 xl-* version +1；详见 `CHANGELOG.md` 顶节。

> 2026-12-26 用户新规（v4，新单起；旧 v2/v3 单与旧成片不回改）：**手机消息只上字幕、不念，字幕前加发送者名**——`kind:"message"` 的 `dialogues[]` 仍写 `speaker`=发送者本人名、`text`=原文；`units[].subtitle` / `subtitleTimings[].displayText` / ASS 写 `发送者：原文`（全角冒号，例 `顾深：到了说一声。`，不加括号）；`subtitleTimings` 消息条 `kind:"message"`, `sender`, `text`, `displayText`, `render`（可沿用 ch11 `style:"Message"` 消息卡 + 名字加粗）；入点跟画面手机亮屏。**不念**：15 秒 / 5 秒 prompt 不写消息原文、不写「手机消息语音 / 本人念出 / 画外音」；消息不进 `voiceCast` / `delivery`，`xl-dialogue-voice` 不写 cue，`xl-clip-review` 不验消息人声。新单 `params.subtitleConvention="v4"`（`xl-workorder-init` 默认）；`inner` 仍（）、`narration` 仍【】且照旧要念。旧 v2/v3 单（含 ch14_seg01 / ch14_seg14）的 message 照旧「发送者本音画外念出」强检、不回改。v4 承 12 个 xl-* version +1；详见 `CHANGELOG.md` 顶节。

> 2026-12-26 晚：**长字幕换行**（xl-stitch v13 / xl-verify-evolve v10）——ASS 显示层在标点后 `\N` 断行（单行实测 ≤760px，Microsoft YaHei 28，854 屏宽安全宽 794），不改 `dialogues[].text` / `subtitleTimings[].text`；`verify-workorder` 的文字比对先去掉 `\N`。ch13 seg06–10 回改 7 行，从既有 concat + 旧音轨 `-c:a copy` 重烧，$0、不重生成视频。seg06 原成片被 PotPlayer 占用→曾另存 `ch13_seg06_15s_wrap.mp4`；用户关闭后已换回规范名 `ch13_seg06_15s.mp4`（hash 同，删 wrap，deliverables 已恢复）。

> 2026-12-26 用户新规（v3，新段起；旧段不回改）：**旁白 vs 内心独白按归属四问分开**——内心独白 `kind:"inner"` 只写该角色**此刻已经知道 / 已经发生 / 正在发生**、且是**人物心里的话 / 念头**的事（第一人称，字幕 `（…）`）；**未发生 / 预知 / 剧透 / 角色不知道或不在场 → `kind:"narration"` 旁白**（speaker `旁白`、第三人称、字幕 `【…】`、独立「旁白声线」画外念出）；**人物当前状态（神态 / 表情 / 生理反应 / 动作 / 处境）的客观描述也是旁白，不是内心独白**（例「我的眼眶红了，声音颤抖得厉害。」，即使第一人称、角色本人知道也一样）。四问见 `_shared/workorder.md`「旁白 vs 内心独白」。v3 继承 v2（inner 括号、手机消息必须念）＋新增旁白；新单 `params.subtitleConvention="v3"`（xl-workorder-init 默认）。涉及 13 个 xl-* 技能 version +1。

> 2026-12-26 用户新规（v2，新段起；旧段不回改）：**内心独白字幕用全角括号（）包住**，对白与手机消息字幕不加括号；**角色手机消息（kind:"message"）必须由发送者本人固定声线画外念出**（和台词一样有人声，干声无回音、不套内心独白声线），不得再写「无语音 / 消息字幕」。新单 params.subtitleConvention="v2"（xl-workorder-init 默认）；verify-workorder 只对 v2 强检。涉及 11 个 xl-* 技能 version +1（workorder-init / storyboard-beats / storyboard-prompts / unit-plan / dialogue-voice / ambient-sound / video-gate / clip-review / stitch / verify-evolve / narration-to-inner）。

> 更新：2026-12-25 · 首次 15 秒全链试点通过；新增音频 / 接缝 / 编排 / 初始化 / 角色定妆技能；**补齐小切片缺漏（入口、路由、通用验证、定妆 owner、reject 归因、音频 QC、登记对账）**（音频 native 分支仍未实测） · ch7 片段03 PASS（3/3；u3 warn） · ch7 片段05 PASS（3/3；u2 warn；route 首跑） · **ch9 01–35 全 PASS/verified（35 段；2 处返工，4 条轻 warn）** · **音频纠偏：用户只说不要环境背景音乐，不是要静音；`xl-stitch` v7 不再 `-an`，保留 HappyWan 原带音轨；ch9 35 段已重拼回原声（$0），`xl-verify-evolve` v4** · **2026-12-25 晚新规（新段起）：第三人称旁白改角色第一人称内心独白并要有声音（画外音、嘴唇不动）；提示词声音只写人物说话声（对白 + 内心独白）+ 音效，不写背景音乐，negative 压「背景音乐、配乐、BGM」；旧 ch7–ch9 不回改**
> 2026-12-25 21:25 更新：46 个 xl-* 的 SKILL.md 正文轻压（93,853→90,489 B，−3.6%；原文存各技能 `references/full-original.md`，version +1）。
> 2026-12-25 晚追加：**内心独白声线**——固定声线短语后接 `data/xl/voice-cast.md`「内心独白声线」原句（同一个人的音色底子，更轻更内收、气声更多、更慢更小；**回音／混响明显更重**）；现场对白干声无回音。6 个技能 version +1，旧 SKILL 存 `archive/<skill>/v<旧版>/`。
> 2026-12-26 新增第 49 个技能 **xl-subtitle-parens**（影视线 18）：旧章内心独白字幕批量补全角括号并重烧（只认 kind="inner"，`concat.mp4` 视频 + 旧成片 AAC 直拷，$0、可回滚；ch8 25 段/56 条实跑 + fixture 回归）。

## 技能版本

| 技能 | version | 最近改动 |
|---|---|---|
| xl-workorder-init | 6 | 2026-12-26 v5：new-workorder 默认写 params.subtitleConvention="v5"（旁白也只上字幕、不念） |
| xl-storyboard-beats | 8 | 2026-12-26 v5：旁白只上字幕、不念、不写进提示词（旧 v3/v4 仍念） |
| xl-storyboard-prompts | 10 | 2026-12-26 v5：check-prompts 增 v5（旁白原文 / 朗读句不进提示词、呈现=后期字幕）；旧 v3/v4 仍验旁白念出 |
| xl-unit-plan | 12 | 2026-12-26 v5：narration 只上字幕【…】、不进 prompt / delivery；subtitleConvention=v5 |
| xl-dialogue-voice | 11 | 2026-12-26 v5：narration 不进 voiceCast / delivery / cue、不验声；check-voice 判 v5 narration 带 delivery / voiceCast 旁白 fail |
| xl-ambient-sound | 9 | 2026-12-26 v5：旁白不算说话声（只上字幕、不验人声） |
| xl-clip-bridge | 4 | **2026-12-25 晚：主文件正文压缩（3133→3068 B，−2.1%）；原文入 `references/full-original.md`** |
| xl-firstframe | 5 | **2026-12-25 晚：主文件正文压缩（4093→3865 B，−5.6%）；原文入 `references/full-original.md`** |
| xl-video-gate | 12 | 2026-12-26 v5：旁白只上字幕不念（prompt 无原文 / 朗读句；不进 delivery / voiceCast / 验声） |
| xl-happywan | 10 | 2026-12-26 v5：旁白只上字幕、不写进 prompt |
| xl-clip-review | 12 | 2026-12-27 验收机制：只判 4 类硬失败（acceptance-rubric）；其余疑点不拒绝、不写保留项；判决经 flow finish --verdicts 写 clipSha+rubric 缓存；旧「有疑点=reject」作废 |
| xl-stitch | 16 | 2026-12-27 验收机制：stitch 后 next=[]，由 flow finish 收口（audio-qc(final)→verify→finalize）；xl-production-log / xl-verify-evolve 移出交付队列 |
| xl-production-log | 3 | **2026-12-25 晚：主文件正文压缩（1992→1892 B，−5.0%）；原文入 `references/full-original.md`** |
| xl-verify-evolve | 15 | 2026-12-27 验收机制：退出交付链（stitch 不再指向它），只在失败/用户投诉后做维护复盘；验收判决只认 flow finish 的 acceptance.json；交付链到 done:true 即结束 |
| xl-narration-to-inner | 4 | 2026-12-26 v3：旧旁白→独白前先过知识边界三问；未发生/角色不知道的保留旁白，不硬转 |
| xl-music-removal | 1 | **2026-12-25 晚新增**：旧段去背景音乐（HPSS 只留瞬态 + 纯底噪床；有对白 unit 用 htdemucs vocals）；ch8_seg02 试点（v3→v4） |
| xl-subtitle-parens | 2 | **2026-12-26 新增→v2**：旧章内心独白字幕批量补全角括号并重烧（kind=inner only；concat 视频 + 旧成片 AAC 直拷；$0、可 --check/--restore；ch8 25 段/56 条 + fixture 回归）。v2：兼容消息卡 displayText/render:false、一条 inner 拆多条 timing 各片段各包、raised 预览、行号式 _preview_u 自动识别、独立 --backup-dir；ch11 22 段/57 行（56 条原文）+ Canvas 同步 |
| xl-role-lock | 2 | **2026-12-25 晚：主文件正文压缩（2635→2574 B，−2.3%）；原文入 `references/full-original.md`** |
| xl-skill-authoring | 6 | 2026-12-26 token 优化：技能索引路径改 `.dsh/agents/skill-index.md`（AGENTS.md 拆分后 ≤5000 字符）；外链说明保留 |
| xl-skill-compose | 8 | 2026-12-26 token 优化：读 `.dsh/agents/skill-index.md` 索引（路径同步） |
| xl-write-brief | 2 | **2026-12-25 晚：主文件正文压缩（1719→1627 B，−5.4%）；原文入 `references/full-original.md`** |
| xl-write-outline | 2 | **2026-12-25 晚：主文件正文压缩（1227→1180 B，−3.8%）；原文入 `references/full-original.md`** |
| xl-write-draft | 2 | **2026-12-25 晚：主文件正文压缩（1524→1460 B，−4.2%）；原文入 `references/full-original.md`** |
| xl-write-revise | 2 | **2026-12-25 晚：主文件正文压缩（1192→1148 B，−3.7%）；原文入 `references/full-original.md`** |
| xl-write-check | 2 | **2026-12-25 晚：主文件正文压缩（1524→1454 B，−4.6%）；原文入 `references/full-original.md`** |
| xl-write-sync | 2 | **2026-12-25 晚：主文件正文压缩（1459→1392 B，−4.6%）；原文入 `references/full-original.md`** |
| xl-write-insert | 2 | **2026-12-25 晚：主文件正文压缩（1485→1419 B，−4.4%）；原文入 `references/full-original.md`** |
| xl-write-backup | 2 | **2026-12-25 晚：主文件正文压缩（988→960 B，−2.8%）；原文入 `references/full-original.md`** |
| xl-write-log | 2 | **2026-12-25 晚：主文件正文压缩（1164→1132 B，−2.7%）；原文入 `references/full-original.md`** |
| xl-web-map | 2 | **2026-12-25 晚：主文件正文压缩（1294→1292 B，−0.2%）；原文入 `references/full-original.md`** |
| xl-web-data | 2 | **2026-12-25 晚：主文件正文压缩（1378→1373 B，−0.4%）；原文入 `references/full-original.md`** |
| xl-web-server | 2 | **2026-12-25 晚：主文件正文压缩（1264→1262 B，−0.2%）；原文入 `references/full-original.md`** |
| xl-web-editor | 2 | **2026-12-25 晚：主文件正文压缩（1457→1448 B，−0.6%）；原文入 `references/full-original.md`** |
| xl-web-reader | 2 | **2026-12-25 晚：主文件正文压缩（1332→1323 B，−0.7%）；原文入 `references/full-original.md`** |
| xl-web-deploy | 2 | **2026-12-25 晚：主文件正文压缩（1299→1293 B，−0.5%）；原文入 `references/full-original.md`** |
| xl-web-debug | 2 | **2026-12-25 晚：主文件正文压缩（1074→1023 B，−4.7%）；原文入 `references/full-original.md`** |
| xl-old-map | 2 | **2026-12-25 晚：主文件正文压缩（1022→1020 B，−0.2%）；原文入 `references/full-original.md`** |
| xl-old-storage | 2 | **2026-12-25 晚：主文件正文压缩（1253→1242 B，−0.9%）；原文入 `references/full-original.md`** |
| xl-old-render | 2 | **2026-12-25 晚：主文件正文压缩（1068→1060 B，−0.7%）；原文入 `references/full-original.md`** |
| xl-old-ui | 2 | **2026-12-25 晚：主文件正文压缩（1253→1246 B，−0.6%）；原文入 `references/full-original.md`** |
| xl-old-debug | 2 | **2026-12-25 晚：主文件正文压缩（814→811 B，−0.4%）；原文入 `references/full-original.md`** |
| xl-canvas-read | 3 | **2026-12-25 晚：主文件正文压缩（1812→1768 B，−2.4%）；原文入 `references/full-original.md`** |
| xl-canvas-create | 3 | **2026-12-25 晚：主文件正文压缩（2357→2249 B，−4.6%）；原文入 `references/full-original.md`** |
| xl-canvas-edit | 2 | **2026-12-25 晚：主文件正文压缩（1466→1428 B，−2.6%）；原文入 `references/full-original.md`** |
| xl-canvas-layout | 3 | **2026-12-25 晚：主文件正文压缩（1907→1860 B，−2.5%）；原文入 `references/full-original.md`** |
| xl-canvas-wire | 2 | **2026-12-25 晚：主文件正文压缩（1502→1495 B，−0.5%）；原文入 `references/full-original.md`** |
| xl-canvas-run | 2 | **2026-12-25 晚：主文件正文压缩（1725→1718 B，−0.4%）；原文入 `references/full-original.md`** |
| xl-canvas-check | 2 | **2026-12-25 晚：主文件正文压缩（1197→1168 B，−2.4%）；原文入 `references/full-original.md`** |
| xl-canvas-remove | 2 | **2026-12-25 晚：主文件正文压缩（1119→1086 B，−2.9%）；原文入 `references/full-original.md`** |
| xl-context-pack | 2 | 2026-12-27 测试复盘：批量选择器（--workorders / --chapter --from --count / --pending）→ 共享规则 + 每单状态批量包（≤3k token）；单件不变、无 preflight 锁 |
| xl-context-budget | 2 | 2026-12-27 测试复盘：audit 计入 compaction/summary.usage + 失败估算（83 start/7 成功/76 失败、output 829,145 回放）；compactionFailed>0 → stop；默认 context 450k；分列 assistant/compaction/measured/estimated |
| xl-tool-scope | 1 | 2026-12-26 token 优化：新增——xl-video 预设最小工具面检查（check-scope） |
| xl-flow-run | 3 | 2026-12-27 验收机制：flow finish 一条命令收口（subtitles→audio-qc→report→视觉判决→review→stitch→audio-qc(final)→verify→finalize）；acceptance.json 判决表（pass/warn/fail/pending + blockers action）；每 unit 1 张 contact sheet + 4 类硬失败 rubric + clipSha+rubric 判决缓存；claims 单一写者（locked / stateChangedByOther）；old review/verify/status 共用验收引擎 |
| xl-reasoning-tier | 1 | 2026-12-26 token 优化：新增——low / high / max 选档与会话级切换（实测 deepseek-flash 无 medium） |
| xl-subagent-budget | 1 | 2026-12-26 token 优化：新增——派单四块 + 回执验收 + 子代理对账 |

## 已验证交付

| 工作单 | 段落 | 结论 | 证据 |
|---|---|---|---|
| ch7_seg02 | 第七章 片段02《你怎么知道我的口味》 | **PASS**（3/3；u2 重试 1 次） | data/xl/ch7/seg02/verify.md、CASE-20261225-ch7-seg02.md |
| ch7_seg03 | 第七章 片段03《天天给你买咖啡？》 | **PASS**（3/3；u3 warn；1 次首帧重做，0 次视频重试） | data/xl/ch7/seg03/verify.md、CASE-20261225-ch7-seg03.md |
| ch7_seg04 | 第七章 片段04《他在追你啊》 | **PASS**（3/3；u3 warn；快速流水线 7分06秒） | data/xl/ch7/seg04/verify.md、memory 2026-12-25-003 |
| ch7_seg05 | 第七章 片段05《他是老板》 | **PASS**（3/3；u2 warn；首用声线短语；route 全程） | data/xl/ch7/seg05/verify.md、memory 2026-12-25-004 |
| ch7_seg06–18 | 第七章 片段06–18（13 段） | **PASS**（批量；逐段 3/3，轻 warn 见 review） | data/xl/ch7/seg06–18/verify.md |
| ch8_seg01–25 | 第八章 余温（25 段，新编 25 段分镜） | **PASS**（批量；逐段 3/3） | data/xl/ch8/seg01–25/verify.md |
| ch9_seg01–35 | 第九章 风波骤起（35 段，新编 35 段分镜，h264+AAC 保留原带人声／环境声） | **PASS**（逐段 3/3；4 条轻 warn；seg09 u2 重设面部近景、seg23 u3 重做双人近景；2026-12-25 音频重拼后 verified） | data/xl/ch9/seg01–35/verify.md、data/xl/ch9/BATCH_REPORT.md、data/xl/ch9/AUDIO_FIX.md |
| ch10_seg01 | 第十章 误会重重（首段，2026-12-25 晚新规内心独白试点） | **PASS**（3/3；$0.041；u1 v1 嘴唇张合 → prompt 强化后 v2 PASS，复用首帧；warn 目光落杯略弱；audio-qc final −18.8 LUFS warn） | data/xl/ch10/seg01/verify.md、cases/CASE-20261225-ch10-seg01-inner-voice-pilot.md |
| ch10_seg02 | 第十章 误会重重（第二段，内心独白 + 现场对白；u3 首帧返工 1 次） | **PASS**（3/3；$0.0325；u3 首帧 v1 手机在手里 → v2 双手空着 + 手机离袋半空下落 accepted；audio-qc final −19.4 LUFS warn） | data/xl/ch10/seg02/verify.md、cases/CASE-20261225-ch10-seg02-pantry-phone-fall.md |
| ch10_seg03–23 | 第十章 误会重重（21 段批量，余下全文） | **PASS**（批量；21/21 段、63/63 units；入账 $0.6775；seg22 首帧失败借 u1；audio-qc warn 偏轻） | data/xl/ch10/seg03–23/verify.md、data/xl/ch10/BATCH_REPORT.md、cases/CASE-20261225-ch10-tail-batch.md |
| ch11_seg01 | 第十一章 心墙渐融（首段，第十一章新建章节画布 proj-e2eaf005；v1→v2 内心独白声线新规回炉） | **PASS**（3/3；$0.06 用满 hardCap；v1 旧措辞 → 补 voice-cast「内心独白声线」原句 + 同步 canvas 节点后重跑 v2；warn：回音/混响无可测差异、audio-qc u1→u2 响度差 3.5 LU） | data/xl/ch11/seg01/verify.md、cases/CASE-20261225-ch11-seg01-inner-echo-v2.md |
| ch11_seg02 | 第十一章 心墙渐融（第二段，内心独白声线新规首试） | **PASS**（3/3；$0.0305；u2 首帧 timeout→重试；u2 视频 content_policy×2→改温和措辞第 3 次成功；warn：回音听感未证、audio-qc final −18.7 LUFS；subtitleTimings 修正重拼） | data/xl/ch11/seg02/verify.md、cases/CASE-20261225-ch11-seg02-inner-echo.md |
| ch11_seg03 | 第十一章 心墙渐融（第三段，顾深浅灰衬衫新定妆；u1 视频 content_policy 改温和措辞） | **PASS**（3/3；$0.0315 + 新定妆 $0.001；u1 首帧异常/视频 content_policy→温和改词第2次过；warn：回音听感、final −18.7 LUFS、响度差 3.6/3.7 LU） | data/xl/ch11/seg03/verify.md、cases/CASE-20261225-ch11-seg03-lightgray-pantry.md |

合格段数：103 / 103（已验证 ch7 02–18 + ch8 01–25 + ch9 01–35 + ch10 01–23 + ch11 01–03）

## 待用户确认

- 2026-12-25 批量（ch7 06–18 + ch8 01–25，38 段）已完成；ch9 01–35（35 段）已按「继续生成第9章」授权完成；ch6 13–19（7 段 ≈ $0.2205 含首帧）仍待用户授权，未动。

## 进行中的偏差 / 待提案

- 无（已落 2 个低风险修订：PROP-20261225-01 gate 预算口径；PROP-20261225-02 关键负面动作写法 + 字幕入点）
- 2026-12-25 小切片缺漏补齐已落地（用户确认）：见 `proposals/PROP-20261225-03-slice-gaps.md` 与 `CHANGELOG.md` 末节。

## 待观察

- 2026-12-25 ch11_seg02（新内心声线首试）：u2 按 voice-cast「内心独白声线」原句进入生成，但原句两次 content_policy → 回 xl-unit-plan 改温和同义措辞（去「气声更多／牙齿不外露」，改「气息更柔、安静放松」）、同步 canvas node 后第 3 次成功；回音听感仍需人耳。另：review 曾把 subtitleTimings 写成 unit 内相对秒造成字幕重叠 → 改全局秒重 stitch，初版留档。

- 2026-12-25 ch11_seg01（跨 session 新规撞车）：v1 生成时碰 22:05「内心独白声线」新规 → 改 prompt + 同步 canvas 节点后同档重跑 v2（首帧复用）。两条工程教训：①并行 session 下技能文件会中途被改，动笔前重读版本/mtime；②重跑节点不能以「status=completed」做幂等键（会接管旧资产形成假进度），要 POST run 并断言新 asset。另记 warn：HappyWan Lite 对「更重回音/混响」原句无可测尾音差异（全独白段无参考对白）。

- 2026-12-25 ch10_seg03–23 批量（21 段）：failed fetch / content_policy / 首帧节点未同步 均按 xl-firstframe / xl-happywan 同档重试后过；批量中服务偶发 ECONNRESET（GET 重试后过）；规范中途给 inner 声线加回音要求 → 本批未重生成，只在 prompt/notes 补记。

- 2026-12-25 ch10_seg02（第二样本）：内心独白 + 现场对白混合 3/3 PASS；首帧写「手机从裤袋滑落」被画成顾深手里握着手机 → 归因 frame，framePrompt 正面写「双手空着 + 手机离袋悬在半空向下坠落」+ negative「手里拿着手机/手持手机」后 v2 accepted。候选把这类短语收进 xl-firstframe 返工备忘，待复现再提案。

- 2026-12-25 ch10_seg01 新规首段实拍（首个样本）：3/3 PASS；v1 u1 嘴唇随内心独白张合（STT 逐字命中、有音效）→ 归因 prompt 强化闭唇 v2 PASS（warn 目光落杯略弱）。8fps 嘴部特写比 25fps 更能抓问题；候选把「内心独白闭合嘴」的 8fps 抽帧和负面词加入 xl-clip-review / xl-unit-plan，但只 1 个样本，先记 case、待复现。

- ch7_seg03：3/3 PASS（u3 后缩幅度偏小 warn）；u3 首帧 v1 多一只咖啡杯→写死道具数量重做 v2 后过；无视频重试。
- u3 耳尖泛红偏弱（warn）；3 条 clip 带 AAC 环境音、未逐句听校（按方案默认不要求原声）。
- `xl-dialogue-voice` 是新增未实测路线：官方 schema 说 `happywan-lite` 支持 `generate_audio`，但本机 OpenTV `NATIVE_AUDIO_VIDEO_MODELS` 漏了 lite，descriptor 仍是 `supportsAudioOutput:false`。未修前按技能闸门只能 `blocked`，未花钱重生成、现有 `ch7_seg02` / 成片未改。
- `xl-ambient-sound` 走同一 `generate_audio` 断点，也未付费实测；`xl-clip-bridge` 的首尾抽帧脚本已用现有 3 条 clip 验证可出图，但接缝规则未实改现有成片。默认字幕档 / 旧工作单不加载新技能、不受影响。
- `xl-stitch/scripts/audio-qc.mjs` 只在合成 fixture 上跑过（ch7_seg02 默认字幕档会 skip）；native-* 真片未实测。
- `xl-skill-compose` 的 `route` 仍是可选字段，未回填旧单 ch7_seg02–04；新协议（route 唯一队列 + route-step）已于 ch7_seg05 真跑一轮（init→verified 全程 10 步弹队首，route 最终清空）通过；此前只做过静态 / fixture 回归。
- ch7_seg05：3/3 PASS（u2 后靠幅度不大 warn）；首次按 voice-cast 在 u2 prompt 引号台词前逐字写固定声线短语（软约束，subtitle-only，未验声）；首帧全一次成功、视频 0 重试。
- `xl-workorder-init` / `xl-role-lock` 都是新技能：init 只建空单（fixture 自测）；role-lock 未真的生成新定妆图（没花钱）。
- 写 / 改技能的规则见 `xl-skill-authoring`；`check-skills.mjs` 已核对 AGENTS.md 计数/description 与 STATUS 版本，47 个全部通过。
- 竖屏变体的独立 id / 输出目录约定仍未扩展（recipe `new-vertical-task` 已标注这一限制）。
- 同类偏差 ≥2 次 / 新任务没覆盖 / 用户指出 → 再提案。

- 2026-12-25 批量：ch7 06–18 + ch8 01–25 全部 PASS；首帧并发 8 出现 12 次瞬时 no-charge error，降并发 3 重试全成；视频 ch8_seg24/u1 首轮 content_policy_violation 未扣费失败、平台自动重试第 2 次成功；新增林晚居家/白裙定妆（nano-banana-3-lite）。
- 2026-12-25 ch9：35 段/105 units 全 PASS；workorder $1.115 + 程昱商务定妆 $0.001 = $1.116；余额 27.554 → 26.437（3 位小数显示差 $0.001）。初版误用 -an 静音（35 条无音轨）→ 当日下午已重拼保留原带 AAC（35/35 有音轨；$0），见 AUDIO_FIX.md。返工：seg09 u2 手部特写 3 次 content_policy → 面部近景成功（须同步 canvas node prompt，曾废 1 张首帧 $0.001）；seg23 u3 顾深深灰短袖 → 补 gu_office ref 双人近景重做。4 条轻 warn。详见 data/xl/ch9/BATCH_REPORT.md、CASE-20261225-batch-ch9.md。

- 2026-12-25 ch11_seg03：新服装走 xl-role-lock 补顾深浅灰衬衫（$0.001）；上传资产需把 result.asset 回填 ref 节点，否则图生图 image_i2i_missing_source（$0）；首帧失败期间出现非本流程额外重试，u1 曾被改未授权 nano-banana-2 text-to-image（已取消/还原默认同档）；u1 视频 content_policy×1→温和同义改词+同步 canvas→复闸→第2次成功；warn：回音听感、final −18.7 LUFS、响度差 3.6/3.7 LU。

- 2026-12-26 ch11 seg04–23 批量 20 段/60 units：20/20 verified，入账 $0.632；首轮视频 48/60；10 个 content_policy + fetch/503 失败多次重试；9 个通过简化中性 prompt；seg13 u3 经重设镜头 + 纯画面减负通过（最终无对白/独白，少 2 条字幕）；seg15 u1 经重设镜头 + 简化中性 prompt 通过（保留改写后的两条独白）。教训：改 prompt 必须同步 canvas node（replan 后曾漏同步导致白跑一次）；content_policy 时先减负措辞/去口型细节，仍拒则重设镜头或纯画面。详见 data/xl/ch11/BATCH_REPORT.md。

- 2026-12-26 ch12 seg01–05 首批 5 段 / 15 units：5/5 verified，入账 $0.1585（frame .016 + video .1425）；新建第十二章章节画布 proj-053ce4e3 / canvas-1。v2 独白括号；STT 校时并纠正 seg02 u2 实际顺序（嗯？→独白）；content_policy 4 个→简化中性 prompt 过 3 个；seg03 u1 重设镜头+减负删 1 条独白后成功（字幕 28/29）。详见 data/xl/ch12/BATCH_REPORT.md。

- 2026-12-26 ch12 seg06–27 补完 22 段/66 units：22/22 verified，入账 $0.694（frame .067 + video .627）；第十二章全章 01–27 成片。首轮 19 条 content_policy → 简化中性版 16 条过；seg09 u1、seg11 u2 三次仍拒 → 按先例重设镜头 v2（新首帧、重新计次，分别纯画面少 2 条独白 / 留 2 条现场对白）首次过；seg10 u3 第2次 workspace transient 第3次过。audio-qc：seg22 loudnorm+volume −1.2dB 后过。STT：发现并重排 seg06 u1（顾深先→独白后）；50 自动 + 8 人工 + 6 保留初排；全部 22 段按校准时间重烧。证据 data/xl/ch12/BATCH_REPORT_06-27.md。

- 2026-12-26 ch99_seg01 非章节测试（林晚《白裙独舞》15s，独立项目 proj-1bf5480c）：3/3 PASS verified，$0.04；16:9 HappyWan Lite 480P 3×5s，同镜连续尾帧交接（u1→u2→u3 尾=首 SHA256 一致）；u1 v1 因「极缓慢推近」被模型执行成明显拉近 → 举高手/脚出画 REJECT（归因 prompt，$0.0095），改机位完全固定 + 更宽首帧（人物约 2/3 高）→ v2 PASS；无台词（片名条 0.30–3.20s），无人物说话声/无 BGM；audio-qc −33.3 LUFS / TP −10.7 dBFS warn。非章节新任务：用 ch99 占位 + kind:"non-chapter-test"，未改 schema；提案 PROP-20261226-standalone-nonchapter-workorder.md。

- 2026-12-26 ch13 seg11–38 收尾：27 段出 15s 成片，26 verified；2 blocked（seg30 u1 旁白 3 次上限仍缺声；seg37 u2 实际 happywan-prime .325 超 hardCap → verify 唯一失败）。全章 36 verified / 2 blocked，workorder .686 = project.totalCostUsd。修复 collector 复用旧 clip 的 9 units 假成功入账+12 次真实重生成（.114 余额精确对上）。case: xl-verify-evolve/cases/CASE-20261226-ch13-rem-batch.md；报告 data/xl/ch13/BATCH_REPORT_11-38.md。

- 2026-12-27 ch14 seg07–11 v5b 后五段：5/5 verified、blocked 0；workorders 累计 $0.1765（15 已付首帧 $.015 + 17 付费视频 attempt $.1615），33 attempts；17 条付费视频中 15 采用、2 条拒收各同档重试 1 次成功（seg08u1 decoded peak 过载/TP +0.9；seg11u3 STT 低置信+VAD0+能量帧约4% 的 inner 缺声），各额外 $.0095，均未触顶、不刷。spoken 逐字全中，narration-only 5/5 VAD0，inner 5/5 可懂完整/闭唇；但 inner 粗指标更响、尾窗仅弱辅助，主观更轻/气声/重混响未验证，保留听感风险。成片全通过但 audio-qc 10 warn，保留原带未压响度。余额差 $.1615 只等增量视频，不含已付首帧，matched=false 原样记录。4 处 ASS 显示层换行、17/17 肉眼通过；回挂画布 210 nodes/294 edges。未改硬规则/价格/旧段；case CASE-20261227-ch14-seg07-11-v5b.md，经验 2026-12-27-021，报告 data/xl/ch14/BATCH_REPORT_v5_seg07-11.md。
