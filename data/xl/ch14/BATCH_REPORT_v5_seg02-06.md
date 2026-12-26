# 第十四章 ch14_seg02–06 · v5 新规首批 5 段出片报告（2026-12-26）

## 用户指令 / 范围

- 用户：「我当前改了规则，你按新规则继续生成十四章后面的五个片段，我看看效果」
- 取 `ch14_seg02–06`（seg01 由另一路按新规单独返工，本批不碰）。
- v5 新规：旁白 `kind:"narration"` 只上字幕【…】、不念；不写进 15 秒 / 5 秒 prompt、不进 voiceCast / delivery、不验旁白声。现场对白逐字 + 音效；无背景音乐；成片保留原带 AAC、不静音。

## 交付

| 工作单 | 段落 | 成本 | 尝试 | 字幕 / 声音 | 成片 |
|---|---|---|---|---|---|
| ch14_seg02 | 《你的拿铁》 | $0.0410（frame $0.0030 + video $0.0380） | 3 frame attempts / 4 clip success / 0 fail | 3 条旁白只字幕；1 条现场对白 | [assets/renders/ch14/ch14_seg02_15s.mp4](assets/renders/ch14/ch14_seg02_15s.mp4) |
| ch14_seg03 | 《猜的》 | $0.0315（frame $0.0030 + video $0.0285） | 3 frame attempts / 3 clip success / 1 fail | 2 条旁白只字幕；3 条现场对白 | [assets/renders/ch14/ch14_seg03_15s.mp4](assets/renders/ch14/ch14_seg03_15s.mp4) |
| ch14_seg04 | 《先敲门》 | $0.0315（frame $0.0030 + video $0.0285） | 3 frame attempts / 3 clip success / 0 fail | 3 条旁白只字幕；1 条现场对白 | [assets/renders/ch14/ch14_seg04_15s.mp4](assets/renders/ch14/ch14_seg04_15s.mp4) |
| ch14_seg05 | 《深哥的办公室》 | $0.0315（frame $0.0030 + video $0.0285） | 3 frame attempts / 3 clip success / 0 fail | 1 条旁白只字幕；2 条现场对白 | [assets/renders/ch14/ch14_seg05_15s.mp4](assets/renders/ch14/ch14_seg05_15s.mp4) |
| ch14_seg06 | 《气色不错》 | $0.0315（frame $0.0030 + video $0.0285） | 3 frame attempts / 3 clip success / 0 fail | 1 条旁白只字幕；5 条现场对白 | [assets/renders/ch14/ch14_seg06_15s.mp4](assets/renders/ch14/ch14_seg06_15s.mp4) |

- 成片：`assets/renders/ch14/ch14_seg02_15s.mp4` … `ch14_seg06_15s.mp4`（各带 .ass、_preview.png、_preview_u*.png）。
- 章节画布：`proj-3fb6ed29 / canvas-1`（第十四章 · 全章）已挂 `s02-final`…`s06-final`；video 节点 prompt 已同步为 v5。
- 工作单：`data/workorders/ch14_seg02.json` … `ch14_seg06.json`，5/5 stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 5/5 通过。

## v5 转换（从 21:12Z 的 v3 计划）

- `params.subtitleConvention` v3→v5（3 个 unit 全覆盖）。
- 10 个含旁白的 unit：prompt 删掉「旁白，沉稳清晰的叙述声…：“原文”」声线句 / 原文；只有旁白的 unit 改写「全程无人物说话声，无人声」+ 音效；有现场对白的 unit 保留现场台词 + 音效。5 个只有现场对白的 unit prompt 无需改。
- subtitle / subtitleTimings 文本与时间码保留（STT 校时只调 spoken）；台词表「呈现」改「后期字幕（只上字幕，不念）」；beats.md / prompts.md / compose.md / gate.md 同步。
- 首帧沿用既有 accepted（$0.003/段，不重做；未动 frame 节点）；video 节点 prompt / negativePrompt 同步后重过 xl-video-gate。
- seg02 u2：上一批暂停前已生成 1 条 v3 clip（旁白画外念出，$0.0095 已扣未入账）→ 作废留档 `assets/renders/ch14/seg02/raw/u2.v1.mp4`、clip status=superseded、attempt 记 success 并成本入账；v5 重新生成 u2 为 attempt 2。故 seg02 成本 $0.041 > 其他段 $0.0315（仍 ≤ hardCap $0.06）。

