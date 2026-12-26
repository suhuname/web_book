# ch13_seg04 《确实很配》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T08:36:46.539Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人/服装=新典礼定妆（lindress 深蓝礼服、gu 深灰西装/暗蓝领带；seg02 回忆为既有苏漫日常）；无文字/水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段：u1 0.00–4.70；u2 7.44–9.60；u3 10.00–11.42 / 11.64–14.88。
- 备注：**STT/RMS 发现前版 u1（缺整句内心独白）、u3（缺两条独白）无人声** → 判 reject（归因 prompt 声音缺失，旧 clip 改名 u1.v2.mp4/u3.v1.mp4 留证）→ 改写 prompt 强调「画外内心独白清晰可闻、缓慢完整」→ 同档重试成功后 STT 复听：u1 整句命中、u3 两句命中。u2 首轮即通过；u1 另有一次首轮 content_policy。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）与同目录 review-round1.md / _backup_v*；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 3）— 顾深先垂眼看向自己胸前的暗蓝色领带，再缓缓抬眼看向林晚身上的深蓝色连衣裙，目光停顿一下，回到她的脸。林晚在画面近侧屏息看着他的反应。｜台词：林晚·内心独白「顾深顺着我的目光看了看自己的领带，又看了看我的裙子。」｜成片：`assets/renders/ch13/seg04/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg04/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 顾深看着林晚，嘴角慢慢浮起一丝几乎看不见的笑意，眼神比平日柔和，随后双唇轻启，用很轻的声音说出那句话。｜台词：顾深「嗯，确实很配。」｜成片：`assets/renders/ch13/seg04/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg04/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 2）— 林晚听见那两个字，眼睫轻轻一颤，白皙的耳尖浮起薄红，目光躲开，右手不自觉地在身侧攥紧深蓝色缎面裙摆。｜台词：林晚·内心独白「我听见他说得很轻。」 / 林晚·内心独白「可这两个字在我耳朵里，被放大了无数倍。」｜成片：`assets/renders/ch13/seg04/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg04/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v2 内心独白字幕全角括号，对白/手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail（如「肩头→尖头」「苏漫→苏曼」「座无虚席→坐无虚席」「话到→画到」）；听感上回音/混响强弱未自动量化，依 STT 可辨识 + 人声存在判定。
