# ch7_seg02 台词与声线（后期补录人声）

> 2026-12-25 用户反馈：原成片有台词字幕但人物没有声音，只补人物说话的声音。
> 原生成阶段是 `subtitle-only`（HappyWan Lite 没出原生对白）。本次是**后期补录**：不重跑视频模型、不改画面、不改字幕、不改台词，只把两条对白混进原声轨。

## 结果与文件

| 用途 | 路径 |
|---|---|
| 成片（已替换，原路径） | `assets/renders/ch7/ch7_seg02_15s.mp4` |
| 同内容副本 | `assets/renders/ch7/ch7_seg02_15s_voiced.mp4` |
| 补录前人声前的备份 | `assets/renders/ch7/seg02/ch7_seg02_15s_subtitle_only.mp4` |
| 林晚台词干声（24k mono） | `assets/renders/ch7/seg02/voice/u1_linwan.wav` |
| 顾深台词干声（24k mono） | `assets/renders/ch7/seg02/voice/u2_gushen.wav` |
| 后期补录说明（本文件） | `data/xl/ch7/seg02/voice.md` |

费用：**$0**（本机 Qwen3-TTS 0.6B Base 推理，无付费 API）。

## 声线卡（后期克隆）

| speaker | voiceId | 参考音色 | 音色 | 音高（实测 f0 中位） | 口音 | 基准语速 | 基准音量 |
|---|---|---|---|---|---|---|---|
| 林晚 | tts-clone-seg03-linwan | ch7_seg03 成片里林晚的原声（“不是天天，就是顺路——”；抽 5.30–7.75s） | 清透偏轻的年轻女声 | 中高（≈211 Hz） | 普通话 | 中慢（成片 atempo 0.93） | 偏小 |
| 顾深 | tts-clone-v12-low | IndexTTS2 示例音色 `voice_12.wav` | 低沉克制的成熟男声 | 低（≈111 Hz） | 普通话 | 中慢 | 中等 |

## 逐 unit 台词 / 时间

| unit | 说话人 | 台词（逐字，未改） | 字幕时段 | 成片人声实际起止 | 处理 |
|---|---|---|---|---|---|
| u1 | 林晚 | 你怎么知道我的口味？ | 2.80–4.80s | 约 3.15–4.73s | 参考克隆；atempo 0.93 后对到她的口型起伏（画面张嘴约 3.1–4.8s） |
| u2 | 顾深 | 面试那天你拿着的咖啡杯上写着订单标签。 | 5.40–9.80s | 约 5.42–9.58s | 参考克隆；低沉男声，背对镜头不可见口型，按字幕时段落点 |
| u3 | — | 无台词 | — | — | 不补人声、不造旁白 |

## 合成参数（可复现）

- 引擎：`E:\Project\voicebox` 的 Qwen3-TTS `Qwen3-TTS-12Hz-0.6B-Base`（本地 snapshot，CUDA / bfloat16，24 kHz 输出）。
- 方法：`generate_voice_clone`，ICL（`x_vector_only_mode=False`），`non_streaming_mode=True`。
- u1（林晚）：参考 `temp/voice/refs/seg03_lin_trim.wav`（从 `ch7_seg03_15s.mp4` 的 5.30s 起抽 2.45s），ref_text `不是天天，就是顺路——`，seed 1234 → 1.52s。
- u2（顾深）：参考 `E:\Project\index-tts\examples\voice_12.wav`，ref_text `我遇到了不计其数的`，seed 2024 → 4.40s。
- 候选与试听 WAV 都在 `temp/voice/`；正式干声已复制到 `assets/renders/ch7/seg02/voice/`。

## 混音

- 原片底噪：保留并按 **−4 dB** 压低，不换原声轨素材。
- 林晚：`highpass=f=70` → `atempo=0.93` → `volume=+3.8dB` → `adelay=3120ms`。
- 顾深：`highpass=f=60` → `volume=+9.8dB` → `alimiter=limit=0.84` → `adelay=5220ms`。
- 三路 `amix=inputs=3:normalize=0:duration=first` → 成品 `alimiter=limit=0.84` → `atrim=15.000s`；AAC 192 kbps / 48 kHz / stereo。
- 视频：`-c:v copy`，视频流 MD5 `0f999951b26c98d23faffb35957773c4`，与补录前完全一致；15.000s / 854×480 / 24fps / 360 帧。

## 验声证据（2026-12-25）

- 成片 ASR：faster-whisper small（zh，CPU）→ `你怎么知道我的口味面试那天你拿着的咖啡杯上写着订单标签`。两条台词**逐字对上**（ASR 输出不带标点），没有人声抢话。
- 音色说话人：u1 音高 ≈211 Hz（女声）、u2 ≈111 Hz（男声），与声线卡相符；两句之间不重叠。
- 字幕/口型：u1 人声 3.15–4.73s 落在字幕 2.80–4.80s 内并与口型同步；u2 人声 5.42–9.58s 落在字幕 5.40–9.80s 内；u3 无台词无人声。
- 响度（ffmpeg loudnorm）：成片整体 **−18.89 LUFS** / 真峰值 **−1.45 dBTP**；u1 段 ≈−18.39 LUFS、u2 段 ≈−18.01 LUFS；首尾底噪段 ≈−36/−37 LUFS。
- 文件：ffprobe 视频 15.000s（360 帧）＋音频 15.000s（48k 立体声 AAC）。替换前后 SHA256 已留档：原片 `8EF02B99…07B09D7`，带人声 `5C0C4390…A775F7DA`。

## 边界与不改动项

- 没重跑 HappyWan、没改首帧/视频/字幕/台词/段落切分，也没补旁白或额外音效。
- 原工作单 `params.audioPolicy` 保留 `subtitle-only`（生成时的事实）；后期补录记在工作单新增的 `voicePatch` 字段与 `checks[]` 的 `xl-dialogue-voice-post` 记录。
- `xl-dialogue-voice` 的 native 流程（prompt 加对白、`generateAudio=true`、`check-voice.mjs`）不适用于本次后期补录，本次以成片 ASR 验声为准。
