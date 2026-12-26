# ch13_seg02 《绝对是最亮眼的》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T08:36:46.388Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人/服装=新典礼定妆（lindress 深蓝礼服、gu 深灰西装/暗蓝领带；seg02 回忆为既有苏漫日常）；无文字/水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段：u1 0.38–4.74；u2 5.00–7.90 / 8.04–9.98；u3 10.94–14.44。
- 备注：STT 对应人声齐全（衬得→趁着、苏漫→苏曼 为同音误识）；u2 首轮 content_policy → 简化中性版 prompt 同档重试成功；u2 为更衣室回忆（含苏漫现场对白）。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）与同目录 review-round1.md / _backup_v*；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚站在走廊窗边，低头打量身上的深蓝色连衣裙，指尖轻轻抚过裙面的缎光，眼神里有一点被好朋友照顾的柔软。｜台词：林晚·内心独白「我今天穿了一条深蓝色的连衣裙，是苏漫陪我挑的。」｜成片：`assets/renders/ch13/seg02/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg02/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 2）— 暖色回忆画面里，苏漫站在林晚身后，双手把深蓝色连衣裙背后的拉链轻轻拉上，随后抬眼看她，明亮一笑，自信地开口。｜台词：林晚·内心独白「简洁利落的剪裁，衬得我肤色白皙。」 / 苏漫「相信我，你今天绝对是最亮眼的。」｜成片：`assets/renders/ch13/seg02/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg02/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 回到现实，林晚站在走廊窗边，脸上的柔软笑意慢慢退去，右手轻轻按住胃部，眉头微蹙，呼吸急促，肩头绷紧。｜台词：林晚·内心独白「可我现在只觉得，紧张得胃都在痉挛。」｜成片：`assets/renders/ch13/seg02/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg02/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v2 内心独白字幕全角括号，对白/手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail（如「肩头→尖头」「苏漫→苏曼」「座无虚席→坐无虚席」「话到→画到」）；听感上回音/混响强弱未自动量化，依 STT 可辨识 + 人声存在判定。
