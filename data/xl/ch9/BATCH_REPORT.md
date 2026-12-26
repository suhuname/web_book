# 第九章《风波骤起》批量影视化报告（2026-12-25）

> **2026-12-25 音频修复**：初版把「不要环境背景音乐」误做成全静音；当日下午已用原 raw clip 重拼全章 35 段，保留 HappyWan 原带人声／环境声（AAC 48k 立体声），不另配乐，$0 重生成。初版以下「无音轨 / 静音」文字为历史记录，以文末「音频修复」为准。

- 授权：用户 2026-12-25「当前已经生成到第八章，继续生成第9章的内容」→ 按最低价档 HappyWan Lite 480P 5s 继续，不升档。
- 范围：`data/chapters/ch_9.json` 全章新拆 **35 段**（`ch9_seg01`–`ch9_seg35`），105 个 5 秒 unit；无旧 `storyboard_ch9.md`，按 `xl-storyboard-beats` 新编。
- 结果：**35/35 段 verified；105/105 unit PASS；3/3 PASS 每段**。4 条轻 warn（3 段）：seg19 u2（沈瑶由坐改站，衔接略跳）、seg34 u3（旧照用手持打印照而非手机屏缩略图）、seg35 u1/u2（旧照白裙变成白色短袖、裙摆未入镜）。
- 成片：`assets/renders/ch9/ch9_seg01_15s.mp4` … `ch9_seg35_15s.mp4`，全部 **15.000s / 854×480 / 24fps / h264 + AAC 48k 立体声**（2026-12-25 音频修复：保留 HappyWan 原带人声／环境声，不另配乐；修复前的静音版留档 `data/xl/ch9/_backup_silent_v1/`）。每条另有 `_15s.ass` 与 `_15s_preview*.png`；共 140 条后期字幕。
- 参考/转录：`data/xl/voice-cast.md` 新增 程昱 固定声线短语；`assets/role/程昱_全身_商务.png`（864×1152 真 PNG，3:4）+ manifest `characters.6.locks` 登记录「商务」+ `data/xl/roles/程昱_商务.md` 验收。

## 成本与余额

| 项 | 金额 |
|---|---:|
| 基础 105 首帧（105×$0.001） | $0.105 |
| 返工首帧 2 张（seg09 u2 重设 + seg23 u3 重做） | $0.002 |
| 误用旧 prompt 的废首帧 1 张（seg09 u2） | $0.001 |
| 成功视频 105 条（105×$0.0095） | $0.9975 |
| 返工前旧 seg23 u3 clip（已弃用） | $0.0095 |
| **workorder costUsd 合计** | **$1.115** |
| 程昱 商务定妆 1 张（nano-banana-3-lite） | $0.001 |
| **本批合计** | **$1.116** |
| 余额（opentv doctor） | 27.554 → **26.437**（显示差 $1.117，较 recorded $1.116 多 $0.001；余额只显示 3 位小数，取整差，见下） |

- 逐段 `workorder.costAudit` 用滚动余额（期初 27.554 → 程昱定妆 $0.001 → 27.553 → 按 attempts 滚动 → 26.438）。opentv doctor 批次末实测 **26.437**，较滚动值低 **$0.001**；判断为 3 位小数显示取整（或 1 次 fetch failed 首帧的 1 厘差），未能从平台取得 4 位明细。**不把它伪装成完全对上**。
- 特例：`ch9_seg09` $0.0335（比标准多 $0.002：误用旧 canvas prompt 的废首帧 $0.001 + 新方案首帧 $0.001）；`ch9_seg23` $0.042（比标准多 $0.0105：重做首帧 $0.001 + 重做视频 $0.0095）。其余 33 段均 $0.0315。

## 特殊返工（留档）

### ch9_seg09 · u2（手部特写 → 面部近景）
- 原计划：u2 = 林晚在隔间里交握双手的特写，字幕「抄袭。」「这两个字对设计师来说，是最致命的指控。」
- 原方案 HappyWan Lite 连续 **3 次** 被 OpenDesign `content_policy_violation` 拒绝（均未扣费）：task `vwt_a4ab66ae-8830-4c38-9197-6c2ac3f7e010`、`vwt_3b40a82e-eafc-465e-95d4-8aaed39c8a9f`、`vwt_3285a978-1e36-4664-83b2-b78b3ed0c916`（第 1 次原样；第 2 次原样重试；第 3 次改安全措辞后仍被拒）。依铁律未再硬刷。
- 处理：回 `xl-unit-plan` **重设 u2 镜头方案**为「近景面部 + 眼眶泛红 + 抿唇忍泪」（同 5s 槽位、同台词/字幕/时长/预算结构），新首帧 + 新视频 1 次成功。旧手部首帧 / frame 记录状态 `superseded`，旧 `u2_f.v1.png`、`u2.v1.jpg`、`frames-result-u2.v1.json` 留档；3 条 failed clip attempts（cost 0）+ 1 条 failed frame（$0.001，误用旧 prompt 的废片）保留在 attempts[]。
- 计费：$0.0335；attempts 11 条（frame success 4 含旧首帧、frame failed paid 1、clip success 3、clip failed zero 3）。旧 u2 clip 不存在（3 次均未生成）。

