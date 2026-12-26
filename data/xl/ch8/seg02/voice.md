# ch8_seg02 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户要求：「你再试下把第八章的第二个片段里面的旁边改成人物独白，字幕也需要同步调整，语音转换就用刚刚的模型」。
> 只做 ch8_seg02。v1 的 3 条第三人称旁白字幕改为林晚第一人称内心独白（画外音）。
> 画面 / 首帧 / raw clips 沿用 v1，**未重生成视频**；语音用本地 Qwen3-TTS 0.6B（刚刚的模型）+ 参考音 `12月25日 (1).mp3` 克隆林晚音色后期补录；重烧 ASS 并重出 15 秒成片。
> v1 原文与成片在 `data/xl/ch8/seg02/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg02_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg02_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg02/_backup_v1/ch8_seg02_15s.v1.mp4` |
| v1 字幕备份 | `data/xl/ch8/seg02/_backup_v1/ch8_seg02_15s.ass` |
| v1 工作单备份 | `data/xl/ch8/seg02/_backup_v1/ch8_seg02.workorder.v1.json` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg02_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| u1 林晚独白干声（24k mono） | `assets/renders/ch8/seg02/voice/u1_linwan_inner.wav` |
| u2 林晚独白干声（24k mono） | `assets/renders/ch8/seg02/voice/u2_linwan_inner.wav` |
| u3 林晚独白干声（24k mono） | `assets/renders/ch8/seg02/voice/u3_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 同音色 5 秒试听（上一轮） | `assets/renders/ch8/by_segment/qwen3tts_voiceclone_5s.wav` |
| 过程原始输出 / 脚本 / 接触表 | `temp/ch8-seg02-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1900130 B。
- SHA256（v2 成片）：`C55FCC4712417D74967CEAA08C885932305F2BAF71BE68C233FBCE35EC2C45B1`
- 费用：**$0**（本地 Qwen3-TTS 推理，无付费 API；未重跑 HappyWan，无新增视频费用）。

## 文本（v1 第三人称旁白 → v2 林晚第一人称内心独白）

| unit | v1 旁白字幕（旧） | v2 林晚·内心独白（画外音） | 实际出声 | 字幕时段 |
|---|---|---|---|---|
| u1 | 周一早上，林晚比平时早了二十分钟到公司。 | 周一早上，我比平时早了二十分钟到公司。 | 0.50–3.436s | 0.50–3.55s |
| u2 | 开放式办公区里只亮了几盏灯，安静得能听到空调的低鸣声。 | 办公区里只亮了几盏灯，安静得我只能听见空调的低鸣声。 | 5.40–9.472s | 5.40–9.55s |
| u3 | 她的工位在靠窗那排，需要经过顾深的办公室。 | 我的工位在靠窗那排，得经过顾深的办公室。 | 10.30–13.656s | 10.30–13.75s |

- 3 条都按 2026-12-25 晚新规写进 `units[].dialogues[]`：`speaker:"林晚"`、`kind:"inner"`；`subtitleTimings[].speaker:"林晚·内心独白"`。
- `units[].subtitle`、`subtitleTimings`、工作单 `prompt` 末尾的「画外音（林晚的内心独白…）」段同步更新；`negativePrompt` 追加「背景音乐、配乐、BGM」与闭唇口型压制。
- 画面动作 / 服装 / 首帧 / raw clips 未改：本来就是无对白的走路戏，沿用 v1 画面。

## 参考音色（克隆用）

- 参考音频：`assets/renders/ch8/by_segment/12月25日 (1).mp3`，2.952s，44.1 kHz stereo，mp3。
- 参考文本：`没有，就是……不太擅长这种集体活动。`（与 `data/workorders/ch7_seg09.json` 的 u2 林晚台词一致；参考音频 ASR 回读 `没有就是不太擅长这种集体活动` 核对）。
- 声线：林晚（清透偏轻的年轻女声，标准普通话）。上一轮已用同一参考音通过 Qwen3-TTS 生成 5 秒试听。
- 引擎：`E:\Project\voicebox\qwen_webui\app.py`（:7862）里的本地 `Qwen3-TTS-12Hz-0.6B-Base`，CUDA / bfloat16 / sdpa，`generate_voice_clone` ICL（`non_streaming_mode=True`，默认采样参数）。
- 本次经 Gradio `/_tts` 生成（未固定 seed）；原始 raw、生成耗时在 `temp/ch8-seg02-inner/voice/gen_result.json`。

