# ch13_seg27 《握紧》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:11.082Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0.94–4.78；u2 5–6 / 6.04–8.02 / 8.02–9.94；u3 10.38–14.5。
- 备注：v3 归属：u1：旁白；u2：旁白+林晚内心独白+旁白；u3：旁白。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚伸出手，轻轻地握住了顾深悬在半空中的那只手。｜台词：旁白「林晚伸出手，轻轻握住他悬在半空中的那只手。」｜成片：`assets/renders/ch13/seg27/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg27/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 他的手是冰凉的——原来他也在紧张，和她一样；他收紧了手指，把她握得很紧很紧。｜台词：旁白「他的手是冰凉的。」 / 林晚·内心独白「原来他也在紧张，和我一样。」 / 旁白「他收紧手指，把林晚握得很紧。」｜成片：`assets/renders/ch13/seg27/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg27/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 两只手在暖金灯光里交握，林晚抬起头，眼里含着泪却带着笑。｜台词：旁白「林晚抬起头，看着他，眼里含着泪却带着笑。」｜成片：`assets/renders/ch13/seg27/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg27/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
