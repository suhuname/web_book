# ch14_seg06 《气色不错》片段验收（xl-clip-review，v5）

- 时间：2026-12-26T15:47:19.546Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -24.8dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -23dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -24.6dB
- 画面：自动抽帧生成每 unit 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`）；首帧接受阶段已逐单元检查角色/服装/构图/无文字，出片后接触表按抽检记录（如有异常回写本文件并 reject）。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格；有 BGM 或无人声由后续 STT 抽检记录；本脚本不虚报听感为人工结论。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本段无内心独白 / 无手机消息。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 林晚端着外卖餐盒在小桌边坐下；沈瑶端着咖啡从旁路过，在她对面停步，上下打量她一眼后开口；林晚抬手摸了摸自己的脸，抬眼看她，轻声反问。｜台词：沈瑶「你这几天气色不错啊。」 / 林晚「是吗？」｜clip：`assets/renders/ch14/seg06/raw/u1.mp4`｜接触表：`data/xl/ch14/seg06/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 沈瑶端着咖啡杯站在小桌对面，先翻了个白眼，抿了一口咖啡，再抬眼瞥着林晚，眉梢一挑开口说了一串；林晚坐着低头拨弄餐盒边角，嘴唇闭着听。｜台词：沈瑶「是啊。」 / 沈瑶「以前加班熬得跟鬼一样，现在倒是容光焕发。」｜clip：`assets/renders/ch14/seg06/raw/u2.mp4`｜接触表：`data/xl/ch14/seg06/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 沈瑶把咖啡杯往桌上一顿，双手撑桌微微前倾，压低声线开口；林晚脸颊腾地泛起红晕，垂下眼抿紧唇，指尖捏紧筷子。｜台词：沈瑶「你们俩能不能收敛一点？」 / 旁白（只上字幕）「林晚的脸刷地一下就红了。」｜clip：`assets/renders/ch14/seg06/raw/u3.mp4`｜接触表：`data/xl/ch14/seg06/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记 `stt-summary.txt`（如已跑）。

## 抽检补记（v5）

- 人工目视 3 张 2fps 10 格接触表（review/u1..u3_sheet10.jpg）：脸/服装/场景/动作与工作单一致，无字幕/水印/logo 乱码；逐 unit 记录如下。
- STT：faster-whisper small 本地 CPU、无 initial_prompt；完整摘要在 stt-summary.txt。高 nsp 的静音幻听已用 vad_filter=True 复检 0 segments，不当作旁白人声。

- u1：u1 茶水间：沈瑶开口，林晚坐下摸脸反问；STT 命中 0.88–3.10 / 4.12–4.66。
- u2：u2 沈瑶翻白眼喝茶后揶揄两句；STT 命中 5.00–9.90（「啊」漏识、首句 timing 取到 5.88；容光焕发→荣光幻发为同音误识）。
- u3：u3 沈瑶撑桌前倾、林晚脸红低头；STT 命中 spoken 12.06–13.96；旁白无朗诵声。

- 字幕校时：spoken 按 STT 实测；混合 unit 的 spoken 用 placement=raised（Style Elevated，MarginV 92）避开底部旁白字幕；旁白【…】只上字幕不念。
