# ch13_seg32 《每一颗星星都有它降落的地方》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:11.387Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0.86–4.66；u2 6.54–9.64；u3 10.82–11.96 / 12.66–14.76。
- 备注：v3 归属：u1：旁白；u2：现场对白（顾深）；u3：现场对白（林晚）+现场对白（林晚）。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 夜风拂过，吹动林晚的发丝与裙摆；她闻到初秋微凉的气息。｜台词：旁白「夜风轻轻拂过，带来初秋微凉的气息。」｜成片：`assets/renders/ch13/seg32/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg32/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 3）— 顾深望着远处的灯火，轻声说：「每一颗星星都有它降落的地方。」｜台词：顾深「每一颗星星都有它降落的地方。」｜成片：`assets/renders/ch13/seg32/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg32/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 林晚转过头看着顾深，问「那你呢？」「你的星星落在了哪里？」顾深转过头来与她对视。｜台词：林晚「那你呢？」 / 林晚「你的星星落在了哪里？」｜成片：`assets/renders/ch13/seg32/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg32/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
