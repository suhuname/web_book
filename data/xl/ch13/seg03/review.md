# ch13_seg03 《别紧张》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T08:36:46.470Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人/服装=新典礼定妆（lindress 深蓝礼服、gu 深灰西装/暗蓝领带；seg02 回忆为既有苏漫日常）；无文字/水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段：u1 0.90–3.58 / 3.60–4.68；u2 7.32–8.32；u3 10.00–10.86 / 11.50–12.42 / 12.44–14.94。
- 备注：STT 对应人声齐全；u1/u3 首轮 content_policy → 简化中性版 prompt 重试成功；**u2 两次 content_policy 后第 3 次尝试前减负：删去 1 条内心独白「我看到他今天穿了深灰色的西装，系着一条暗蓝色领带。」只保留现场对白「你发现了吗？」**（最终该 unit 少 1 条字幕；偏差留档）。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）与同目录 review-round1.md / _backup_v*；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 2）— 林晚低头站在窗边；顾深不知何时走到她身旁停住，侧头看她，低声安慰；林晚闻声微微转头，抬眼看向他，睫毛轻颤。｜台词：林晚·内心独白「顾深不知道什么时候走到了我身边。」 / 顾深「别紧张。」｜成片：`assets/renders/ch13/seg03/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg03/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 3）— 林晚的目光从顾深的脸滑到深灰西装和暗蓝色领带，又垂眼看了看自己的深蓝裙，抬眼看向他，轻声发问；顾深安静地听着。｜台词：林晚「你发现了吗？」｜成片：`assets/renders/ch13/seg03/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg03/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 2）— 顾深低头问她，林晚的指尖还停在他领带的方向，刚说出半句，忽然意识到比喻有多暧昧，声音卡住，脸颊泛红，目光闪躲。｜台词：顾深「发现什么？」 / 林晚「我们的颜色——」 / 林晚·内心独白「话到一半，我声音卡住了。」｜成片：`assets/renders/ch13/seg03/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg03/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v2 内心独白字幕全角括号，对白/手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail（如「肩头→尖头」「苏漫→苏曼」「座无虚席→坐无虚席」「话到→画到」）；听感上回音/混响强弱未自动量化，依 STT 可辨识 + 人声存在判定。