### ch9_seg23 · u3（顾深服装不符 → 双人近景重做）
- 初次 clip review 发现：u3 顾深穿深灰短袖衬衫（该 unit 的 res 只带 `lin_cf`，未 include `gu_office`），与锁定「深蓝长袖衬衫」不符 → reject，归因 frame/prompt（缺顾深参考与服装字眼）。
- 处理：重设 u3 为「顾深+林晚双人近景」，`refs=['gu_office','lin_cf']`（画布补 `ref-gu_office → frame-u3` 边），写死深蓝长袖衬衫；新首帧 1 次成功 + 新视频 1 次成功。旧 `u3_f.png`→`u3_f.v1.png`、旧 clip→`assets/renders/ch9/seg23/raw/u3.v1.mp4`、旧 result 留档；旧 clip attempt 标 failed（已付费 $0.0095，保留成本），另记 1 条 review reject（$0）。`attempts` 9 条。
- 计费：$0.042（标准 + $0.0105）。

## 关键文件

- 工作单：`data/workorders/ch9_seg01.json` … `ch9_seg35.json`（全 stage=verified，`next=[]`、`route=[]`，costAudit 已写）
- 分段资料：`data/xl/ch9/segNN/{compose.md,beats.md,prompts.md,gate.md,review.md,review/seg_sheet30.jpg,verify.md,trim/,concat.mp4,list.txt,stitch-probe.json}`
- 首帧：`assets/keyframes/ch9/segNN/u{1,2,3}_f.png`（1344×756）
- 原始 clip：`assets/renders/ch9/segNN/raw/u{1,2,3}.mp4`（854×480、5.042s）
- 成片：`assets/renders/ch9/ch9_segNN_15s.mp4` + `.ass` + `_preview*.png`
- 主画布：`proj-722ea1b9 / canvas-1`，ch9 35 个成片节点已挂（`09-01`…`09-35`，y 12808 → 22872，x 946.4，节点总数 45→80）；`temp/xl-batch/attach-result.json`
- 台账/进度：`data/xl/ledger.csv` 新增 35 行；`data/xl/PROGRESS.md` 新增 35 行
- 脚本区（可追溯）：`temp/xl-batch/plan-ch9a..d.mjs`、`p9-subs.mjs`、`build-p9.mjs`、`rework-ch9-seg09-2.mjs`、`rework-ch9-seg23-u3.mjs` 等

## 验证

- 35/35：`validate-workorder.mjs` PASS + `verify-workorder.mjs` PASS（15.000s ±0.05 / 854×480 / 24fps / h264 + AAC 保留原带音轨 / costUsd==attempts 合计 / 3 clip success attempts / checks gate 齐全）。
- 每段 `data/xl/ch9/segNN/verify.md`；`data/xl/ch9/BATCH_REPORT.md`（本文件）；case 见 `.dsh/skills/xl-verify-evolve/cases/CASE-20261225-batch-ch9.md`。
- ~~subtitle-only 静音：`stitch.mjs` 已改 `-an`（trim+成片），ffprobe 确认 35 条成片无 audio stream；Raw clip 自带 AAC 不进入成片。~~（已被 2026-12-25 音频修复推翻：v6 误把「不要背景音乐」做成静音；v7 起保留原带 AAC。）
- 首帧 105 基础（1344×756, 16:9）全 accepted；1 次 fetch failed（ch9_seg27/u1）重试成功（未扣费/未计 attempts）；1 次误用旧 prompt 的废首帧与 2 张 rework 首帧在 §成本；总 frames accepted 107。
- 未改正文、模型、价格策略；新增 voice-cast 程昱一句、程昱商务定妆与 manifest 登记属本章所需。

## 音频修复（2026-12-25 下午，xl-stitch v7）

