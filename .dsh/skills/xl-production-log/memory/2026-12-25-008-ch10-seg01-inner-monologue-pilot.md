# 2026-12-25-008：ch10_seg01《有什么不一样了》——新规首段（内心独白 + 音效）

- 授权：用户 2026-12-25「试下生成第十章的第一个片段」→ 最低价档 HappyWan Lite 480P / 5s；3 units；cost **$0.041**（首帧 3×$0.001 + 视频 3×$0.0095 + u1 重试 1×$0.0095 = $0.041；≤ hardCap $0.06）。
- 新规首段：非对白改林晚第一人称内心独白（kind=inner，逐字进 prompt 引号，固定声线短语；画外音、嘴唇闭合不对口型）；prompt 只写人物说话声 + 音效，不写/negative 压背景音乐；audioPolicy 仍 subtitle-only，不设 generateAudio；原带 AAC 保留。字幕 3 条：0.60–4.66 / 6.02–9.90 / 10.58–14.78。
- 关键返工：v1 u1 有独白声音、STT 逐字命中，但 8fps 嘴部接触表显示约 3.5–4.4s 嘴唇随独白张合 → **REJECT 归因 prompt**。回 xl-unit-plan 重写 u1 prompt（正面写死「双唇从始至终紧合、牙齿不外露、不张嘴、不做任何说话口型、嘴唇保持静止」，删「呼气」，声音改标「画外音，不是开口说话」，negative 加张嘴/口型类），首帧复用（起点闭唇，未新增 $0.001），复闸后第 2 次 $0.0095；v2 8fps 全程闭唇 → PASS（warn：目光落杯略弱）。
- STT 证据：本地 faster-whisper small：u1 [0.60–4.56]「风波平息后的日子，我的一切似乎恢复了正常。」/ u2 [1.02–4.66]「但我心里清楚，有什么东西不一样了。」/ u3 [0.58–4.70]「可那时的我还不知道，真相远比我想象的更复杂。」；成片抽听 [0.62–4.66]/[6.06–9.90]/[10.66–14.78] 逐字命中。RMS：说话段 −15~−25 dBFS，句首/尾底噪 −37~−40 dBFS，未见持续 BGM 层。u2/u3 嘴唇未见对口型；u3 顾深未开口。
- 声音规格：raw/成片均 h264 + AAC 48k 立体声；audio-qc：u1 −18.6 / u2 −18.2 / u3 −18.9 / final −18.8 LUFS，真峰值 −7.3/−7.1/−8.7/−7.2 dBFS；final 低于建议 −18~−14 的边界（warn）。
- 章节画布：`data/xl/ch10/canvas.json` → proj-2532c180 / canvas-1（原 ch10_seg01 分段项目改作章节画布，节点 id 保留 frame-u*/video-u*）；新增 `s01-final`（多次重烧后用新 asset）。v9 规则：成片挂回同章画布。
- 产物：workorder `data/workorders/ch10_seg01.json`；成片 `assets/renders/ch10/ch10_seg01_15s.mp4` + .ass + _preview*.png；审核证据 `data/xl/ch10/seg01/review/`；脚本 `temp/xl-batch/ch10-*.mjs`；STT `temp/xl-batch/run/ch10_seg01/audio/stt.json`、`stt-final.json`。
- 教训：HappyWan 会把内心独白顺手做成对口型；只写「嘴唇闭合、不对口型」不够，需正面写死「从始至终紧合/不张嘴/不露齿/不动嘴唇」并 negative 加口型词，抽 8fps 嘴部特写验收。音色只做了女声/文案验证，未与参考声纹做相似度比对。
