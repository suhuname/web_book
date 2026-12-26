# ch13_seg21 《三年前》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:10.618Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0–5；u2 5.8–9.78；u3 10–11.66 / 12–14.82。
- 备注：v3 归属：u1：现场对白（顾深）；u2：现场对白（顾深）；u3：旁白+林晚内心独白。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 2）— 顾深看着林晚，声音微微发颤，讲起三年前那个分享会上的她。｜台词：顾深「三年前我在那个分享会上看到你，你站在舞台上，讲'城市记忆的视觉化表达'。」｜成片：`assets/renders/ch13/seg21/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg21/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 顾深看着林晚，声音很轻地说：「全场那么多人，但我只看到了你一个人。」｜台词：顾深「全场那么多人，但我只看到了你一个人。」｜成片：`assets/renders/ch13/seg21/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg21/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 林晚听着，眼睫轻颤，呼吸停了一瞬，握在身侧的手悄悄收紧。｜台词：旁白「林晚的呼吸停了一瞬。」 / 林晚·内心独白「原来那时候，他就看见了我。」｜成片：`assets/renders/ch13/seg21/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg21/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
