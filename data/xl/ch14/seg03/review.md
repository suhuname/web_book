# ch14_seg03 《猜的》片段验收（xl-clip-review，v5）

- 时间：2026-12-26T15:47:17.957Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -39.9dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -25dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -24.3dB
- 画面：自动抽帧生成每 unit 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`）；首帧接受阶段已逐单元检查角色/服装/构图/无文字，出片后接触表按抽检记录（如有异常回写本文件并 reject）。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格；有 BGM 或无人声由后续 STT 抽检记录；本脚本不虚报听感为人工结论。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本段无内心独白 / 无手机消息。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚伸手接过拿铁，指尖碰到顾深微凉的手背，两人同时一顿；她低头双手捧住杯身，把杯子凑近，让热气扑上鼻尖，眼神软下来。｜台词：旁白（只上字幕）「林晚接过拿铁，温度刚好，甜度刚好；她的指尖碰到顾深微凉的手背。」｜clip：`assets/renders/ch14/seg03/raw/u1.mp4`｜接触表：`data/xl/ch14/seg03/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 林晚抿了一口拿铁，抬起眼带着好奇开口发问；顾深一手端着自己的美式，垂眼看她，眉梢微挑，不紧不慢地答。｜台词：林晚「你怎么知道我今天想喝这个？」 / 顾深「猜的。」｜clip：`assets/renders/ch14/seg03/raw/u2.mp4`｜接触表：`data/xl/ch14/seg03/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 2）— 顾深端着美式，顿了顿，含笑补一句；林晚听完嘴角忍不住翘起来，赶紧把杯子举高，让杯沿挡住下半张脸，只露出一双弯起的眼睛望着他。｜台词：顾深「猜对了就赚到了。」 / 旁白（只上字幕）「林晚把脸埋进杯沿，没让顾深看见她翘起的嘴角。」｜clip：`assets/renders/ch14/seg03/raw/u3.mp4`｜接触表：`data/xl/ch14/seg03/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记 `stt-summary.txt`（如已跑）。

## 抽检补记（v5）

- 人工目视 3 张 2fps 10 格接触表（review/u1..u3_sheet10.jpg）：脸/服装/场景/动作与工作单一致，无字幕/水印/logo 乱码；逐 unit 记录如下。
- STT：faster-whisper small 本地 CPU、无 initial_prompt；完整摘要在 stt-summary.txt。高 nsp 的静音幻听已用 vad_filter=True 复检 0 segments，不当作旁白人声。

- u1：u1 特写接杯 → 林晚凑近喝咖啡，眼神放松；纯旁白，STT 0 命中。
- u2：u2 林晚/顾深一问一答口型与声画；STT 命中两句 7.00–8.76 / 9.26–9.78。
- u3：u3 顾深补一句、林晚把脸埋进杯沿；STT 命中 spoken 10.00–12.16，旁白无朗诵声。

- 字幕校时：spoken 按 STT 实测；混合 unit 的 spoken 用 placement=raised（Style Elevated，MarginV 92）避开底部旁白字幕；旁白【…】只上字幕不念。
