# ch8_seg04 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第8章的第四个片段，旁白转成人物独白」。
> 只做 ch8_seg04。v1 的 3 条第三人称旁白字幕（u2 含 2 条）改为林晚第一人称内心独白（画外音）；u2 的「他在躲我。」+「这个念头让她一整个上午都有点烦躁。」合并为一条第一人称独白。
> 画面 / 首帧 / raw clips 沿用 v1，**未重生成视频**；语音用本地 Qwen3-TTS 0.6B + 参考音 `12月25日 (1).mp3` 克隆林晚音色后期补录；重烧 ASS 并重出 15 秒成片。与 ch8_seg02 / seg03 v2 同一套做法。
> v1 原文与成片在 `data/xl/ch8/seg04/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg04_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg04_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg04/_backup_v1/ch8_seg04_15s.v1.mp4` |
| v1 字幕备份 | `data/xl/ch8/seg04/_backup_v1/ch8_seg04_15s.ass` |
| v1 工作单备份 | `data/xl/ch8/seg04/_backup_v1/ch8_seg04.workorder.v1.json` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg04_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| u1 林晚独白干声（24k mono） | `assets/renders/ch8/seg04/voice/u1_linwan_inner.wav` |
| u2 林晚独白干声（24k mono） | `assets/renders/ch8/seg04/voice/u2_linwan_inner.wav` |
| u3 林晚独白干声（24k mono） | `assets/renders/ch8/seg04/voice/u3_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程原始输出 / 脚本 | `temp/ch8-seg04-inner/`（gen_voice.py / trim_voice.py / asr.py / update_workorder.js） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,480,979 B。
- SHA256（v2 成片）：`1573bd5ebfacbe3a20963255534c9bd7924f171cb61f4b3cd9951077e0d8420c`
- SHA256（v1 成片，备份）：`df3ebb046307f92e259a75750d0d624150163526afae4deeab7ddb9bb0247582`
- 费用：**$0**（本地 Qwen3-TTS 推理，无付费 API；未重跑 HappyWan，无新增视频费用）。

## 文本（v1 第三人称旁白 → v2 林晚第一人称内心独白）

| unit | v1 旁白字幕（旧） | v2 林晚·内心独白（画外音） | 实际出声 | 字幕时段 |
|---|---|---|---|---|
| u1 | 但那杯每天早上都会出现在她桌角的拿铁，今天没有出现。 | 每天早上都会出现在我桌角的那杯拿铁，今天没有出现。 | 0.400–3.920s | 0.40–4.05s |
| u2 | 他在躲我。／这个念头让她一整个上午都有点烦躁。 | 他在躲我。这个念头让我一整个上午都有点烦躁。 | 5.300–9.603s | 5.30–9.75s |
| u3 | 午饭时间，她去茶水间接水。 | 午饭时间，我去茶水间接水。 | 10.400–12.843s | 10.40–12.98s |

- 3 条都按 2026-12-25 晚新规写进 `units[].dialogues[]`：`speaker:"林晚"`、`kind:"inner"`；`subtitleTimings[].speaker:"林晚·内心独白"`。
- u1 由 28 字缩到 25 字并去掉开头的「但」；u2 两条合并成一条 22 字第一人称独白（原心里话 + 旁白）；u3 只换「她→我」（13 字）。
- `units[].subtitle`、`subtitleTimings`、工作单 `prompt` 末尾的「画外音（林晚的内心独白…）」段同步更新；`negativePrompt` 追加「背景音乐、配乐、BGM」与闭唇口型压制。
- 画面动作 / 服装 / 首帧 / raw clips 未改：仍为 v1 的「空桌角 → 盯屏幕烦躁 → 茶水间门口停步」戏。

## 参考音色（克隆用）

- 参考音频：`assets/renders/ch8/by_segment/12月25日 (1).mp3`，2.952s，44.1 kHz stereo，mp3。
- 参考文本：`没有，就是……不太擅长这种集体活动。`（与 `data/workorders/ch7_seg09.json` 的 u2 林晚台词一致）。
- 声线：林晚（清透偏轻的年轻女声，标准普通话）。
- 引擎：`E:\Project\voicebox\qwen_webui\app.py`（:7862）里的本地 `Qwen3-TTS-12Hz-0.6B-Base`，CUDA / bfloat16 / sdpa，`generate_voice_clone` ICL（`non_streaming_mode=True`，默认采样参数）。
- 本次经 Gradio `/_tts` 生成（未固定 seed）；原始 raw、生成耗时在 `temp/ch8-seg04-inner/voice/gen_result.json`。

## 合成与修剪

| unit | 文本字数 | raw 时长 | 生成耗时 | 首尾静音裁剪后干声 | 放置起点 |
|---|---|---|---|---|---|
| u1 | 25 | 3.520s | 15.12s | 3.520s（source 0.000–3.520s；trim只加边） | 0.400s |
| u2 | 22 | 4.400s | 19.12s | 4.303s（source 0.053–4.357s） | 5.300s |
| u3 | 13 | 2.480s | 10.90s | 2.443s（source 0.036–2.480s） | 10.400s |

- 干声：24 kHz mono，裁掉首尾 −45 dBFS 以下静音（两侧留 25ms 边），10ms 淡入淡出；放 `assets/renders/ch8/seg04/voice/u{1,2,3}_linwan_inner.wav`。
- 修剪后响度（ebur128 integrated）：u1 −26.3 / u2 −25.1 / u3 −23.6 LUFS；RMS −26.3 / −26.0 / −24.3 dBFS。

## 混音与重出

- 视频：从 `data/xl/ch8/seg04/concat.mp4`（无字幕基片）用新 ASS 重烧，`libx264 / crf20 / preset medium / 24fps / yuv420p / -t 15`；画面内容与 v1 相同（只重编码）。
- 音频：原片底噪按 **−4 dB** 压低保留；3 条独白各 `aresample=48000, highpass=f=70`，按各自修剪后响度对齐（u1 +4.3dB、u2 +3.1dB、u3 +1.6dB）→ `pan=stereo` → `adelay=400 / 5300 / 10400 ms`；`amix=inputs=4:normalize=0:duration=first` → `alimiter=limit=0.84` → `volume=+0.8dB` → `atrim=0:15` → AAC 192 kbps / 48 kHz / stereo。
- 响度（ffmpeg ebur128，最终 mp4）：**−17.2 LUFS，真峰值 −2.1 dBTP**。
- 字幕：沿用原 ASS 样式（Microsoft YaHei 28、白字黑描边、底部居中、`\fad(120,120)`），3 条 Dialogue 文字与时间改按上表；PlayRes 854×480。

## 验声 / 验字幕

- faster-whisper small（zh，CPU）回读 v2 成片：`每天早上都会出现在我桌脚的那杯拿铁今天没有出现他在躲我这个念头让我一整个上午都有点烦躁午饭时间我去茶水见接水`。
  - 3 句内容全部命中；仅同音字：桌脚→桌角、茶水见→茶水间（ASR 不带标点）。
- 抽帧（1.5 / 6.5 / 11.0s）确认新字幕三条都在画面里、文字正确、不压脸：`_preview_u1/u2/u3.png`。
- 画面沿用 v1，未按新规重生成，口型静止程度沿用 v1（未做逐帧人工听校）。
- 校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- `params.audioPolicy` 仍为 `subtitle-only`（v1 生成时的事实）；本次后期补录用工作单 `voicePatch` 和 `checks[]` 的 `xl-dialogue-voice-post` / `xl-stitch`（rework）记录。
- 旧的 v1 成片、ASS、工作单、beats/prompts 原文都在 `data/xl/ch8/seg04/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.55× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 3.22× → rms 0.0075 |
| u3 | HPSS-P-only+amb | 4.71× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,482,049 B；sha256 `ef4af0ad8fce35d51c8dc8ec4c51bb7aecf7c6f6527b080e8cad1c692efab6e8`（改前 `1573bd5ebfacbe3a20963255534c9bd7924f171cb61f4b3cd9951077e0d8420c`）。
- 响度：-17.8 LUFS / 真峰值 -2.7 dBTP。
- ASR：`每天早上都会出现在我桌脚的那杯拿铁今天没有出现他在躲我这个念头让我一整个上午都有点烦躁午饭时间我去茶水见接水`。
- 备份：`data/xl/ch8/seg04/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
