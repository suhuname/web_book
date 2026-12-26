# ch14_seg12 《全员大会》片段验收（xl-clip-review，v5c）

- 时间：2026-12-26T19:06:32.356Z
- 结论：**3/3 PASS** → xl-stitch
- 规格：u1 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -32.3dB；u2 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -39.3dB；u3 5.042s 854x480 24/1 h264+aac/2ch/48000 mean -31.1dB
- 画面：最终 raw 逐 unit 目视 2fps 10 格接触表（`review/u{1,2,3}_sheet10.jpg`），真实观察与保留项见本文件补充记录；角色/服装/构图与无烧录字幕、无台标水印亦已检查。本脚本只自动核规格、音轨、非静音与接触表存在，不替代人工目视。
- 声音：保留 HappyWan 原带 AAC 48k stereo；volumedetect mean 见规格。本地 faster-whisper small 无 initial_prompt 逐词抽听 + Silero VAD + PCM 能量复核，证据在 `temp/xl-ch14-v5c/stt/stt.json`、`temp/xl-ch14-v5c/logs/voice-qc.*`、`voice-spectral-qc.*`、`vad-check-v5c.json`。只有 spoken unit 要求人声；旁白与手机消息是后期字幕，不要求、也不应当被读出来。
- 字幕：由 xl-stitch 后期烧录；v5：旁白 subtitle / subtitleTimings[].text 用全角方头括号【…】、只上字幕不念；现场对白不加括号；本批无 inner。手机消息用 Style Message，显示「发送者：原文」且发送者名加粗。本段 u1/u2/u3 全 narration：旁白只上字幕、不念，保留显示时段；无 spoken、无 inner、无 message，无混合 unit，故无 Elevated。
- 本批异常：seg12/u1 首次生成 90s 后平台返回 content_policy_violation、未产出 clip；同档重试及最终收口见 workorder.attempts 与本目录 review 补充记录，旧失败不回改。
- 回炉 / 拒收历史见 workorder.attempts、checks 与本目录 review-round*.md（如有）。

## 逐单元

- **u1 PASS**（attempt 2）— 林晚合上手里的文件夹，向台下微微颔首，转身走下讲台，另一只手按着文件边角，脚步轻缓。｜台词：旁白（只上字幕）「全员大会上，林晚汇报完方案，走下讲台。」｜clip：`assets/renders/ch14/seg12/raw/u1.mp4`｜接触表：`data/xl/ch14/seg12/review/u1_sheet10.jpg`
- **u2 PASS**（attempt 1）— 林晚走到台阶下抬眼，目光不经意撞上主位上的顾深；顾深迎着她的视线，原本沉静的眉眼松开一点，唇角慢慢浮起一丝极淡的、只有她看得懂的笑意。｜台词：旁白（只上字幕）「林晚的目光不经意撞上坐在主位的顾深，他唇角有一丝极淡的笑。」｜clip：`assets/renders/ch14/seg12/raw/u2.mp4`｜接触表：`data/xl/ch14/seg12/review/u2_sheet10.jpg`
- **u3 PASS**（attempt 1）— 林晚慌忙收回视线低下头，把文件夹摊在身前，指尖假装认真地把纸页理齐；她的耳尖一点点红起来，唇边却藏不住一点羞意。｜台词：旁白（只上字幕）「林晚赶紧低下头，假装整理文件，耳朵却悄悄红了。」｜clip：`assets/renders/ch14/seg12/raw/u3.mp4`｜接触表：`data/xl/ch14/seg12/review/u3_sheet10.jpg`

## 备注

- 每 unit 必须严格约 5 秒、854×480、h264 + AAC 48k 双声道；文件不存在、时长违规或静音即不通过本脚本。
- 抽帧接触表用于人/脸/衣着/构图/是否有文字；STT 逐字抽检另记；最终烧录字幕以 review 补充记录及字幕 timing 为准。

## v5c 人工复核补记（真实观察）

| 单元 | 最终 raw 目视（接触表 + 关键原尺寸帧） | 最终 raw 声音抽检 |
|---|---|---|
| u1（平台失败后第 2 次尝试） | 公司培训/会议室，林晚米色衬衫式外套、白 T、灰裤，手持深色文件夹从讲台一侧迈步走下台阶；前景听众坐排背影，室内偏白日光。全程人物轮廓、步态、衣装稳定，无叠影、无台标/字幕。保留项：投影幕有虚化伪字幻灯片，不是可读文字、不是后期叠层，但并非完全无纹理的空白幕布。 | STT 0 段；VAD 0 段；PCM overall -29.3dB/峰值 -5.1dB。无人物说话声，旁白不朗读。 |
| u2 | 会议室圆角长桌，林晚米白外套白 T 抱文件站立，顾深深灰西装蓝领带坐主位；先互看，镜头平移/推近至顾深大特写，露出极淡克制笑意。背景同事、桌椅一致；无穿模、烧字或水印。 | STT 仅低置信「对了」avg -1.713/nsp 0.59，无效；VAD 0 段；PCM overall -36.3dB。旁白不朗读。 |
| u3 | 办公区林晚半身近景，低头翻理白色文件，脸颊、耳根泛红，米白外套白 T 一致。末尾镜头推进并下俯到肩颈、手与文件，后几格头部被上缘裁出不完整。属构图保留项，不是脸部畸变；无叠影、无烧字。 | STT 只有低置信重复「好」avg -1.584/nsp 0.578，无效；VAD 0 段；PCM overall -28.2dB。旁白不朗读。 |

- 失败与重做：u1 首次 HappyWan Lite 于 2026-12-27 02:44（本地）返回 content_policy_violation、无 clip，attempt 1 已记入 workorder.attempts；回 xl-video-gate 复闸后同档重试，02:58 成功。最终成本 $0.0315 = 首帧 $0.003 + 3 条成功视频 $0.0285；失败 job 回执没有 totalCostUsd，账本按 $0 记并待平台账单复核，不把它当作已证实免费。u2/u3 首版即通过。
- 校时：三单元均纯旁白字幕，保留初排显示；没有把低置信转写当人物台词，也没有旁白朗读。具体见 workorder.units[].notes 的 v5c STT 段。
