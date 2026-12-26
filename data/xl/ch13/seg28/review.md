# ch13_seg28 《我也选择降落》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:11.157Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0–0.96 / 1.12–4.96；u2 5–9.9；u3 11.46–14.66。
- 备注：v3 归属：u1：现场对白（林晚）+现场对白（林晚）；u2：旁白；u3：现场对白（林晚）。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚看着顾深，声音带着哽咽却很清晰：「我也谢谢你。」「谢谢你找了我三年。谢谢你那天在咖啡厅没有错过我。」｜台词：林晚「我也谢谢你。」 / 林晚「谢谢你找了我三年。谢谢你那天在咖啡厅没有错过我。」｜成片：`assets/renders/ch13/seg28/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg28/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 林晚抬起头看着顾深，眼泪模糊了视线，但笑容却是从未有过的明亮。｜台词：旁白「林晚抬起头，看着他，眼泪模糊了视线，但笑容却是从未有过的明亮。」｜成片：`assets/renders/ch13/seg28/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg28/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 林晚泪中带笑，看着顾深，一字一句清晰地开口：「顾深——我也选择降落。」｜台词：林晚「顾深——我也选择降落。」｜成片：`assets/renders/ch13/seg28/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg28/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
