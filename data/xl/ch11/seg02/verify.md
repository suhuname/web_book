# ch11_seg02 《早啊，林晚》验证报告（xl-verify-evolve）

- 时间：2026-12-25T14:56:31.636Z
- 结论：**PASS**（3/3 units；3 条视频 pass；3 张首帧 accepted）；validate-workorder + verify-workorder 通过（0 警告）
- 授权：用户 2026-12-25「用改的试着生成第十一章的第二个片段」；只走最低价 HappyWan Lite 480P 5s，未升档。
- 成本：**$0.0305** = 首帧实际 $0.002（u1 $0.001 + u2 $0.001 + u3 take costUsd $0）+ 视频 3×$0.0095=$0.0285；预算 $0.0315，hardCap $0.06 未触顶。
- 成本对账：attempts 9 条合计 = $0.0305 = costUsd（9 条 = 帧成功 3 + 帧失败 1 + clip 成功 3 + clip 失败 2；失败尝试均 $0）。
- 余额差：$25.6059 → $25.5629，delta $0.043 ≠ attemptsSum $0.0305（matched=false）；同时段另一 session 还在同账号做 ch11_seg01 v2，余额差不只本单，不伪造归因（见 costAudit.note）。

## 契约核对

- 3 units：u1 [0,5]、u2 [5,10]、u3 [10,15]，每 unit 5s；相邻连续。
- 首帧：3 张 accepted 1344×756 16:9（assets/keyframes/ch11/seg02/u{1,2,3}_f.png）；参考 lin_cf + zhouming。
- clips：3 条 raw 854×480 24fps 5.041667s h264 + AAC 48k stereo；成片 15.000s 854×480 24fps h264 + AAC 48k stereo；原带音轨保留，无背景音乐。
- 字幕：`assets/renders/ch11/ch11_seg02_15s.ass` 6 条（两位厘秒；按全局秒）：0.44–1.46 / 1.96–2.44 / 3.02–4.80 / 5.56–9.90 / 10.00–13.06 / 13.46–14.86；preview 已抽 6 条字幕中点。
- 台词：7 行（6 句现场对白逐字正文 + 1 条林晚第一人称内心独白），67 字 ≤70（check-prompts 计数）；u3 字幕「对了，」+「顾总…」合并成一条，原文/台词仍分条保留。
- 画布：proj-e2eaf005 / canvas-1 第十一章章节画布：新增 ref-zhouming、s02-frame-u1..3、s02-video-u1..3、s02-final（16 nodes）；未动 s01 节点。

## 新规（2026-12-25 晚 内心独白声线）验证

- u2 prompt：固定声线短语 +「内心独白声线」（更轻、更内收，气息更柔，语速更慢，音量更小；回音明显更重、带空灵的空间混响、尾音有清楚的余响）+ 画外内心独白、嘴唇闭合、不对口型、全程不张嘴 + 独白原文「我暗暗松了口气——至少不用独自面对那扇门后面的一切。」；negative 压配乐/闭嘴口型且不压回音/混响/回声/旁白。
- u1/u3 周明现场对白写「日常原声、干声、无回音」；u1 林晚「……早。」同样干声无回音；形成「对白干声 vs 内心独白更重回音」的对照。
- 生成：u2 第 1 版按 voice-cast 原句提交两次 content_policy_violation（$0，第二次平台自动同 prompt 重试）→ 回 xl-unit-plan 改更温和简洁的同义措辞（去「气声更多」「牙齿不外露」等重复口型细节，改「更轻、更内收，气息更柔」「安静放松」；保留更重回音/混响、嘴唇闭合、原文），同步 canvas node s02-video-u2.prompt → 复闸（attempt 3/3）→ 成功。旧 prompt 存 `_backup_v1/u2-prompt-v1.txt`；prompts.md 有 `u2 回炉改词注记（v2）`。
- 验收：u2 音频 STT 逐字命中；5fps 25 格面部放大复核：双唇闭合、无说话口型；偏轻偏慢女声；u1 两人现场对白开口/口型，u3 周明说、林晚闭嘴听。
- **warn 1（不单独 fail）**：回音/混响「比现场对白更重」是主观听感，自动 STT/波形无法量化；u2 尾音短、无明显离散回声重复，已按新规记 clip-review warn，需人耳复听 `assets/renders/ch11/seg02/raw/u2.mp4`。
- **warn 2**：audio-qc（保留原带 AAC，不归一化）u1 −18.5 / u2 −18.7 / u3 −18.6 / final −18.7 LUFS；真峰值 −6.1/−6.2/−6.0/−6.1 dBFS → 仅 final integrated 低于建议 −18~−14 记 warn，无 fail；相邻差 ≤0.2 LU。

## 失败 / 重试 / 偏差

- 首帧 u2：第 1 次 OpenDesign media generation timed out（220s，无输出无扣费，attempts $0）→ 第 2 次同档成功（118s，$0.001）。u1 v1 94s、u3 v1 162s（take costUsd 0）。
- 视频 u2：第 1、2 次 content_policy_violation（各 ~30s，无产出 $0；第 2 次为平台自动同 prompt 重试）→ 回 xl-unit-plan 改温和措辞 + 同步 canvas + notes.rework → 复闸 → attempt 3 成功（226s，$0.0095）。u1 238s、u3 174s 各首次成功。
- 首次 stitch 发现：review 误把 u2 subtitleTimings 写成 unit 内相对秒 0.56–4.90，导致 ASS 与 u1 重叠 → 改全局 5.56–9.90 并重 stitch；初版 ASS/成片/preview 留档 `data/xl/ch11/seg02/_backup_wrong_subtitle_offset/`，review.md 已加修正注记；未交付错误版本。
- 校验：validate-workorder 通过；verify-workorder 通过 0 警告。

## 证据文件

- workorder：`data/workorders/ch11_seg02.json`
- `data/xl/ch11/seg02/{compose,beats,prompts,gate,review,verify}.md`；`temp/xl-batch/run/ch11_seg02/audio/stt.json`
- 首帧：`assets/keyframes/ch11/seg02/u{1,2,3}_f.png`；raw：`assets/renders/ch11/seg02/raw/u{1,2,3}.mp4`
- 成片：`assets/renders/ch11/ch11_seg02_15s.mp4` / `.ass` / `_preview*.png`
