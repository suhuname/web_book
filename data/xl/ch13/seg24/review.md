# ch13_seg24 《我怕》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:10.852Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0.88–4.74；u2 6.08–9.86；u3 10–12.78 / 12.92–14.82。
- 备注：v3 归属：u1：现场对白（顾深）；u2：现场对白（顾深）；u3：现场对白（顾深）+旁白。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 2）— 顾深的目光移开了一点，说：「但我始终没有迈出那一步。因为我怕——」｜台词：顾深「但我始终没有迈出那一步。因为我怕——」｜成片：`assets/renders/ch13/seg24/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg24/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 2）— 顾深的目光重新落回林晚脸上，声音低哑地说出心里的怕。｜台词：顾深「我怕找到你的时候，你已经不是我想象中那个样子了。」｜成片：`assets/renders/ch13/seg24/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg24/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 顾深的声音低下去：「或者更糟——你身边已经有人了。」林晚听着，眼里泛起水光。｜台词：顾深「或者更糟——你身边已经有人了。」 / 旁白「林晚听见他的声音低了下去。」｜成片：`assets/renders/ch13/seg24/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg24/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
