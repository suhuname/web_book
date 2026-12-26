# ch11_seg03 · 最终验证（xl-verify-evolve）

- 时间：2026-12-25T15:26:05.778Z
- 工作单：`data/workorders/ch11_seg03.json`
- 结论：**PASS（verified）**；validate-workorder PASS；verify-workorder PASS（warn 见下）
- 成片：`assets/renders/ch11/ch11_seg03_15s.mp4`（15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；1,753,211 B）；字幕 `assets/renders/ch11/ch11_seg03_15s.ass`；预览 `assets/renders/ch11/ch11_seg03_15s_preview.png`
- 章节画布：`proj-e2eaf005 / canvas-1`；段块 y0=2280：`ref-gu_lightgray`、`s03-frame-u1..3`、`s03-video-u1..3`、`s03-final`（assets/videos/ch11_seg03_15s-79a02b.mp4）

## 结构与全链

| 项 | 结果 | 证据 |
|---|---|---|
| 结构 / route | PASS | validate-workorder PASS；stage=verified；route=[]、next=[] |
| 全链验证 | PASS | verify-workorder PASS；3×5s→15.000s / 854×480 / 24fps / h264 + AAC 48k stereo / 原带音轨保留 / 5 条 ASS |
| 首帧 | PASS | 3 张 `assets/keyframes/ch11/seg03/u{1,2,3}_f.png`（1344×756 真 PNG 16:9，nano-banana-3-lite 1K） |
| 5 秒 clip | PASS | 3 条 raw 854×480 / 24fps / 5.041667s / h264 + AAC 2ch 48k；review 3/3 PASS |
| 字幕 | PASS | 5 条 ASS（0.36–4.86 / 6.08–6.70 / 7.86–8.50 / 10.80–12.50 / 13.36–14.66）；5 张 midpoint preview 看过，不压脸 |
| 音频 | WARN | final −18.7 LUFS 偏轻（建议 −18~−14）；u1→u2 响度差 3.6 LU、u2→u3 3.7 LU；真峰值 −3.6 dBFS 安全；原带 AAC 保留、无 BGM |
| 成本 | PASS（余额未匹配） | workorder.costUsd **$0.0315** = attempts 10 条合计（帧成功 3×$0.001 + 视频成功 3×$0.0095；失败 4 条 $0）；hardCap $0.06 未触；新定妆 $0.001 另记 |

## 内容验收

- **u1 PASS**：林晚端杯走进茶水间，顾深在饮水机旁接热水（浅灰衬衫、袖口挽到小臂），听脚步抬头；四目相对，她脚步一顿、硬着头皮向前。林晚画外内心独白「上午十点，我端着杯子走进茶水间，他已经在里面了。」STT 逐字命中（他→它同音误识）；5fps 25 格嘴部放大闭合、无对口型；无文字水印。
- **u2 PASS**：台面前近景双人，顾深先开口「早。」，林晚回应「……早。」；STT 两句命中，1.16s 顾深张口、2.96s 林晚张口（unit 内相对秒）；口型对上、现场声干声无回音；无文字水印。
- **u3 PASS（回音听感 warn）**：咖啡机前近景，林晚低头、食指停在按钮上方；顾深端杯在右后方目光不移；林晚画外内心独白「他的目光还落在我脸上，像在等我再说点什么。」逐字命中（2 段），5fps 25 格嘴部放大闭合、无对口型；无文字水印。

## 偏差 / 重试留痕

1. **新服装 → xl-role-lock**：正文「顾深穿了一件浅灰色的衬衫，袖子挽到小臂」，旧 lock 都是深蓝衬衫 → 补 `assets/role/顾深_全身_浅灰衬衫.png`（$0.001，proj-5e383166 / lock-gu-lightgray / job 3f2a4a80…）；check-role PASS；manifest 登记变体「浅灰衬衫」。首次上传后参考节点 outputAssets 为空导致 `image_i2i_missing_source`（$0）→取 result.asset 回填后成功。
2. **首帧失败重试**：u1/u2 fetch failed、u3 timeout（3 条 $0）；u2/u3 attempt 2 同档成功（$0.001 each），u1 最终由同档 `opendesign:nano-banana-3-lite / image-to-image / 1K` job ebbb381b 成功（$0.001）。首帧阶段还出现非本流程额外重试（u1 曾被改成未授权的 nano-banana-2 text-to-image 1K/2K，已取消/还原）；未给本单计入主动 attempts 或成本，见 checks[firstframe-anomaly-ch11_seg03]。
3. **u1 视频 content_policy**：attempt 1 报 content_policy_violation（$0，task vwt_def1dbed…）→ 回 xl-unit-plan 只改 u1 prompt 为温和同义措辞（去「气声更多/牙齿不外露/双唇从始至终紧合、嘴唇静止」，改「气息更柔」「嘴唇闭合、不对口型、全程不张嘴」，保留更轻更内收 + 更重回音/空间混响 + 独白原文 + 固定声线）→ 备份 v1、同步 canvas s03-video-u1.prompt、复闸 → attempt 2 成功（$0.0095，job 48456190…，184s）。u2/u3 已生成不动。
4. **字幕可读**：u2 单字「早。」/「……早。」按发声起点 6.08 / 7.86 起字幕，尾延至 约 0.6s 可读（6.08–6.70 / 7.86–8.50）；u3 按自然停顿拆 2 条，原文不变；全局秒，未再犯相对秒。

## 警告（不阻断）

- **回音/混响听感**：u1/u3 prompt 按 voice-cast「内心独白声线」写（u1 v2 温和同义，保留更重/空灵混响原句）；自动 STT/波形只能确认有人声与句界，0.02s RMS 尾音无明显长混响 tail（u1 约 4.86s、u3 约 4.44s 后回底噪）→ clip-review 记 warn，建议人耳复听 raw/u1.mp4、u3.mp4。
- **audio-qc**：final −18.7 LUFS 偏轻（warn）；u1→u2 3.6 LU、u2→u3 3.7 LU（warn）；未归一化、未改原带音轨。
- 首帧阶段非本流程额外重试与未授权模型改动（已取消/还原，无输出，无成本入账）。

## 成本对账

- 本单 attempts 合计 **$0.0315** = costUsd（帧成功 3×$0.001；视频成功 3×$0.0095；失败 4 次 $0）。`budgetUsd $0.0315 / hardCapUsd $0.06` 未超。
- 余额：开工前 **25.5639** → 完工 **25.4020**，delta **$0.1619**（同时段并行 ch11_seg04 与 ch8/ch9 回改等花费），attemptsSum $0.0315 → **matched=false**，不伪造；本任务另可归因新定妆 $0.001（xl-role-lock 独立项目），合计 $0.0325。
- 证据：`temp/xl-ch11s03/verify-run.log`、`data/xl/ch11/seg03/review.md`、`data/xl/ch11/seg03/stitch-probe.json`、`data/xl/ch11/seg03/stitch-audio-qc.txt`、`data/xl/ch11/seg03/gate.md`、`data/xl/ch11/seg03/review/`、`data/xl/roles/顾深_浅灰衬衫.md`。

## 演化

- 无技能文件修改（不静默改模型/价格/硬规则）；本次偏差与经验记入 `cases/CASE-20261225-ch11-seg03-lightgray-pantry.md` 与 memory `2026-12-25-013-ch11-seg03-pantry-lightgray.md`。
