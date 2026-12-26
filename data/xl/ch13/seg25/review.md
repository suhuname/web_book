# ch13_seg25 《咖啡厅那天》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:10.931Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0–4.96；u2 5.84–9.66；u3 10–11.74 / 12.18–14.88。
- 备注：v3 归属：u1：现场对白（顾深）；u2：现场对白（顾深）；u3：旁白+现场对白（顾深）。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 顾深看着林晚，眼里浮起笑意，说起那天在咖啡厅，他看见她抱着一只纸箱走进来，被雨淋得湿漉漉的。｜台词：顾深「可是那天在咖啡厅，你抱着一只纸箱走进来，被雨淋得湿漉漉的，狼狈得不得了。」｜成片：`assets/renders/ch13/seg25/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg25/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 顾深的目光温柔下来，说她看那张线稿的眼神，和三年前一模一样。｜台词：顾深「但你看那张线稿的眼神——和三年前一模一样。」｜成片：`assets/renders/ch13/seg25/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg25/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 顾深笑了，目光深深看着林晚；随后认真而坚定地说：「那一刻我就知道，我不能再等了。」｜台词：旁白「他笑了，看着林晚。」 / 顾深「那一刻我就知道，我不能再等了。」｜成片：`assets/renders/ch13/seg25/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg25/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