- **用户反馈**：「我只是说不要环境背景音乐，现在视频都没有声音了」；试听 seg03（有台词）与 seg04（无台词）两段原带声后用户确认「可以」，随后授权整章重拼。
- **定位**：v6 把「不加 BGM」误读成 `subtitle-only` 成片一律 `-an` 静音 → ch9 35/35 成片只有 h264、无音频流。实测原 105 条 raw clip **105/105 带 AAC 48k 双声道且非静音**（整体 −37.7 ~ −17.7 LUFS；39 个有台词 unit 中位 −19.9，无台词 −26.7）；ch7/ch8 成片本来有音轨，只有 ch9 被消音。
- **做法（$0，不重新生成）**：脚本 `temp/xl-batch/audio-fix-ch9.mjs` 用原 3×5s raw + 现有 ASS 逐段重拼：trim 5.000s（`-c:a aac -b:a 128k -ar 48000 -ac 2`）→ concat → 烧字幕成片 `-c:v libx264 … -c:a aac -b:a 128k -ar 48000 -ac 2`；不传 `-an`，不另配乐。字幕/时长/分辨率/帧率未动，画面与旧版 SSIM 0.977（seg03）/0.984（seg04）复核同源。
- **留档**：静音版 35 条 + 原 workorder 备份 `data/xl/ch9/_backup_silent_v1/`（`workorders/` 子目录）。
- **workorder**：35 张 `updatedAt` 更新；`params.audioPolicy` 保持 `subtitle-only`（语义纠偏：只加字幕、不额外做 native 声音设计，**不是静音**；保留原带音轨）；`xl-stitch` / `xl-verify-evolve` check detail 同步改；新增 35 条 `xl-stitch-audio`（status=`warn`，见下）；`costUsd` 不变（$0）。
- **技能/规则**：`xl-stitch` v6→v7（默认保留原带音轨、不要 `-an`，audio-qc 有音轨就跑）；`xl-verify-evolve` v3→v4（clip 有音轨而成片无音轨 = fail，有音轨不再 warn）；`_shared/workorder.md`、`AGENTS.md`、`_evolution/STATUS.md`、`_evolution/CHANGELOG.md`、`cases/CASE-20261225-ch9-audio.md` 同步；旧技能归档 `xl-verify-evolve/archive/xl-stitch/v6/`、`archive/xl-verify-evolve/v3/`。
- **复验**：35× `validate-workorder.mjs` PASS + 35× `verify-workorder.mjs` PASS；`check-skills.mjs` PASS（46 个）。ffprobe 35/35：15.000s / 854×480 / 24fps / h264 + AAC 48k stereo、音频时长 15.000s。
- **audio-qc**（35/35 exit 0，写 `checks` status=`warn`）：成片 integrated −27.9 ~ −18.9 LUFS（35 条都低于建议 −18 ~ −14），21 段相邻 clip 差 >3 LU；真峰值 clip 最高 −1.4 dBFS、成片最高 −1.9 dBFS，安全。未做 loudnorm / 混音（保留用户试听确认的原带电平，零生成花费）。
- **试听文件**：`assets/renders/ch9/ch9_seg03_15s_audio_test.mp4`、`ch9_seg04_15s_audio_test.mp4` 为修复期间试用，正式重拼后已清理（正式版以 `ch9_segNN_15s.mp4` 为准）。
- **结算**：本次 $0；workorder `costUsd` 合计仍 $1.115（不含程昱定妆 $0.001），不新增 attempts。

## 旁白改人物独白（2026-12-25 晚，v2；xl-narration-to-inner）

