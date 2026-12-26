# ch13_seg16 《咖啡厅里的女孩》片段验收（xl-clip-review，最终）

- 时间：2026-12-26T14:13:10.232Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000；u2 5.042s 854x480 24/1 h264+aac/2ch/48000；u3 5.042s 854x480 24/1 h264+aac/2ch/48000
- 画面：每 unit 2fps 10 格接触表 + t0..t4 帧；人 / 服装 = 典礼定妆（林晚深蓝礼服、顾深深灰西装 / 暗蓝领带、沈瑶黑色西装裙、周明典礼西装）；无文字 / 水印；动作按抽帧复核。
- 声音：保留 HappyWan 原带 AAC 48k stereo；无 BGM。STT（faster-whisper small 词级时间戳）逐 unit 复听；字幕时段（全局秒）：u1 0–4.84；u2 5–9.78；u3 10–13.26 / 13.26–14.92。
- 备注：v3 归属：u1：现场对白（顾深）；u2：现场对白（顾深）；u3：现场对白（顾深）+旁白。
- 回炉 / 拒收历史见 workorder.attempts、checks（xl-clip-review fail 记录）、verify.md 与同目录 _backup_v1/；最终 clip 以本文件列出的路径为准。

## 逐单元

- **u1 PASS**（attempt 1）— 顾深握着话筒，目光温和，说起三个多月前在咖啡厅遇到的那个女孩。｜台词：顾深「三个多月前，我在一间咖啡厅里遇到了一个女孩。」｜成片：`assets/renders/ch13/seg16/raw/u1.mp4`｜抽帧：`data/xl/ch13/seg16/review/u1_sheet10.jpg`、`u1_t0..t4.jpg`
- **u2 PASS**（attempt 1）— 顾深的目光落在台下的林晚身上，接着说那个女孩刚失去工作，抱着纸箱坐在角落里。｜台词：顾深「她当时刚失去工作，抱着一只纸箱，坐在角落里。」｜成片：`assets/renders/ch13/seg16/raw/u2.mp4`｜抽帧：`data/xl/ch13/seg16/review/u2_sheet10.jpg`、`u2_t0..t4.jpg`
- **u3 PASS**（attempt 2）— 顾深的声音低下去，说那个晚上他找了她整整三年；台下响起一阵低低的惊呼。｜台词：顾深「她不知道的是，那个晚上，我找了她整整三年。」 / 旁白「台下响起一阵低低的惊呼声。」｜成片：`assets/renders/ch13/seg16/raw/u3.mp4`｜抽帧：`data/xl/ch13/seg16/review/u3_sheet10.jpg`、`u3_t0..t4.jpg`

## 备注

- 字幕由 xl-stitch 后期烧录；v3：内心独白字幕全角圆括号（…），旁白全角方头括号【…】，对白 / 手机消息不加括号（本批无手机消息）。
- STT 同音误识不计 fail；回音／混响听感未自动量化，按 STT 可辨识 + 人声存在判定。
