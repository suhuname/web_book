# ch14_seg02 《你的拿铁》片段验收（xl-clip-review，v5）

- 时间：2026-12-26T15:47:17.443Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -31.4dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -34.2dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -29dB
- 画面：自动抽帧生成每 unit 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`）；首帧接受阶段已逐单元检查角色/服装/构图/无文字，出片后接触表按抽检记录（如有异常回写本文件并 reject）。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格；有 BGM 或无人声由后续 STT 抽检记录；本脚本不虚报听感为人工结论。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本段无内心独白 / 无手机消息。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚推门小跑进走廊，一手按着包带，胸口起伏、微微喘气；她放慢脚步抬眼望向前方，走廊尽头的落地窗边，顾深正靠着窗台。｜台词：旁白（只上字幕）「林晚气喘吁吁冲进公司，顾深已经靠在走廊窗边。」｜clip：`assets/renders/ch14/seg02/raw/u1.mp4`｜接触表：`data/xl/ch14/seg02/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 2）— 顾深直起身，清晨的光落在他深灰西装的肩头；他稳稳端着两杯外带咖啡，一杯深色美式、一杯奶泡细腻的拿铁，杯口冒着热气。｜台词：旁白（只上字幕）「清晨的光落在顾深身上，他手里端着两杯咖啡。」｜clip：`assets/renders/ch14/seg02/raw/u2.mp4`｜接触表：`data/xl/ch14/seg02/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 顾深低头看着林晚，把那杯奶泡细腻的拿铁递过去，双唇轻启说了一句，然后只是稳稳举着杯子看着她笑；林晚微微一愣，抬手伸向杯身。｜台词：顾深「你的。」 / 旁白（只上字幕）「顾深把那杯拿铁递给林晚，只是看着她笑。」｜clip：`assets/renders/ch14/seg02/raw/u3.mp4`｜接触表：`data/xl/ch14/seg02/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记 `stt-summary.txt`（如已跑）。

## 抽检补记（v5）

- 人工目视 3 张 2fps 10 格接触表（review/u1..u3_sheet10.jpg）：脸/服装/场景/动作与工作单一致，无字幕/水印/logo 乱码；逐 unit 记录如下。
- STT：faster-whisper small 本地 CPU、无 initial_prompt；完整摘要在 stt-summary.txt。高 nsp 的静音幻听已用 vad_filter=True 复检 0 segments，不当作旁白人声。

- u1：u1 走廊小跑进公司，顾深远处窗边；奔跑呼吸时嘴部有自然张合，STT 0 命中（无语音、非对口型）。
- u2：u2 顾深近景端两杯咖啡，林晚虚化前景；STT 0 命中（高 nsp 幻听经 VAD 否决）。
- u3：u3 顾深把拿铁递向林晚并说「你的。」；STT 命中 spoken 10.00–11.16，旁白无朗诵声；字幕旁白【…】仅后期。

- 字幕校时：spoken 按 STT 实测；混合 unit 的 spoken 用 placement=raised（Style Elevated，MarginV 92）避开底部旁白字幕；旁白【…】只上字幕不念。
