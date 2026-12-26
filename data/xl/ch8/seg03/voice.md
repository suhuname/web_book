# ch8_seg03 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：IndexTTS-2 太慢，「愿意降低效果用回之前的」，要求把 ch8_seg03 也改了。
> 只做 ch8_seg03。v1 的 3 条第三人称旁白字幕改为林晚第一人称内心独白（画外音）。
> 画面 / 首帧 / raw clips 沿用 v1，**未重生成视频**；语音用本地 Qwen3-TTS 0.6B + 参考音 `12月25日 (1).mp3` 克隆林晚音色后期补录；重烧 ASS 并重出 15 秒成片。与 ch8_seg02 v2 同一套做法。
> v1 原文与成片在 `data/xl/ch8/seg03/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg03_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg03_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg03/_backup_v1/ch8_seg03_15s.v1.mp4` |
| v1 字幕备份 | `data/xl/ch8/seg03/_backup_v1/ch8_seg03_15s.ass` |
| v1 工作单备份 | `data/xl/ch8/seg03/_backup_v1/ch8_seg03.workorder.v1.json` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg03_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| u1 林晚独白干声（24k mono） | `assets/renders/ch8/seg03/voice/u1_linwan_inner.wav` |
| u2 林晚独白干声（24k mono） | `assets/renders/ch8/seg03/voice/u2_linwan_inner.wav` |
| u3 林晚独白干声（24k mono） | `assets/renders/ch8/seg03/voice/u3_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程原始输出 / 脚本 | `temp/ch8-seg03-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo；1541394 B。
- SHA256（v2 成片）：`5834EFB16E29510C22951CFEA5073B8FC831CD233D80795AC0B4BAED2874D3F6`
- 费用：**$0**（本地 Qwen3-TTS 推理，无付费 API；未重跑 HappyWan，无新增视频费用）。

## 文本（v1 第三人称旁白 → v2 林晚第一人称内心独白）

| unit | v1 旁白字幕（旧） | v2 林晚·内心独白（画外音） | 实际出声 | 字幕时段 |
|---|---|---|---|---|
| u1 | 很短的一瞬——不到一秒——但林晚觉得那一秒被拉得很长。 | 很短的一瞬，不到一秒，可我觉得那一秒被拉得很长。 | 0.400–4.579s | 0.40–4.70s |
| u2 | 刚才那一眼让她有些不知所措——不是因为冷淡，而是因为太正常了。 | 刚才那一眼让我有些不知所措。不是冷淡，而是太正常了。 | 5.050–9.844s | 5.05–9.95s |
| u3 | 她咬了咬嘴唇，打开设计软件。 | 我咬了咬嘴唇，打开设计软件。 | 10.400–12.387s | 10.40–12.55s |

- 3 条都按 2026-12-25 晚新规写进 `units[].dialogues[]`：`speaker:"林晚"`、`kind:"inner"`；`subtitleTimings[].speaker:"林晚·内心独白"`。
- `units[].subtitle`、`subtitleTimings`、工作单 `prompt` 末尾的「画外音（林晚的内心独白…）」段同步更新；`negativePrompt` 追加「背景音乐、配乐、BGM」与闭唇口型压制。
- u2 原句 31 字，缩到 26 字（「不是冷淡，而是太正常了」），才能自然塞进 5s 单元；语义保留。u1 由 27 字缩到 24 字并改第一人称，u3 只换 她→我。
- 画面动作 / 服装 / 首帧 / raw clips 未改：画面仍为 v1 的「四目相对→工位」走路/坐下戏。

## 参考音色（克隆用）

- 参考音频：`assets/renders/ch8/by_segment/12月25日 (1).mp3`，2.952s，44.1 kHz stereo，mp3。
- 参考文本：`没有，就是……不太擅长这种集体活动。`（与 `data/workorders/ch7_seg09.json` 的 u2 林晚台词一致；参考音频 ASR 回读核对）。
- 声线：林晚（清透偏轻的年轻女声，标准普通话）。
- 引擎：`E:\Project\voicebox\qwen_webui\app.py`（:7862）里的本地 `Qwen3-TTS-12Hz-0.6B-Base`，CUDA / bfloat16 / sdpa，`generate_voice_clone` ICL（`non_streaming_mode=True`，默认采样参数）。
- 本次经 Gradio `/_tts` 生成（未固定 seed）；原始 raw、生成耗时在 `temp/ch8-seg03-inner/voice/gen_result.json`。
- 背景：为情感化先试过 IndexTTS-2，模型加载 372.8s 后第一条 5 秒候选仍未出（GPU/CPU 仍在推理），用户决定放弃；IndexTTS-2 已中止，Qwen3-TTS WebUI :7862 已恢复启用。没有 IndexTTS-2 试听成品。