## 合成与修剪

| unit | 文本字数 | raw 时长 | 生成耗时 | 首尾静音裁剪后干声 | 放置起点 |
|---|---|---|---|---|---|
| u1 | 19 | 3.120s | 10.84s | 2.936s（source 0.050–2.986s） | 0.500s |
| u2 | 26 | 4.080s | 12.87s | 4.072s（source 0.008–4.080s） | 5.400s |
| u3 | 20 | 3.840s | 12.08s | 3.356s（source 0.447–3.803s） | 10.300s |

- 干声：24 kHz mono，裁掉首尾 −45 dBFS 以下静音（两侧留 25ms 边），10ms 淡入淡出；放 `assets/renders/ch8/seg02/voice/u{1,2,3}_linwan_inner.wav`。

## 混音与重出

- 视频：从 `data/xl/ch8/seg02/concat.mp4`（无字幕基片）用新 ASS 重烧，`libx264 / crf20 / preset medium / 24fps / yuv420p / -t 15`；画面内容与 v1 相同（只重编码）。
- 音频：原片底噪（从 v1 抽取）按 **−4 dB** 压低保留；3 条独白各 `highpass=f=70` → `volume=+4dB` → `pan=stereo` → `adelay=500 / 5400 / 10300 ms`；`amix=inputs=4:normalize=0:duration=first` → `alimiter=limit=0.84` → `atrim=0:15` → AAC 192 kbps / 48 kHz / stereo。
- 响度（ffmpeg ebur128，最终 mp4）：**−17.2 LUFS，真峰值 −1.2 dBTP**。
- 字幕：沿用原 ASS 样式（Microsoft YaHei 28、白字黑描边、底部居中、`\fad(120,120)`），3 条 Dialogue 文字与时间改按上表；PlayRes 854×480。

## 验声 / 验字幕

- faster-whisper small（zh，CPU）回读 v2 成片：`周一早上我比平时早了二十分钟到公司办公区里只亮了几盏灯安静的我只能听见空调的低名声我的公位在靠窗那排得经过固身的办公室`。
  - 3 句内容全部命中；仅同音字：低名声→低鸣声、公位→工位、固身→顾深、的→得（ASR 不带标点）。
- 抽帧（1.5 / 6.5 / 11.5s）确认新字幕三条都在画面里、文字正确：`_preview_u1/u2/u3.png`。
- 接触表 `temp/ch8-seg02-inner/contact_u{1,2,3}.png`（2fps）检查画面沿用 v1：本段没有对白口型，内心独白为画外音；画面未按新规重生成，口型静止程度沿用 v1（未做逐帧人工听校）。
- 校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- `params.audioPolicy` 仍为 `subtitle-only`（v1 生成时的事实）；本次后期补录用工作单 `voicePatch` 和 `checks[]` 的 `xl-dialogue-voice-post` / `xl-stitch`（rework）记录。
- 旧的 v1 成片、ASS、工作单、beats/prompts 原文都在 `data/xl/ch8/seg02/_backup_v1/`。


## v3（去背景音乐；2026-12-25T14:22:52.000Z，用户「把第八章的第2个片段里面的背景音乐给去了，只留音效和人物的声音」）

- 原因：v2 成片的 u3（10–15s）段落里，v1 HappyWan 原带音轨带有一层持续和声/旋律垫音（背景音乐）；u1/u2 没有。
- 做法：
  - u1（0–5s，公司门口）、u2（5–10s，办公区走廊）：v1 原音轨无音乐成分（环境底噪 + 空调低鸣 + 脚步/门声瞬态），**原样保留 0 dB**。
  - u3（10–15s，走廊拐角）：对 v1 原轨做 librosa STFT-HPSS（n_fft=2048 / hop=512 / margin=3.0），剥离谐波成分（音乐），保留 percussive + residual（瞬态音效 + 宽带底噪），增益 ×1.202 与 u1/u2 电平对齐。
  - 3 条 Qwen3-TTS 林晚独白干声不变（时间/文本/字幕未改），各自增益 +4.0 / +2.9 / +4.8 dB（拉到 −21.5 LUFS），`amix normalize=0`，post +1.1 dB，`alimiter=limit=0.84:level=0`；从 `data/xl/ch8/seg02/concat.mp4` + 原 ASS 重编码。
