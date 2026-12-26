# ch13_seg01 《入秋第一个大晴天》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T08:36:46.301Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人/服装=新典礼定妆（lindress 深蓝礼服、gu 深灰西装/暗蓝领带；seg02 回忆为既有苏漫日常）；无文字/水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段：u1 0.76–4.82；u2 5.00–8.16 / 8.58–9.92；u3 10.48–14.60。
- 备注：STT 对应人声齐全（肩头→尖头 为同音误识）；u3 首轮 content_policy → 简化中性版 prompt 同档重试成功。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）与同目录 review-round1.md / _backup_v*；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 秋日湛蓝天空下，阳光照亮珠江新城高楼；镜头缓缓下降，穿过落地窗落到走廊里的林晚。她穿深蓝色连衣裙背对镜头站在窗前，中长黑发低马尾，肩膀绷紧，慢慢侧过头看向窗外。｜台词：林晚·内心独白「颁奖典礼那天，我迎来了广州入秋后第一个大晴天。」｜成片：`assets/renders/ch13/seg01/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg01/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 落地窗外晴空无云，阳光落在珠江新城的高楼上闪光；林晚抬头望向窗外，睫毛轻颤，双手仍交握在身前。｜台词：林晚·内心独白「天空蓝得像被水洗过一样，我看不到一丝云。」 / 林晚·内心独白「阳光落在我的肩头。」｜成片：`assets/renders/ch13/seg01/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg01/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 2）— 林晚站在双开大门外的走廊上，双手交握，手心全是汗，指尖不安地摩挲；胸口起伏，她抿紧唇抬眼看门。｜台词：林晚·内心独白「我站在酒店宴会厅外的走廊上，手心全是汗。」｜成片：`assets/renders/ch13/seg01/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg01/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v2 内心独白字幕全角括号，对白/手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail（如「肩头→尖头」「苏漫→苏曼」「座无虚席→坐无虚席」「话到→画到」）；听感上回音/混响强弱未自动量化，依 STT 可辨识 + 人声存在判定。
