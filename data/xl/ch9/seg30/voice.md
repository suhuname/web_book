# ch9_seg30 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg30。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg30/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg30_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg30_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg30/_backup_v1/ch9_seg30_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg30/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg30_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg30/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,483,411 B。
- SHA256（v2 成片）：`62a017037192e41a312f38f46f8940faf2aad820bd7aea1fb3aa00730e50094f`；v1 成片：`cdf307c88f2f64a96a9da0a01129b6814a5b86328e7a304556065034d373c4c4`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 手机亮了一下。是顾深的消息： | 我手机亮了，是顾深的消息： |
| u3 | 林晚抬头看向窗外——顾深办公室的灯也亮着。 ／ 隔着玻璃，她能看到他站在窗边的轮廓。 | 我抬头看窗外，他办公室的灯也亮着，窗边有他的轮廓。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我手机亮了，是顾深的消息： | 0.35–2.69s |
| u1 | 顾深（消息） | 还没走？ | 3.34–4.75s |
| u2 | 林晚（消息） | 你怎么知道？ | 5.35–7.30s |
| u2 | 顾深（消息） | 办公室灯还亮着。 | 7.48–9.75s |
| u3 | 林晚·内心独白 | 我抬头看窗外，他办公室的灯也亮着，窗边有他的轮廓。 | 10.35–14.71s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 13 | 2.24s | 13.41s | 2.215s（0.0–2.215s，-23.2 LUFS） | 0.35s | 2.56s | 1.7dB |
| u3 | 25 | 4.24s | 20.4s | 4.226s（0.0–4.226s，-24.8 LUFS） | 10.35s | 14.58s | 3.3dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=3.5dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -1.5 dBTP**。
- 画面：从 `data/xl/ch9/seg30/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我手机亮了是顾身的消息我抬头看窗外他办公室的灯也亮着窗边有他的轮廓`。
- 抽帧预览：`ch9_seg30_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg30/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.6 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 1.96× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 2.12× → rms 0.0075 |
| u3 | HPSS-P-only+amb | 2.29× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,483,537 B；sha256 `90e2f547deb578927406cd4e5f13232a4aeb642fa60afa01b81ca6cd93d14cac`（改前 `62a017037192e41a312f38f46f8940faf2aad820bd7aea1fb3aa00730e50094f`）。
- 响度：-17.8 LUFS / 真峰值 -2.8 dBTP。
- ASR：`我手机亮了是顾身的消息我抬头看窗外他办公室的灯也亮着窗边有他的轮廓`。
- 备份：`data/xl/ch9/seg30/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 2 条）；②重录 0 条独白干声（无）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg30_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u1': 1.7, 'u3': 3.3}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.6 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,485,119 B；sha256 `a7141587edb66fba0c5ed0068f34a4e6741290cffbb7edec3ea16fc2512925a2`（v3 `90e2f547deb578927406cd4e5f13232a4aeb642fa60afa01b81ca6cd93d14cac`）。
- 响度：-17.8 LUFS / 真峰值 -2.8 dBTP。
- 备份：`data/xl/ch9/seg30/_backup_v3/`（v3 成片 `ch9_seg30_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
