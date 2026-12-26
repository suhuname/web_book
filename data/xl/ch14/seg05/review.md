# ch14_seg05 《深哥的办公室》片段验收（xl-clip-review，v5）

- 时间：2026-12-26T15:47:19.041Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -23dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -28.1dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -38.3dB
- 画面：自动抽帧生成每 unit 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`）；首帧接受阶段已逐单元检查角色/服装/构图/无文字，出片后接触表按抽检记录（如有异常回写本文件并 reject）。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格；有 BGM 或无人声由后续 STT 抽检记录；本脚本不虚报听感为人工结论。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本段无内心独白 / 无手机消息。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 周明站在紧闭的办公室门前，抱着文件夹微微探身，一手拢在嘴边，隔着门提高声音说话，说完抿住嘴盯着门板。｜台词：周明「深哥，下午三点的客户会议材料我放桌上了。」｜clip：`assets/renders/ch14/seg05/raw/u1.mp4`｜接触表：`data/xl/ch14/seg05/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 顾深坐在办公桌后，面前摊着文件，手里握着钢笔；听到门外的话，他目光没离开文件，只微微抬了一下眼，沉稳地应了一声，随即又低头看文件。｜台词：顾深「知道了。」｜clip：`assets/renders/ch14/seg05/raw/u2.mp4`｜接触表：`data/xl/ch14/seg05/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 周明听到回应，肩头一松，悄悄吐出一口长气，嘴角浮起一点心照不宣的笑，抱着文件夹轻手轻脚转身离开；林晚在工位边望着他。｜台词：旁白（只上字幕）「周明在门外悄悄松了口气，那扇门里好像藏着不能轻易打扰的好东西。」｜clip：`assets/renders/ch14/seg05/raw/u3.mp4`｜接触表：`data/xl/ch14/seg05/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记 `stt-summary.txt`（如已跑）。

## 抽检补记（v5）

- 人工目视 3 张 2fps 10 格接触表（review/u1..u3_sheet10.jpg）：脸/服装/场景/动作与工作单一致，无字幕/水印/logo 乱码；逐 unit 记录如下。
- STT：faster-whisper small 本地 CPU、无 initial_prompt；完整摘要在 stt-summary.txt。高 nsp 的静音幻听已用 vad_filter=True 复检 0 segments，不当作旁白人声。

- u1：u1 周明在门外拢嘴提高声音说长句；STT 命中 0.44–3.94（「申哥/深哥」同音误识）。
- u2：u2 顾深在办公桌后抬眼应「知道了」；STT 命中 5.00–7.86。桌面显示器有公文排版线条，480p 接触表上不可辨读，无字幕/水印/公司 logo；按画面背景处理，不判 readable-text。
- u3：u3 周明松口气笑着离开、林晚前景看着；纯旁白，STT 0 命中。

- 字幕校时：spoken 按 STT 实测；混合 unit 的 spoken 用 placement=raised（Style Elevated，MarginV 92）避开底部旁白字幕；旁白【…】只上字幕不念。
