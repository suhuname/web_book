# ch9_seg13 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg13。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg13/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg13_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg13_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg13/_backup_v1/ch9_seg13_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg13/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg13_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg13/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,481,091 B。
- SHA256（v2 成片）：`f901d23c55b6cb0699693cfb430e701029b2c92f97af9faf4788dcd4687e0e47`；v1 成片：`9fe24575bb33316efe0e13a386ed922a5be53aa848265209cfab3fda049b6ef6`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 她打开自己的文件，开始讲。 | 我打开自己的文件，开始讲。 |
| u2 | 声音有些发紧，但她努力让自己的逻辑保持清晰： | 我声音发紧。 |
| u3 | 主色调的选取逻辑、辅助色的搭配思路、色彩与城市意象的对应关系…… | 我讲了主色调、辅助色的搭配和城市意象的对应…… |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我打开自己的文件，开始讲。 | 0.30–2.90s |
| u2 | 林晚·内心独白 | 我声音发紧。 | 5.35–6.44s |
| u3 | 字幕 | 我讲了主色调、辅助色的搭配和城市意象的对应…… | 10.35–14.75s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 13 | 2.48s | 12.13s | 2.467s（0.0–2.467s，-23.2 LUFS） | 0.3s | 2.77s | 1.7dB |
| u2 | 6 | 0.96s | 4.47s | 0.96s（0.0–0.96s，-22.3 LUFS） | 5.35s | 6.31s | 0.8dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=1.6dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.9 LUFS，真峰值 -3.2 dBTP**。
- 画面：从 `data/xl/ch9/seg13/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 未配音的旁白（本 unit 原音轨无空档）

- u3 原文「主色调的选取逻辑、辅助色的搭配思路、色彩与城市意象的对应关系……」→ 文本改「我讲了主色调、辅助色的搭配和城市意象的对应……」；该 unit 原音轨（对白/人声）已占满，按 ASR 词时标找不到足够长的空档，为避免盖住原人物语音只保留字幕、不补录 TTS。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我打开自己的文件开始讲关于这次项目的风险评估我声音发紧我们需要重新评估这个项目的可行性大家可以看到这个配色方案采用了暖色调与冷色调的对比营造出一种既温性又现代的视觉感`。
- 抽帧预览：`ch9_seg13_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg13/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.6 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.04895（原 0.04963） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.05619（原 0.05646） |
| u3 | demucs-vocals+amb | 对白干声 rms 0.07938（原 0.07944） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,480,215 B；sha256 `983206b848501befc333516c10d4d654f56dc74d36b00a7b81ff52ff0decb6c9`（改前 `f901d23c55b6cb0699693cfb430e701029b2c92f97af9faf4788dcd4687e0e47`）。
- 响度：-17.9 LUFS / 真峰值 -4.1 dBTP。
- ASR：`我打开自己的文件开始讲关于这次项目的风险评估我声音发紧我们需要重新评估这个项目的可行性大家可以看到这个配色方案采用了暖色调与冷色调的对比营造出一种既温性又现代的视觉感`。
- 备份：`data/xl/ch9/seg13/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 3 条）；②重录 0 条独白干声（无）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg13_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u1': 1.7, 'u2': 0.8}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.6 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,484,027 B；sha256 `d040fca81813ace3b21d1e10f57512e30d403f9b788f34484ba13a1b32ef2516`（v3 `983206b848501befc333516c10d4d654f56dc74d36b00a7b81ff52ff0decb6c9`）。
- 响度：-17.9 LUFS / 真峰值 -4.1 dBTP。
- 备份：`data/xl/ch9/seg13/_backup_v3/`（v3 成片 `ch9_seg13_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
