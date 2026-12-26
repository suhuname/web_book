# ch8_seg06 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第八章剩下片段也改下」（已做 seg01–seg04，本轮做 seg05–seg25）。
> 只做 ch8_seg06。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch8/seg06/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg06_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg06_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg06/_backup_v1/ch8_seg06_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch8/seg06/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg06_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch8/seg06/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch8-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,647,487 B。
- SHA256（v2 成片）：`0724f2b675aaebfb5ffe1736e594988f1a09a29c61933fff0aee366a0d459444`；v1 成片：`3beedc55463200eea3e0cc01df6cfadbdf7fc8db7d0251c494c0b78455ff2601`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u3 | 她没有再听下去。 ／ 但她心里的疑问像被点燃的引信，一路蔓延。 | 我没有再听下去。心里的疑问却被点燃，一路蔓延。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 周明 | 那件事都过去两年了。 | 0.80–2.50s |
| u1 | 周明 | 他就不能放下吗？ | 2.70–4.30s |
| u2 | 顾深 | 对他来说，没有过去。 | 7.20–9.40s |
| u3 | 林晚·内心独白 | 我没有再听下去。心里的疑问却被点燃，一路蔓延。 | 10.20–14.52s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u3 | 23 | 4.24s | 27.52s | 4.194s（0.0–4.194s，-21.9 LUFS） | 10.2s | 14.39s | 0.4dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=2:normalize=0:duration=first,volume=1.3dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8_seg02–04 v2 一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.9 LUFS，真峰值 -4.3 dBTP**。
- 画面：从 `data/xl/ch8/seg06/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`那件事都过去两年了她就不能放下吗对她来说没有过去我没有再听下去心里的疑问却被点燃一路蔓延`。
- 抽帧预览：`ch8_seg06_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch8/seg06/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.2 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.06266（原 0.06301） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.0522（原 0.05307） |
| u3 | HPSS-P-only+amb | 0.89× → rms 0.00534 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,649,898 B；sha256 `e7f7ddce52a92eb508c647635d617a748aab03e647fb20b5f5e7baab750ef932`（改前 `0724f2b675aaebfb5ffe1736e594988f1a09a29c61933fff0aee366a0d459444`）。
- 响度：-17.8 LUFS / 真峰值 -4.5 dBTP。
- ASR：`那件事都过去两年了她就不能放下吗对她来说没有过去我没有再听下去心里的疑问却被点燃一路蔓延`。
- 备份：`data/xl/ch8/seg06/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