## 验收 / 证据

- 5/5 validate + verify PASS（v13 verify-workorder 支持 unit 级 override，本批 params=v5 全继承）。
- 逐段 review.md / verify.md 在 `data/xl/ch14/segNN/`；每 unit 2fps 10 格接触表 review/uK_sheet10.jpg。
- STT：faster-whisper small 抽听 15 条 clip；逐段 stt-summary.txt（旁白-only unit 应无人声；混合 unit 只命中现场对白）。结果见稿。
- 字幕显示层：3 条超 760px 的旁白长句只在 ASS 层按标点换行（seg03 u1 / seg04 u2 / seg05 u3），不改 subtitleTimings.text / dialogues.text；wrap-plan.json。
- 余额：before $21.8145 → after $21.664（差 $0.1505）；本批 attempts 合计 $0.167。并发 seg01 返工 / 衣橱候选会占余额差，matched=false 已原样记录，不伪造对账。

## 过程脚本

`temp/xl-ch14-v5/`：convert-v5.mjs / sync-canvas-v5.mjs / gate-v5.mjs / run-videos.log / review-v5.mjs / stt-v5.py / wrap-plan.py / stitch-v5.mjs / log-v5.mjs / finalize-v5.mjs；备份 before/。

## STT 抽听结论（v5 实测）

- 12 条现场对白（9 个有 spoken 的 unit）逐条命中；只有 2 处同音/短音：seg05 u1「深哥」→「申哥」同音；seg06 u2「容光焕发」→「荣光幻发」同音、「啊」漏识（首句 timing 取 5.00–5.88，下一句起点 5.96 来自 STT）。正文不改。
- 6 个纯旁白 unit（seg02 u1 / seg03 u1 / seg04 u2 / seg05 u3 等）无 prompt 时 0 segments；seg02 u2 与 seg04 u1 的高 nsp 文字（「謝謝」/「我這陣子…字幕by索兰娅」）在 `vad_filter=True` 后 0 segments，判为 Whisper 静音幻听，不是人声。**旁白 0 条被念出。**
- 校时：spoken 的 subtitleTimings 已按 STT 词级时间戳（全局 = clip 内 + unit.startSec）校正。4 个 spoken+旁白混合 unit（seg02 u3 / seg03 u3 / seg04 u3 / seg06 u3）因 spoken 实测提前、与旁白字幕时段重叠 → spoken 用 `placement:"raised"` + `style:"Elevated"`（MarginV 92，沿用 ch11 seg22 先例），旁白仍在底部；已抽重叠帧确认「你的。/猜对了就赚到了。/我进来了啊。/你们俩能不能收敛一点？」在上、旁白在下，不叠字。逐段 `stt-summary.txt`。

## 返工 / 修正记录（$0）

- seg03 u3 第 1 次视频尝试：job `2ce65b47-9863-4073-8815-775a951720c8` 约 198s 后 `error / fetch failed`，平台 totalCostUsd 缺省 0 → attempts 记 failed($0)、attemptCount=1、回 frame_ready → v5 复闸 → 第 2 次成功 254s，$0.0095。seg03 共 7 条 attempts。
- 长字幕显示层：首轮 ASS 用 `esc()` 把 `\N` 误转成字面 `\\N`，预览可见行尾反斜杠；已改回单 `\N` 硬换行，从既有 concat.mp4 重烧（未重新生成）、重出预览、重新上传并替换画布 `s02–s06-final` 的 outputAsset（asset-14cea91d / 5a8d7892 / 6614f9fe / aa095c80 / a88cd852）。旧错版 ASS 留 `temp/xl-ch14-v5/bad-ass-backup/`。修后 seg03 u1 / seg04 u2 / seg05 u3 预览已确认无字面反斜杠、两行均 ≤760px。
- 字幕时间与抬升为像素/抽听证据：overlap-seg02-11.08.png、overlap-seg03-11.80.png、preview-contact.jpg（temp/xl-ch14-v5/）。
