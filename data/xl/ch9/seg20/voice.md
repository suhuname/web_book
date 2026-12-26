# ch9_seg20 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg20。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg20/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg20_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg20_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg20/_backup_v1/ch9_seg20_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg20/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg20_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg20/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,313,714 B。
- SHA256（v2 成片）：`4514de9d2570eba2fcf7dfd6eafb6b4620eacaece0690a6da7919241d03a0fa9`；v1 成片：`d0f91552084c80fb5bb3e6d0ac048a448403470ee1c893cb53dfea3ba5704870`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u2 | 会议室里一片寂静。 | 会议室里一片寂静，我连呼吸都放轻了。 |
| u3 | 林晚张了张嘴，想说点什么，但喉咙像被堵住了。 | 我张了张嘴，想说点什么，喉咙却像被堵住了。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 沈瑶 | 林晚用的是暖橙和靛蓝——这是广州的晚霞和夜空。 | 0.35–4.75s |
| u2 | 林晚·内心独白 | 会议室里一片寂静，我连呼吸都放轻了。 | 5.35–8.33s |
| u3 | 林晚·内心独白 | 我张了张嘴，想说点什么，喉咙却像被堵住了。 | 10.35–13.79s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u2 | 18 | 3.04s | 15.17s | 2.845s（0.057–2.902s，-22.2 LUFS） | 5.35s | 8.2s | 0.7dB |
| u3 | 21 | 3.36s | 15.95s | 3.314s（0.0–3.314s，-22.3 LUFS） | 10.35s | 13.66s | 0.8dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=3:normalize=0:duration=first,volume=1.8dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -4.0 dBTP**。
- 画面：从 `data/xl/ch9/seg20/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`凌晚用的是暖城和殿栏这是广州的晚霞和夜空会议室里一片寄静我连呼吸都放轻了我张啊张嘴想说点什么喉咙却像被堵住了`。
- 抽帧预览：`ch9_seg20_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg20/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.5 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.06656（原 0.06679） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.00841（原 0.0191） |
| u3 | HPSS-P-only+amb | 2.12× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,313,498 B；sha256 `2e0bbd41a24a2d6ee279cb25a0aa2a814d1e3bba09de4e4b41aa0d85b1430298`（改前 `4514de9d2570eba2fcf7dfd6eafb6b4620eacaece0690a6da7919241d03a0fa9`）。
- 响度：-17.8 LUFS / 真峰值 -4.6 dBTP。
- ASR：`凌晚用的是暖城和殿栏这是广州的晚霞和夜空会议室里一片寂静我连呼吸都放轻了我张了张嘴想说点什么喉咙却像被堵住了`。
- 备份：`data/xl/ch9/seg20/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 2 条）；②重录 1 条独白干声（u2）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 重录的独白（Qwen3-TTS 多候选 + CAM++ 说话人相似度择优）

| unit | 文本 | 旧 sim_ref | 新 sim_ref | 新 sim_v1mean | 选中候选 | fit | 干声时长 | 放置起点 | 字幕时段 |
|---|---|---|---|---|---|---|---|---|---|
| u2 | 会议室里一片寂静，我连呼吸都放轻了。 | 0.737 | 0.709 | 0.63 | 5 | 6/6 | 2.845s → 3.28s | 5.35s → 5.35s | 8.33s → 8.76s |

- 候选池：同一参考音（`assets/renders/ch9/by_segment/12月25日 (1).mp3`，ref_text `没有，就是……不太擅长这种集体活动。`）默认采样（temperature 0.9/top_k 50/top_p 1.0，ICL 模式）每条重生成 6–14 个候选，只保留修剪后时长能落进该 unit 空档的候选。
- 打分：CAM++（`E:/Project/index-tts/checkpoints/hf_cache/campplus_cn_common.bin`，80 维 fbank → 192 维 embed）对参考音（sim_ref）与 5 条 ch9 原声林晚对白（sim_v1mean/max）的余弦相似度；按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优。
- 旧 14 条与其余 62 条对照：旧选中 14 条 mean sim_ref 0.365 / 其余 62 条 0.596（CAM++），重录后见上表。
- 修剪：−45 dBFS 首尾静音、±25 ms 边、10 ms 淡入淡出，24k mono PCM16（同 v2）。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg20_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u2': 2.2, 'u3': 0.8}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 1.5 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,315,397 B；sha256 `8e0401f9e062c6904f328ae2712f8e80f1034ae45b170dcbd362068ef8d2f4e6`（v3 `2e0bbd41a24a2d6ee279cb25a0aa2a814d1e3bba09de4e4b41aa0d85b1430298`）。
- 响度：-17.8 LUFS / 真峰值 -4.1 dBTP。
- 备份：`data/xl/ch9/seg20/_backup_v3/`（v3 成片 `ch9_seg20_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
