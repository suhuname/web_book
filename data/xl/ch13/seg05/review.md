# ch13_seg05 《该进去了》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T08:36:46.602Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人/服装=新典礼定妆（lindress 深蓝礼服、gu 深灰西装/暗蓝领带；seg02 回忆为既有苏漫日常）；无文字/水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段：u1 0.92–1.32 / 3.12–4.46；u2 5.00–5.80 / 6.40–9.92；u3 10.00–12.88 / 13.12–14.92。
- 备注：**STT/RMS 发现前版 u1 只说了「走吧。」、无林晚内心独白** → reject → 改写 prompt 强调清晰可闻，同档第 3 次尝试成功并 STT 复听两句齐全。**u2 实际出声顺序为顾深「该进去了。」先→林晚内心独白后**，已同步 dialogues/subtitle/timings。u1 另有一次首轮 content_policy。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）与同目录 review-round1.md / _backup_v*；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 3）— 顾深看着林晚，嘴角带着浅浅的温和，开口说“走吧”，右手缓缓朝她伸出来；林晚怔了一下，低头看向那只伸到面前的手。｜台词：顾深「走吧。」 / 林晚·内心独白「他朝我伸出手。」｜成片：`assets/renders/ch13/seg05/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg05/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 顾深伸出的右手在半空停了一瞬，又缓缓收回来，手腕一转，掌心向上朝身后的宴会厅大门做出自然克制的“请”手势，侧头看着林晚说话；林晚目光追着他的手势望向大门。｜台词：顾深「该进去了。」 / 林晚·内心独白「我看着他收回手，改成朝门口做了一个请的手势。」｜成片：`assets/renders/ch13/seg05/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg05/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 林晚深吸一口气，双手按上两扇深木色大门用力推开；暖金色灯光从门内涌出来，镜头越过她肩头推进，宽阔的宴会厅里圆桌满堂、座无虚席。｜台词：林晚·内心独白「我深吸一口气，推开了宴会厅的大门。」 / 林晚·内心独白「我看见宴会厅里座无虚席。」｜成片：`assets/renders/ch13/seg05/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg05/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v2 内心独白字幕全角括号，对白/手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail（如「肩头→尖头」「苏漫→苏曼」「座无虚席→坐无虚席」「话到→画到」）；听感上回音/混响强弱未自动量化，依 STT 可辨识 + 人声存在判定。
