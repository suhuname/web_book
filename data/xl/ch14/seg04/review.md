# ch14_seg04 《先敲门》片段验收（xl-clip-review，v5）

- 时间：2026-12-26T15:47:18.502Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -32.5dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -30.3dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -26.3dB
- 画面：自动抽帧生成每 unit 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`）；首帧接受阶段已逐单元检查角色/服装/构图/无文字，出片后接触表按抽检记录（如有异常回写本文件并 reject）。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格；有 BGM 或无人声由后续 STT 抽检记录；本脚本不虚报听感为人工结论。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本段无内心独白 / 无手机消息。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 1）— 周明抱着文件夹走到紧闭的办公室门前，放慢脚步，把文件夹换到左手，抬手用指节在门板上敲了两下，随后挺直背等着。｜台词：旁白（只上字幕）「颁奖典礼后，周明进顾总办公室前，总会先敲门。」｜clip：`assets/renders/ch14/seg04/raw/u1.mp4`｜接触表：`data/xl/ch14/seg04/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 闪回会议室里，林晚蹲在地上捡稿，顾深先一步俯身替她拢起纸页，两人头靠得极近、手几乎相碰；门口抱着文件的周明脚步僵住，眼睛睁大。｜台词：旁白（只上字幕）「因为那天，周明撞见顾深低头帮林晚整理散落的设计稿，靠得近极了。」｜clip：`assets/renders/ch14/seg04/raw/u2.mp4`｜接触表：`data/xl/ch14/seg04/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 周明敲完门放下手，抱着文件夹在门外规矩地等了两秒，才向前半步朝门内喊话，手搭上门把；林晚在工位边侧过脸看着。｜台词：旁白（只上字幕）「周明敲完门，还要在门外等上两秒，才喊一声。」 / 周明「我进来了啊」｜clip：`assets/renders/ch14/seg04/raw/u3.mp4`｜接触表：`data/xl/ch14/seg04/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记 `stt-summary.txt`（如已跑）。

## 抽检补记（v5）

- 人工目视 3 张 2fps 10 格接触表（review/u1..u3_sheet10.jpg）：脸/服装/场景/动作与工作单一致，无字幕/水印/logo 乱码；逐 unit 记录如下。
- STT：faster-whisper small 本地 CPU、无 initial_prompt；完整摘要在 stt-summary.txt。高 nsp 的静音幻听已用 vad_filter=True 复检 0 segments，不当作旁白人声。

- u1：u1 周明抱文件夹到门前抬手敲门；纯旁白，STT 0 命中（高 nsp 幻听经 VAD 否决）。
- u2：u2 会议室闪回：顾深俯身帮林晚捡稿，门口周明愣住；纯旁白，STT 0 命中。
- u3：u3 回到现在：周明在门外说「我进来了啊」后离开，林晚在工位侧望；STT 命中 spoken 11.42–12.44，旁白无朗诵声。

- 字幕校时：spoken 按 STT 实测；混合 unit 的 spoken 用 placement=raised（Style Elevated，MarginV 92）避开底部旁白字幕；旁白【…】只上字幕不念。
