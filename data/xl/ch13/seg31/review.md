# ch13_seg31 《露台》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:11.312Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0–4.92；u2 5.38–8.46 / 9.22–9.54；u3 10–11.42 / 12.06–14.88。
- 备注：v3 归属：u1：旁白；u2：旁白+现场对白（林晚）；u3：现场对白（林晚）+旁白。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 广州的夜空铺展在头顶，万家灯火在脚下闪烁，仿佛倒置的星空；露台上的林晚与顾深并肩而立。｜台词：旁白「广州的夜空在他们头顶铺展开来，万家灯火在脚下闪烁，仿佛倒置的星空。」｜成片：`assets/renders/ch13/seg31/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg31/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 林晚靠在栏杆上，抬手指向远处的广州塔，轻声说「你看。」｜台词：旁白「林晚靠在栏杆上，指着远处的广州塔。」 / 林晚「你看。」｜成片：`assets/renders/ch13/seg31/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg31/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 1）— 林晚望着远处，说「那颗星星还在」；顾深站在她身边，顺着她的目光看去。｜台词：林晚「那颗星星还在。」 / 旁白「顾深站在她身边，顺着她的目光看去。」｜成片：`assets/renders/ch13/seg31/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg31/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
