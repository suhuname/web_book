# 2026-12-25-009：ch10_seg02《那天是个周末》——茶水间对白 + 手机滑落钩子

- 授权：用户 2026-12-25「生存第10章的第二个片段」→ 最低价档 HappyWan Lite 480P / 5s；3 units；cost **$0.0325**（首帧 4×$0.001 含 u3 首帧 v1 重做 1 次；视频 3×$0.0095；≤ hardCap $0.06，超基准预算 $0.001 是重做）。
- 故事：接 seg01，正文「那天是个周末。」→ 周末下午三点茶水间面对面吃外卖；林晚对白「方案基本定了，下周就可以出终稿。」；顾深「嗯，进度比我预期的快。」；林晚内心独白「那天是个周末。项目进入最后冲刺，我和顾深来公司加班。」与「他起身去接水时，手机从口袋里滑落，掉在我脚边。」段尾钩子=手机掉脚边（屏幕亮/照片留给 seg03）。
- 首帧返工：u3 v1 framePrompt 写「裤袋边露一角黑色手机、正从口袋滑出」→ 生成成顾深垂下的右手里握着手机（handheld），起点与「从口袋滑落」不符 → **REJECT 归因 frame**。改 framePrompt：双手空着、自然垂在身侧、没有拿手机；手机刚离开裤袋、悬在裤袋与地面之间的半空中、向下坠落；frameNegative 加「手里拿着手机、手持手机、手中握手机、手机在手里、双手拿着东西」。v2 accepted（手机悬空+她低头看）。旧图留档 `assets/keyframes/ch10/seg02/u3_f.v1.png`、`review/frame_u3_v1.jpg`；attempts att-frame-u3-1 failed / att-frame-u3-2 success。教训：写「手机滑落」的首帧要用「双手空着 + 手机离袋悬空」正面约束，并 negative 压「手持手机」。
- 口型：u1/u3 内心独白 prompt 用「画外音（林晚的内心独白，不是开口说话，她全程闭嘴）：双唇从始至终紧紧合拢，牙齿不外露，不张嘴，不做任何说话口型，嘴唇保持静止」，negative 加张嘴/对口型/露齿类；8fps 嘴部特写确认 u1 只有轻微自然唇动（边吃边看手机）、u3 闭合；u2 林晚与顾深对白时口型对上。
- 声音/字幕：u2 顾深「嗯」small 首轮漏，加 initial_prompt 复听命中 2.76–2.96s；「顾深→顾生」「终稿→中稿」为同音误识。STT small：u1 [0–3.08]+[3.50–4.86]；u2 [0–2.74] + [3.36–4.54]；u3 [0.44–4.80]。字幕按 STT + 0.02s RMS 活动段：u1 0.20–4.95 / u2 林晚 5.30–7.55、顾深 7.78–9.90 / u3 10.40–14.90；final STT 复核 u3 [10.54–14.90] 逐字命中、4 句都在。
- 声音规格：raw/成片 h264 + AAC 48k stereo；audio-qc u1 −18.7 / u2 −19.9 / u3 −19.6 / final −19.4 LUFS，真峰值 −6.6 / −7.4 / −8.2 / −6.6 dBFS；final 略低于 −18~−14 建议 → warn，未改音量/未叠乐。
- 章节画布：proj-2532c180 / canvas-1；新节点 s02-frame-u1..3（x676，y 1180/1521/1862）、s02-video-u1..3（x1292 同 y）、s02-final（x1908, y1180）；ref-lin_cf / ref-gu_office 全章共用；9 条新边（s02-* 前缀）。未新建 project，未碰 seg01 节点。
- 产物：workorder `data/workorders/ch10_seg02.json`；成片 `assets/renders/ch10/ch10_seg02_15s.mp4` + .ass + `_preview*.png`；`data/xl/ch10/seg02/{beats,prompts,gate,review,verify}.md`；review 证据 `data/xl/ch10/seg02/review/`；脚本 `temp/xl-batch/ch10-seg02-*.mjs`；STT `temp/xl-batch/run/ch10_seg02/audio/{stt,stt-final}.json`。