- **请求**：用户「把第九章里面的旁白也换成角色的内心独白」。范围 = 全章 ch9 seg01–seg35 的第三人称「字幕」旁白（86 个 unit / 94 条旁白行）。
- **做法（$0，不重跑 HappyWan、不重做首帧、不改正文/raw）**：旁白改林晚第一人称「我……」内心独白（`kind:"inner"`，画外音、固定声线 + 内心独白声线原句进 prompt、negativePrompt 补 背景音乐/配乐/BGM/张嘴/口型）；Qwen3-TTS-12Hz-0.6B-Base 本地克隆林晚参考音（`assets/renders/ch9/by_segment/12月25日 (1).mp3`，参考文本「没有，就是……不太擅长这种集体活动。」）后期补录，逐条按 `data/xl/ch9/segNN/voice.md` 记录；原音轨 0 dB 完整保留（原人物台词语音/环境音不降不替换），TTS 只放进原音轨无对白的空档（faster-whisper 词时标空档 + 少量人工 override）；字幕与 ASS 同步换新文本/实际出声时段；从 `data/xl/ch9/segNN/concat.mp4`（无字幕基片）重烧成片。
- **结果**：34 段重出 v2（seg18 全段为沈瑶对白、无旁白，未动）；**76 条旁白已配音**（每 unit 合并多行为一条 TTS）+ **10 条仅改文本保留字幕不配音**（seg02 u1、seg12 u1、seg13 u3、seg14 u1、seg15 u2、seg16 u1、seg17 u3、seg21 u3、seg23 u1、seg26 u3——这些 unit 原音轨人声/对白已占满，ASR 词时标无足够空档，避免盖住原对话；见各段 voice.md「未配音的旁白」）。
- **成片/响度**：35/35 仍为 15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；v2 成片 −17.9 ~ −17.8 LUFS，真峰值 ≤ −1.5 dBTP；35 段 ASS 无重叠/重复字幕事件。
- **验收**：ASR（faster-whisper small）回读 76 条独白全部命中（同音字：程昱→承玉/程玉、顾深→顾身/固身、沈瑶→沈爻/沈耀、工位→公卫、皱眉→皱枚 等）；`validate-workorder.mjs` + `verify-workorder.mjs` 35/35 PASS、0 警告。证据：每段 `data/xl/ch9/segNN/voice.md`、workorder `voicePatch` / `rework` / `checks[]`（`xl-dialogue-voice-post`、`xl-stitch`）。
- **留档**：v1 成片/ASS/工作单/beats/prompts/verify 在 `data/xl/ch9/segNN/_backup_v1/`；批次脚本与中间产物在 `temp/ch9-batch-inner/`（backup_all / probe_words / make_rewrites / gen_all / pipeline / render / asr_all / docs）。
- **结算**：本次 $0；`costUsd` 未变（合计仍 $1.115，不含程昱定妆），attempts 未新增。

## 去背景音乐（2026-12-25 晚，v3；xl-music-removal）

- **请求**：用户「把第九章的背景音乐也去了」（承接第八章 ch8_seg03–25 批量去背景音乐）。
- **范围**：ch9 seg01–seg35 全 35 段 / 105 unit（seg18 无 TTS，本次为 v2；其余为 v3，都在 v2 内心独白版基础上）。
- **做法（$0，不重跑 HappyWan，不动画面/字幕/人声干声/raw）**：逐 5s unit 48k stereo 建新 bed：
  - **无对白 unit（58 个）**：librosa HPSS（n_fft=2048 / hop=512 / margin=3.0）**只留 percussive**（丢 H 与 residual），增益 `min(0.0075/rms, 0.22/peak)`，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - **有对白 unit（47 个）**：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字得到原对白。
  - **对白判定用 v1 原带 ASR 词时标，不只看工作单 dialogues**：HappyWan 原带里还有工作单未列的人声（seg13 三 unit 的汇报演讲「关于这次项目的风险评估…」、seg17 u3 的「林晚你被公司开除了…」、seg07 u1 / seg20 u2 / seg26 u1 的现场人声），按 ASR 判定都走 demucs 保留。
  - 混音：TTS 独白干声各自 −21.5 LUFS（与 v2 逐条一致，实测与 temp/ch9-batch-inner/render_*.json 的 gainDb/start 完全吻合）；amix normalize=0；post 0.8–2.1 dB 到 ≈ −17.8 LUFS；alimiter limit=0.84:level=0；从 `data/xl/ch9/segNN/concat.mp4`（无字幕基片）+ 原 ASS 重编码（crf20 / 24fps / AAC 192k）。
- **结果**：35/35 成片 15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；−17.7 ~ −17.9 LUFS，真峰值 −5.5 ~ −1.6 dBTP。处理后无对白 unit HPSS 谐波比 H/(H+P) 由 0.70–0.98 降到 ≤ 0.151（`temp/ch9-music-scan/post_hfrac.json`）；有对白 unit 语音电平相对 v1 仅 −0.0 ~ −0.8 dB（个别弱语音 seg07 u1 −3.2 dB）。
- **验收**：ASR（faster-whisper small，zh）回读 35 条成片，v2 的全部独白/对白逐字命中（同音字：程昱→承玉/成玉、顾深→顾身、林晚→凌晚/林婉、沈瑶→沈爻/沈姚、讲台→蔣台；seg12「林婉」与 seg31 重复尾句为 ASR 忽弱/幻觉，48k 立体声解码与 bed 复核台词都在）；`validate-workorder.mjs` + `verify-workorder.mjs` 35/35 PASS、0 警告。
- **留档**：每段改前成片/ASS/工作单/voice/verify → `data/xl/ch9/segNN/_backup_v2/`（seg18 沿用已有 `_backup_v1/`，其 v1 即改前状态）；脚本与中间产物 `temp/ch9-music-scan/`（scan / demucs_sep9 / clean9 / run_all9 / asr9 / docs9）。
- **结算**：本次 $0；`costUsd` 未变（合计仍 $1.115），attempts 未新增，`params.audioPolicy` 仍 `subtitle-only`。

