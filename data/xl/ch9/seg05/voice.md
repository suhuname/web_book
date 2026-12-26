# ch9_seg05 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg05。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg05/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg05_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg05_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg05/_backup_v1/ch9_seg05_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg05/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg05_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg05/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,471,599 B。
- SHA256（v2 成片）：`5b5f5c0ce321e2c6b81599893465411a27166e694281c28b0f69eaa6b0d14a46`；v1 成片：`39f0365b1ed7d21a9f64edc7e7ee3156410635659d6553fcf511f9d48525eb29`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 程昱在顾深的办公室里待了将近一个小时。 | 我留意到，程昱在顾深办公室待了将近一个小时。 |
| u2 | 他走后，顾深的脸色不太好看。林晚去茶水间接水的时候， | 他走后，顾深的脸色不太好看。我去茶水间接水时， |
| u3 | 正好看到顾深站在窗边，眉头紧锁。 | 我见顾深在窗边皱眉。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我留意到，程昱在顾深办公室待了将近一个小时。 | 0.35–4.14s |
| u2 | 林晚·内心独白 | 他走后，顾深的脸色不太好看。我去茶水间接水时， | 5.35–9.80s |
| u3 | 林晚·内心独白 | 我见顾深在窗边皱眉。 | 10.05–12.06s |
| u3 | 林晚 | 顾深？ | 13.48–14.75s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 22 | 3.68s | 15.57s | 3.66s（0.02–3.68s，-24.0 LUFS） | 0.35s | 4.01s | 2.5dB |
| u2 | 23 | 4.32s | 17.91s | 4.32s（0.0–4.32s，-25.6 LUFS） | 5.35s | 9.67s | 4.1dB |
| u3 | 10 | 1.92s | 13.07s | 1.875s（0.038–1.913s，-20.0 LUFS） | 10.05s | 11.93s | -1.5dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=4:normalize=0:duration=first,volume=1.6dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -3.2 dBTP**。
- 画面：从 `data/xl/ch9/seg05/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我留意到承玉在顾身办公室待了将近一个小时她走后顾身的脸色不太好看我去查水见解水石我见顾身在窗边皱眉顾身`。
- 抽帧预览：`ch9_seg05_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg05/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.72× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 2.05× → rms 0.0075 |
| u3 | demucs-vocals+amb | 对白干声 rms 0.03776（原 0.05191） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,473,354 B；sha256 `6d587e198ae982fff5ff2ceced734cf260ffa648ba2ac3fab5d5dc893aff89e4`（改前 `5b5f5c0ce321e2c6b81599893465411a27166e694281c28b0f69eaa6b0d14a46`）。
- 响度：-17.8 LUFS / 真峰值 -4.4 dBTP。
- ASR：`我留意到承玉在顾身办公室待了将近一个小时她走后顾身的脸色不太好看我去查水见解水石我见顾身在窗边皱眉顾孙`。
- 备份：`data/xl/ch9/seg05/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 3 条）；②重录 0 条独白干声（无）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg05_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u1': 2.5, 'u2': 4.1, 'u3': -1.5}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.1 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,475,982 B；sha256 `30488b13d5c55c37cb65bd38eac281191a74cfecbb555489694843aca6544aa7`（v3 `6d587e198ae982fff5ff2ceced734cf260ffa648ba2ac3fab5d5dc893aff89e4`）。
- 响度：-17.8 LUFS / 真峰值 -4.4 dBTP。
- 备份：`data/xl/ch9/seg05/_backup_v3/`（v3 成片 `ch9_seg05_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