## 合成与修剪

| unit | 文本字数 | raw 时长 | 生成耗时 | 首尾静音裁剪后干声 | 放置起点 |
|---|---|---|---|---|---|
| u1 | 24 | 4.240s | 105.40s（重载后首次，偏慢） | 4.179s（source 0.053–4.232s） | 0.400s |
| u2 | 26 | 4.960s | 20.67s | 4.794s（source 0.145–4.939s） | 5.050s |
| u3 | 14 | 2.160s | 9.25s | 1.987s（source 0.127–2.114s） | 10.400s |

- 干声：24 kHz mono，裁掉首尾 −45 dBFS 以下静音（两侧留 25ms 边），10ms 淡入淡出；放 `assets/renders/ch8/seg03/voice/u{1,2,3}_linwan_inner.wav`。

## 混音与重出

- 视频：从 `data/xl/ch8/seg03/concat.mp4`（无字幕基片）用新 ASS 重烧，`libx264 / crf20 / preset medium / 24fps / yuv420p / -t 15`；画面内容与 v1 相同（只重编码）。
- 音频：原片底噪按 **−4 dB** 压低保留；3 条独白各 `aresample=48000, highpass=f=70`，按各自 −45dBFS 修剪后响度对齐（u1 +4.5dB、u2 +8.7dB、u3 +3.4dB；u2 原始音量特别小，所以补得多）→ `pan=stereo` → `adelay=400 / 5050 / 10400 ms`；`amix=inputs=4:normalize=0:duration=first` → `alimiter=limit=0.84` → `volume=-0.5dB` → `atrim=0:15` → AAC 192 kbps / 48 kHz / stereo。
- 响度（ffmpeg ebur128，最终 mp4）：**−17.9 LUFS，真峰值 −1.3 dBTP**。
- 字幕：沿用原 ASS 样式（Microsoft YaHei 28、白字黑描边、底部居中、`\fad(120,120)`），3 条 Dialogue 文字与时间改按上表；PlayRes 854×480。

## 验声 / 验字幕

- faster-whisper small（zh，CPU）回读 v2 成片：`很短的一瞬 不到一秒可我觉得那一秒被拉得很长刚才那一言让我有些不知所措不是冷淡而是太正常了我咬了咬嘴唇打开设计软件`。
  - 3 句内容全部命中；仅同音字：那一言→那一眼（ASR 不带标点）。
- 抽帧（1.5 / 6.5 / 11.0s）确认新字幕三条都在画面里、文字正确：`_preview_u1/u2/u3.png`。
- 画面沿用 v1，未按新规重生成，口型静止程度沿用 v1（未做逐帧人工听校）。
- 校验：`validate-workorder.mjs` 通过；`verify-workorder.mjs` 通过（0 警告）。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- `params.audioPolicy` 仍为 `subtitle-only`（v1 生成时的事实）；本次后期补录用工作单 `voicePatch` 和 `checks[]` 的 `xl-dialogue-voice-post` / `xl-stitch`（rework）记录。
- 旧的 v1 成片、ASS、工作单、beats/prompts 原文都在 `data/xl/ch8/seg03/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.68× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 2.6× → rms 0.0075 |
| u3 | HPSS-P-only+amb | 0.75× → rms 0.00343 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,542,977 B；sha256 `a8034f5567900225f3a89ab320644a24c6bc000b8414f97888579f4b14fd0f0e`（改前 `5834efb16e29510c22951cfea5073b8fc831cd233d80795ac0b4baed2874d3f6`）。
- 响度：-17.8 LUFS / 真峰值 -1.5 dBTP。
- ASR：`很短的一瞬不到一秒可我觉得那一秒被拉得很长刚才那一言让我有些不知所措不是冷淡而是太正常了我咬了咬嘴唇打开设计软件`。
- 备份：`data/xl/ch8/seg03/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
