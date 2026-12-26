# ch8_seg17 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第八章剩下片段也改下」（已做 seg01–seg04，本轮做 seg05–seg25）。
> 只做 ch8_seg17。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch8/seg17/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg17_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg17_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg17/_backup_v1/ch8_seg17_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch8/seg17/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg17_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch8/seg17/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch8-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,731,100 B。
- SHA256（v2 成片）：`a945cc5967b48d98baaef68c0fc46c519bebd351e0433dadd39a1647a0f7c71e`；v1 成片：`593eaf7f10efb60ee0d1c02b2fb66aeac63fbd117acf55d13b4f76ca95a07ca7`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 那天傍晚，他们坐在办公室里，把色彩方案从头到尾过了一遍。 | 我们过了一遍方案。 |
| u2 | 等他们终于把方案敲定时，已经快七点了。 | 等我们把方案敲定，已经快七点了。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我们过了一遍方案。 | 3.56–4.81s |
| u2 | 林晚·内心独白 | 等我们把方案敲定，已经快七点了。 | 5.60–8.05s |
| u3 | 顾深 | 走吧，请你吃饭。 | 10.10–11.50s |
| u3 | 林晚 | 算是补偿今天早上的咖啡？ | 11.60–13.30s |
| u3 | 顾深 | 算。 | 13.50–14.40s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 9 | 1.12s | 5.23s | 1.118s（0.002–1.12s，-22.3 LUFS） | 3.56s | 4.68s | 0.8dB |
| u2 | 16 | 2.32s | 10.87s | 2.32s（0.0–2.32s，-24.5 LUFS） | 5.6s | 7.92s | 3.0dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=1.7dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8_seg02–04 v2 一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -1.5 dBTP**。
- 画面：从 `data/xl/ch8/seg17/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我觉得这个颜色更符合我们这次的定位我们过了一遍方案等我们把方案敲定已经快七点了走吧 请你吃饭算是补偿今天早上的咖啡算`。
- 抽帧预览：`ch8_seg17_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch8/seg17/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 0.7 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.06003（原 0.06459） |
| u2 | HPSS-P-only+amb | 2.01× → rms 0.0075 |
| u3 | demucs-vocals+amb | 对白干声 rms 0.09049（原 0.09455） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,733,251 B；sha256 `13cbd79e2896a76092c1b5bf3c357e0632373a5e6aa8c7f727b6fa28699e400e`（改前 `a945cc5967b48d98baaef68c0fc46c519bebd351e0433dadd39a1647a0f7c71e`）。
- 响度：-17.8 LUFS / 真峰值 -2.4 dBTP。
- ASR：`我觉得这个颜色更符合我们这次的定位我们过了一遍方案等我们把方案敲定已经快七点了走吧 请你吃饭算是补偿今天早上的咖啡算`。
- 备份：`data/xl/ch8/seg17/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