- 证据：v1 u3 频谱有多条稳定水平谐波线（≈340Hz 基频 + 1.4–2.8k / 3–5.8k 泛音）；处理后 u3 谐波线消失，仅剩瞬态与噪声；TTS 人声保留。抽帧/字幕不变。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,901,599 B；sha256 `20ecec187468749df68f266c8b0280cb2df4aaeb7ab2c9f5b7d22dfaca7da87a`（v2 为 `c55fcc4712417d74967ceaa08c885932305f2baf71be68c233fbce35ec2c45b1`）。
- 响度：−17.8 LUFS / 真峰值 −1.9 dBTP。
- ASR：`周一早上我比平时早了二十分钟到公司办公区里只亮了几盏灯安静得我只能听见空调的低名声我的公位在靠窗那排得经过固身的办公室`（3 句内容命中；同音字：低名声→低鸣声、公位→工位、固身→顾深）。
- v2 备份：`data/xl/ch8/seg02/_backup_v2/`（成片 v2、ASS、工作单、voice/verify v2）。


## v4（去背景音乐再优化；2026-12-25T14:27:19.000Z，用户「还是有点再优化下」）

- 问题：v3 的 u3 保留了 HPSS 的 `residual`（S−H−P），残留谐波比仍有 H/(H+P)=0.613——音乐 pad 的混响尾巴/瞬态残响还在，听感上仍有残留。
- 做法（只动 u3 的 bed，仍不动画面/字幕/人声）：
  - u1（0–5s）、u2（5–10s）：v1 原轨无音乐，**仍 0 dB 原样**。
  - u3（10–15s）：HPSS（n_fft=2048 / hop=512 / margin=3.0）**只保留 percussive 瞬态**（P only，彻底丢弃 harmonic 与 residual），×3.0 电平对齐（rms 0.0036→0.0108）；谐波残差降到 0.045。
  - 为避免 u3 只剩干瞬态发空：从 u1 原轨提取一份**纯环境底噪床**（HPSS P + 0.30·residual，无谐波；rms 0.0040，×0.269），铺在 u3 下面，保持连续办公室底噪。
  - 3 条 Qwen3-TTS 林晚独白干声不变（各自 −21.5 LUFS：+4.0/+2.9/+4.8 dB），`amix normalize=0`，post +1.1 dB，`alimiter=limit=0.84:level=0`；从 `data/xl/ch8/seg02/concat.mp4` + 原 ASS 重编码。
- 证据：v4 u3 段频谱只剩低频底噪/宽带噪声 + 瞬态竖条，**无任何水平谐波线**；成片尾部（13.9–14.95s，仅底噪）能量正常不空（低频 −55~−30 dBFS），无音乐成分。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,901,361 B；sha256 `6f4e610bae875ddf5feae2c8dbc643de8236d3520e555063e112a550a456b753`（v3 `20ecec187468749df68f266c8b0280cb2df4aaeb7ab2c9f5b7d22dfaca7da87a`、v2 `c55fcc4712417d74967ceaa08c885932305f2baf71be68c233fbce35ec2c45b1`）。
- 响度：-17.9 LUFS / 真峰值 -1.9 dBTP。
- ASR：`周一早上我比平时早了二十分钟到公司办公区里只亮了几盏灯安静的我只能听见空调的低名声我的公位在靠窗那排得经过固身的办公室`（3 句内容命中；同音字：低名声→低鸣声、公位→工位、固身→顾深）。
- 备份：`_backup_v2/`（v2 成片+ASS+工作单+voice/verify）、`_backup_v3/`（v3 成片+工作单+voice）。