## 独白重录 14 条 + 独白字幕加（）（2026-12-26 凌晨，v4；xl-narration-to-inner 返工，$0）

- **请求**：用户贴了 14 条字幕截图：「这些文本需要重新生成，人物音色偏离比较严重。同时人物内心独白需要用（）框起来和人物实际说话在字幕上要区分开来」（并补充「这些都是第九章的内容」）。
- **判定**：截图 14 条 = ch9 的 14 条 `kind:"inner"` 独白（seg01 u1、seg07 u1、seg09 u2、seg12 u2、seg14 u3、seg15 u3、seg20 u2、seg21 u2、seg22 u1、seg23 u2、seg24 u2、seg24 u3、seg33 u2、seg35 u1）。用 CAM++ 说话人嵌入（IndexTTS-2 自带 `campplus_cn_common.bin`，80 维 fbank → 192 维）对参考音 `12月25日 (1).mp3` 打分复核：**选中的 14 条 mean sim_ref 0.365，其余 62 条 0.596** —— 客观验证了「音色偏离」（最差 seg14 u3 = 0.083、seg24 u2 = 0.162、seg22 u1 = 0.202）。
- **重录（$0，不重跑 HappyWan、不改画面）**：同一参考音 + ref_text（`没有，就是……不太擅长这种集体活动。`）Qwen3-TTS-12Hz-0.6B-Base 默认采样（temperature 0.9 / top_k 50 / top_p 1.0，ICL）每条重生成 6–14 个候选（只留修剪后时长能进该 unit 空档的）；按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优（sim_v1mean/max = 对 5 条 ch9 原声林晚对白的相似度）；修剪 −45 dBFS / ±25 ms / 10 ms 淡入淡出同 v2。**14 条重录后 mean sim_ref 0.365 → 0.665**（最低 seg24 u2 0.526、seg23 u2 0.567；最高 seg35 u1 0.752）。14 条新干声 faster-whisper small 回读逐字命中（同音字：承玉/程昱、留言/流言、想起/响起、滴滴/低低、神腰·沈爻/沈瑶）。
- **字幕括号**：ch9 全章 86 条内心独白字幕（76 条配音 + 10 条未配音、`speaker:"字幕"` 的第一人称独白）在字幕显示层加全角括号 `（…）`；对白（林晚/顾深/沈瑶/周明/程昱/女同事/男设计师）与手机消息（`林晚（消息）` / `顾深（消息）`）不加括号；`dialogues[].text`、prompt 引号原文、TTS 干声文本仍不带括号；未给旧单补 `params.subtitleConvention`（ch9 有手机消息字幕而无 `kind:"message"`，v2 强检会误报）。
- **混音 / 成片**：底床沿用 v3 去音乐净底床 `temp/ch9-music-scan/segNN_bed_clean.wav`；TTS 逐条 −21.5 LUFS 归一；`amix normalize=0`；post 到 −17.8 LUFS；`alimiter limit=0.84:level=0`；从 `data/xl/ch9/segNN/concat.mp4` + 新 ASS 重编码（crf20/24fps/AAC 192k）。35/35 成片 15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；−17.9 ~ −17.7 LUFS，真峰值 −5.x ~ −1.8 dBTP（与 v3 同量级）。
- **校准**：`validate-workorder.mjs` + `verify-workorder.mjs` 35/35 PASS、0 警告；ASS 事件已核 86 条独白行全部带（）且无对白/消息误加；抽帧核 `（…）` 在 Microsoft YaHei 下正常渲染、不出屏（seg02 u1、seg24 u2/u3 等）。
- **留档**：每段改前（v3 独白+去音乐版）→ `data/xl/ch9/segNN/_backup_v3/`（`ch9_segNN_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 副本；重录单元的旧 TTS 干声在 `_backup_v3/voice/`）；脚本与候选池 `temp/ch9-inner-v3/`（refs_and_embed / voice_stats / campplus_eval / gen_selected / select_apply / apply_v3 / docs_v3 / post_check；候选 wav 在 `candidates/`，打分在 `candidates.json`、`selection.json`）。
- **结算**：本次 $0（本地 Qwen3-TTS + 本地 CAM++ + ffmpeg）；`costUsd` 未变（仍 $1.115），attempts 未新增；`params.audioPolicy` 仍 `subtitle-only`。
- **注**：ch8 的独白字幕括号是当天 03:02 由另一技能 `xl-subtitle-parens` 批量重烧（只换字幕、AAC 直拷）；ch9 这次同时要重录 14 条 TTS，音频必须重混，因此合并成一次 v4 返工（不重复用 `xl-subtitle-parens`）。

### 14 条重录明细（CAM++ 说话人对参考音相似度）

| 段/unit | 文本 | 旧 sim_ref | 新 sim_ref | 新 sim_v1mean | 选中/总候选（fit） | 干声时长 旧→新 (s) | 起点 旧→新 (s) |
|---|---|---|---|---|---|---|---|
| seg01 u1 | 程昱来的那天，广州难得放晴，阳光洒进我的办公区。 | 0.297 | 0.645 | 0.666 | 4 / 6（3） | 4.584→4.398 | 0.35→0.35 |
| seg07 u1 | 第二天，我在洗手间听到流言。 | 0.463 | 0.718 | 0.678 | 4 / 6（5） | 2.04→2.732 | 0.35→0.10 |
| seg09 u2 | 抄袭。这两个字，对我这个设计师来说是最致命的指控。 | 0.276 | 0.714 | 0.575 | 5 / 6（1） | 4.678→4.56 | 5.29→5.29 |
| seg12 u2 | 我站起来，手心在冒汗。 | 0.244 | 0.699 | 0.642 | 2 / 6（6） | 1.792→2.339 | 5.35→5.35 |
| seg14 u3 | 我听见会议室里响起一阵低低的议论声。 | 0.083 | 0.694 | 0.61 | 4 / 6（6） | 2.931→2.556 | 10.35→10.35 |
| seg15 u3 | 但话里的意思，我听得很明白。 | 0.466 | 0.691 | 0.645 | 4 / 6（6） | 2.351→2.147 | 10.35→10.35 |
| seg20 u2 | 会议室里一片寂静，我连呼吸都放轻了。 | 0.737 | 0.709 | 0.63 | 5 / 6（6） | 2.845→3.28 | 5.35→5.35 |
| seg21 u2 | 是那个从我入职第一天起，就没给过我好脸色的沈瑶。 | 0.211 | 0.69 | 0.62 | 1 / 6（6） | 4.558→4.218 | 5.35→5.35 |
| seg22 u1 | 没人说话，我也不敢抬头。 | 0.202 | 0.62 | 0.627 | 11 / 14（12） | 2.178→2.176 | 0.17→0.17 |
| seg23 u2 | 他没说完我懂。 | 0.321 | 0.567 | 0.484 | 3 / 14（1） | 0.935→0.938 | 9.03→9.03 |
| seg24 u2 | 沈瑶回头看我。 | 0.162 | 0.526 | 0.548 | 11 / 14（11） | 1.375→1.325 | 5.17→5.17 |
| seg24 u3 | 我认真说了三个字。 | 0.671 | 0.64 | 0.506 | 2 / 6（6） | 1.187→1.13 | 13.26→13.26 |
| seg33 u2 | 周明出去前放在我桌上，让我走时顺手带给顾总。 | 0.503 | 0.643 | 0.65 | 2 / 6（6） | 3.866→3.482 | 5.35→5.35 |
| seg35 u1 | 我看清了：讲台上站着一个女孩， | 0.469 | 0.752 | 0.61 | 5 / 6（6） | 2.35→2.611 | 0.35→0.35 |

- 说明：`fit` = 修剪后干声时长能落进该 unit 空档（ASR 词时标推的空档，见 v2）的候选数；seg23 u2（0.96 s 空档）、seg24 u2（1.51 s）窗口窄，fit 只有 1 / 11，所以 sim 上限被时长卡住；seg20 u2 / seg24 u3 原 sim 已偏高（0.737 / 0.671），重录按用户点名照做，新条 sim 略低（0.709 / 0.640）但都在正常区间（其余 62 条 0.596 平均）。
