# ch9_seg02 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg02。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg02/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg02_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg02_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg02/_backup_v1/ch9_seg02_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg02/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg02_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg02/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,645,056 B。
- SHA256（v2 成片）：`cc108df8fcde47f78dc9a42b2b93bdff284d277b6af94afb0ffb97a3c4f85d80`；v1 成片：`d9b4752685f3bd58bdaeb62f5cb35414db70016a029996b11198c7c4a6acee0d`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 像是戴着一张精致的面具。 | 我看那笑容，像戴着面具。 |
| u3 | "久仰大名"这四个字让林晚觉得有些奇怪。 | 我听着不对劲。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 字幕 | 我看那笑容，像戴着面具。 | 0.35–2.67s |
| u1 | 周明 | 林晚，这位是程昱，程总。 | 2.85–4.75s |
| u2 | 周明 | IDEA大奖的评委之一，也是顾总的大学同学。 | 5.35–9.75s |
| u3 | 程昱 | 你好，林小姐。久仰大名。 | 10.35–11.81s |
| u3 | 林晚·内心独白 | 我听着不对劲。 | 12.95–13.94s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u3 | 7 | 0.88s | 4.0s | 0.856s（0.009–0.865s，-21.7 LUFS） | 12.95s | 13.81s | 0.2dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=2:normalize=0:duration=first,volume=1.7dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -3.0 dBTP**。
- 画面：从 `data/xl/ch9/seg02/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 未配音的旁白（本 unit 原音轨无空档）

- u1 原文「像是戴着一张精致的面具。」→ 文本改「我看那笑容，像戴着面具。」；该 unit 原音轨（对白/人声）已占满，按 ASR 词时标找不到足够长的空档，为避免盖住原人物语音只保留字幕、不补录 TTS。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`林婉这位是程玉程总埃爹大奖的评委之一也是顾总的大学同学您好 林小姐我听着不对劲久仰大名`。
- 抽帧预览：`ch9_seg02_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg02/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.2 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.06203（原 0.06799） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.07251（原 0.07277） |
| u3 | demucs-vocals+amb | 对白干声 rms 0.05633（原 0.05647） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,645,145 B；sha256 `6d63881e8a01173fee3550ddcfc66e683a512200e84ddf98f460f3df6d28e92c`（改前 `cc108df8fcde47f78dc9a42b2b93bdff284d277b6af94afb0ffb97a3c4f85d80`）。
- 响度：-17.8 LUFS / 真峰值 -3.3 dBTP。
- ASR：`林婉这位是程玉程总埃爹大奖的评委之一也是顾总的大学同学您好 林小姐我听着不对劲久仰大名`。
- 备份：`data/xl/ch9/seg02/_backup_v2/`（改前副本）。


## v4（2026-12-26 02:46 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 2 条）；②重录 0 条独白干声（无）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg02_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u3': 0.2}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.2 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,647,030 B；sha256 `88dd5643d62917197250823eaf4a6cffecd2b003ed699392cc8c9bf66b4d4bd4`（v3 `6d63881e8a01173fee3550ddcfc66e683a512200e84ddf98f460f3df6d28e92c`）。
- 响度：-17.8 LUFS / 真峰值 -3.3 dBTP。
- 备份：`data/xl/ch9/seg02/_backup_v3/`（v3 成片 `ch9_seg02_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
