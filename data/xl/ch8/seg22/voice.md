# ch8_seg22 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第八章剩下片段也改下」（已做 seg01–seg04，本轮做 seg05–seg25）。
> 只做 ch8_seg22。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch8/seg22/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg22_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg22_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg22/_backup_v1/ch8_seg22_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch8/seg22/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg22_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch8/seg22/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch8-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,588,668 B。
- SHA256（v2 成片）：`01c878e41ee5c18e5e01f67d126afb87b9085cf3528af715c33d93339b5a25d4`；v1 成片：`fda24f587e0f72faece44bfc4b85aa22d69985cdef0313eefff9323ca5468e9e`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u2 | 顾深没有说话。他沉默了很久，久到林晚以为他不打算回答了。 | 顾深没有说话，沉默了很久，久到我以为他不打算回答了。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚 | 我今天听到你和周明的对话了。 | 0.60–4.00s |
| u1 | 林晚 | 我在担心你。 | 4.20–4.95s |
| u2 | 林晚·内心独白 | 顾深没有说话，沉默了很久，久到我以为他不打算回答了。 | 5.20–9.99s |
| u3 | 顾深 | 不用担心我。 | 10.40–12.00s |
| u3 | 顾深 | 但——谢谢你。 | 12.20–14.20s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u2 | 26 | 4.8s | 24.21s | 4.767s（0.0–4.767s，-23.6 LUFS） | 5.2s | 9.97s | 2.1dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=2:normalize=0:duration=first,volume=2.7dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8_seg02–04 v2 一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -3.4 dBTP**。
- 画面：从 `data/xl/ch8/seg22/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我今天聽到你和周明的對話了我在擔心你顧山沒有說話沉默了很久久到我以為他不打算回答了不用擔心我但謝謝你`。
- 抽帧预览：`ch8_seg22_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch8/seg22/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.9 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.05392（原 0.05495） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.00544（原 0.0227） |
| u3 | demucs-vocals+amb | 对白干声 rms 0.05055（原 0.05885） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,589,029 B；sha256 `59626ea95389a848fd22356cbcf4da56ed1d60739422395d4fb8190ab55db3e9`（改前 `01c878e41ee5c18e5e01f67d126afb87b9085cf3528af715c33d93339b5a25d4`）。
- 响度：-17.8 LUFS / 真峰值 -5.0 dBTP。
- ASR：`我今天听到你和周铭的对话了我再担心你顾珊没有说话沉默了很久久到我以为她不打算回答了不用担心我但谢谢你`。
- 备份：`data/xl/ch8/seg22/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
