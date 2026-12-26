# ch8_seg21 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第八章剩下片段也改下」（已做 seg01–seg04，本轮做 seg05–seg25）。
> 只做 ch8_seg21。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch8/seg21/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch8/ch8_seg21_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch8/ch8_seg21_15s.ass` |
| v1 成片备份 | `data/xl/ch8/seg21/_backup_v1/ch8_seg21_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch8/seg21/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch8/ch8_seg21_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch8/seg21/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch8/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch8-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,888,172 B。
- SHA256（v2 成片）：`245c4f94a53a1f888ff7a8e2b7ea829123bce929f1900c17af50c5e3e9cb19b3`；v1 成片：`df6763de39e552c67f76ec8b32d108fa58a6f368c2be7bdcfb71b85015574ad5`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 那晚，顾深的车里放着很轻的音乐。 ／ 林晚靠在副驾驶座上，看着窗外流动的街景 | 车里放着很轻的音乐，我靠着副驾看窗外的街景。 |
| u3 | 顾深的表情微微变了，但他没有打断她。 | 顾深的表情微微变了，但他没有打断我。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 车里放着很轻的音乐，我靠着副驾看窗外的街景。 | 0.50–4.44s |
| u2 | 林晚 | 顾深。 | 6.60–7.50s |
| u2 | 顾深 | 嗯？ | 7.70–8.20s |
| u2 | 林晚 | 程昱…… | 8.50–9.60s |
| u3 | 林晚·内心独白 | 顾深的表情微微变了，但他没有打断我。 | 10.50–13.51s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 22 | 3.84s | 16.72s | 3.813s（0.0–3.813s，-24.4 LUFS） | 0.5s | 4.31s | 2.9dB |
| u3 | 18 | 2.88s | 15.11s | 2.877s（0.0–2.877s，-22.0 LUFS） | 10.5s | 13.38s | 0.5dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=1.7dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8_seg02–04 v2 一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -4.0 dBTP**。
- 画面：从 `data/xl/ch8/seg21/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`车里放着很轻的音乐我靠着副驾看窗外的阶级顾珊承玉顾珊的表情微微变了但她没有打断我`。
- 抽帧预览：`ch8_seg21_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch8/seg21/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:08:54.000Z，用户「把第八章的其他片段都去掉背景音」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.4 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 3.34× → rms 0.0075 |
| u2 | demucs-vocals+amb | 对白干声 rms 0.04511（原 0.04805） |
| u3 | HPSS-P-only+amb | 1.57× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,887,072 B；sha256 `368e981af2a680767d5d1a4b9917b4497ac95ee004842de6a1f4eeda5b5706ae`（改前 `245c4f94a53a1f888ff7a8e2b7ea829123bce929f1900c17af50c5e3e9cb19b3`）。
- 响度：-17.8 LUFS / 真峰值 -4.5 dBTP。
- ASR：`车里放着很轻的音乐我靠着副驾看窗外的阶级顾珊承玉顾珊的表情威威变了但她没有打断我`。
- 备份：`data/xl/ch8/seg21/_backup_v2/`（成片/ASS/工作单/voice/verify 改前副本）。
