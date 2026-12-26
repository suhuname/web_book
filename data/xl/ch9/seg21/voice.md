# ch9_seg21 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg21。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg21/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg21_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg21_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg21/_backup_v1/ch9_seg21_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg21/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg21_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg21/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,435,469 B。
- SHA256（v2 成片）：`3f9385995b03e2b3ee5725abf046bb95fd3e317ea45e07261f08c8ea217bda65`；v1 成片：`85f1b37d6aec0ef0d5fc4b6716646519f0db07e70f6ff3dbd9aa8009e17ea1e9`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 她没想到——第一个站出来为她说话的，居然是沈瑶。 | 我没想到，第一个站出来替我说话的，居然是沈瑶。 |
| u2 | 是那个从她入职第一天就没有给过她好脸色的沈瑶。 | 是那个从我入职第一天起，就没给过我好脸色的沈瑶。 |
| u3 | 顾深的声音打破了沉默。 | 我听见顾深的声音，打破了沉默。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我没想到，第一个站出来替我说话的，居然是沈瑶。 | 0.35–4.95s |
| u2 | 林晚·内心独白 | 是那个从我入职第一天起，就没给过我好脸色的沈瑶。 | 5.35–9.95s |
| u3 | 顾深 | 还有谁有疑问吗？ | 10.35–12.09s |
| u3 | 字幕 | 我听见顾深的声音，打破了沉默。 | 12.27–14.75s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 23 | 4.56s | 22.38s | 4.523s（0.0–4.523s，-23.7 LUFS） | 0.35s | 4.87s | 2.2dB |
| u2 | 24 | 4.56s | 21.3s | 4.558s（0.002–4.56s，-22.7 LUFS） | 5.35s | 9.91s | 1.2dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=1.3dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -4.0 dBTP**。
- 画面：从 `data/xl/ch9/seg21/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 未配音的旁白（本 unit 原音轨无空档）

- u3 原文「顾深的声音打破了沉默。」→ 文本改「我听见顾深的声音，打破了沉默。」；该 unit 原音轨（对白/人声）已占满，按 ASR 词时标找不到足够长的空档，为避免盖住原人物语音只保留字幕、不补录 TTS。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我没想到第一个站出来替我说话的居然是沈耀是那个从我入职第一天起就没给过我好脸色的沈耀还有谁有疑问吗`。
- 抽帧预览：`ch9_seg21_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg21/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.56× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 2.54× → rms 0.0075 |
| u3 | demucs-vocals+amb | 对白干声 rms 0.04486（原 0.04604） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,443,574 B；sha256 `0810fee58f8b4d9b0935c3149f38a43d95533539aae167c103fbf99b089eaff5`（改前 `3f9385995b03e2b3ee5725abf046bb95fd3e317ea45e07261f08c8ea217bda65`）。
- 响度：-17.8 LUFS / 真峰值 -4.1 dBTP。
- ASR：`我没想到第一个站出来替我说话的居然是沈姚是那个从我入职第一天起就没给过我好脸色的沈姚还有谁有疑问吗`。
- 备份：`data/xl/ch9/seg21/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 3 条）；②重录 1 条独白干声（u2）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 重录的独白（Qwen3-TTS 多候选 + CAM++ 说话人相似度择优）

| unit | 文本 | 旧 sim_ref | 新 sim_ref | 新 sim_v1mean | 选中候选 | fit | 干声时长 | 放置起点 | 字幕时段 |
|---|---|---|---|---|---|---|---|---|---|
| u2 | 是那个从我入职第一天起，就没给过我好脸色的沈瑶。 | 0.211 | 0.69 | 0.62 | 1 | 6/6 | 4.558s → 4.218s | 5.35s → 5.35s | 9.95s → 9.7s |

- 候选池：同一参考音（`assets/renders/ch9/by_segment/12月25日 (1).mp3`，ref_text `没有，就是……不太擅长这种集体活动。`）默认采样（temperature 0.9/top_k 50/top_p 1.0，ICL 模式）每条重生成 6–14 个候选，只保留修剪后时长能落进该 unit 空档的候选。
- 打分：CAM++（`E:/Project/index-tts/checkpoints/hf_cache/campplus_cn_common.bin`，80 维 fbank → 192 维 embed）对参考音（sim_ref）与 5 条 ch9 原声林晚对白（sim_v1mean/max）的余弦相似度；按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优。
- 旧 14 条与其余 62 条对照：旧选中 14 条 mean sim_ref 0.365 / 其余 62 条 0.596（CAM++），重录后见上表。
- 修剪：−45 dBFS 首尾静音、±25 ms 边、10 ms 淡入淡出，24k mono PCM16（同 v2）。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg21_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u1': 2.2, 'u2': 2.5}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.2 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,441,475 B；sha256 `e828a8ae1b4bd0ecb3b0d61099f9814931c6a07c030edb8b51d43cc9163ece1d`（v3 `0810fee58f8b4d9b0935c3149f38a43d95533539aae167c103fbf99b089eaff5`）。
- 响度：-17.9 LUFS / 真峰值 -2.9 dBTP。
- 备份：`data/xl/ch9/seg21/_backup_v3/`（v3 成片 `ch9_seg21_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
