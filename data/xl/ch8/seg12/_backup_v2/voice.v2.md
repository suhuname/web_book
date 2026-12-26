# ch8_seg12 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第八章剩下片段也改下」（已做 seg01–seg04，本轮做 seg05–seg25）。
> 只做 ch8_seg12。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch8/seg12/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg12_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg12_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg12/_backup_v1/ch8_seg12_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch8/seg12/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg12_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch8/seg12/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch8-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,465,925 B。
- SHA256（v2 成片）：`34f79bc999af1bfc569bdf3f5acb218d8eddd2824a37e9535bc5a87f47acaadb`；v1 成片：`f1bfbd207207957ad9f98c4be4b53dd1f7140115295b8a1f881138f7f5a9f6c3`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 下午四点多，林晚拿着修改后的色彩方案，站在了顾深办公室门口。 | 四点多了，我拿着改好的色彩方案，站在顾深办公室门口。 |
| u2 | 透过门缝，她看到顾深靠在椅背上——睡着了。 | 透过门缝，我看见顾深靠在椅背上——睡着了。 |
| u3 | 他昨晚又加班了。 | 我猜，他昨晚又加班了。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 四点多了，我拿着改好的色彩方案，站在顾深办公室门口。 | 0.60–4.85s |
| u2 | 林晚·内心独白 | 透过门缝，我看见顾深靠在椅背上——睡着了。 | 5.74–9.99s |
| u3 | 林晚·内心独白 | 我猜，他昨晚又加班了。 | 10.40–12.16s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 26 | 4.64s | 23.84s | 4.117s（0.472–4.589s，-22.5 LUFS） | 0.6s | 4.72s | 1.0dB |
| u2 | 21 | 4.24s | 20.93s | 4.229s（0.006–4.235s，-23.3 LUFS） | 5.74s | 9.97s | 1.8dB |
| u3 | 11 | 1.68s | 7.78s | 1.631s（0.0–1.631s，-28.3 LUFS） | 10.4s | 12.03s | 6.8dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=4:normalize=0:duration=first,volume=2.1dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8_seg02–04 v2 一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -1.6 dBTP**。
- 画面：从 `data/xl/ch8/seg12/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`四点多了我拿着改好的色彩方案站在顾身办公室门口透过门缝我看见顾身靠在椅背上睡着了我猜他昨晚又加班了`。
- 抽帧预览：`ch8_seg12_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch8/seg12/_backup_v1/`。
