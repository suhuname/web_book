# ch9_seg09 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg09。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg09/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg09_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg09_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg09/_backup_v1/ch9_seg09_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg09/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg09_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg09/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,525,446 B。
- SHA256（v2 成片）：`835161c1ef13078e338954c66181dac97e12b66a348f8910def3386e254cc55f`；v1 成片：`03a816227f01f294b7ca33292a1cd762245427b8c03d03aded2e52971fd7064e`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 林晚站在隔间里，手指冰凉，整个人像被一盆冰水从头浇到脚。 | 我站在隔间里，手指冰凉，像被一盆冰水从头浇到脚。 |
| u2 | 抄袭。 ／ 这两个字对设计师来说，是最致命的指控。 | 抄袭。这两个字，对我这个设计师来说是最致命的指控。 |
| u3 | 她没有抄袭。她绝对不能在这种时候乱了阵脚。 | 我没有抄袭。我绝不能在这种时候乱了阵脚。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我站在隔间里，手指冰凉，像被一盆冰水从头浇到脚。 | 0.25–4.99s |
| u2 | 林晚·内心独白 | 抄袭。这两个字，对我这个设计师来说是最致命的指控。 | 5.29–9.99s |
| u3 | 林晚·内心独白 | 我没有抄袭。我绝不能在这种时候乱了阵脚。 | 10.35–13.20s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 24 | 4.8s | 20.52s | 4.723s（0.057–4.779s，-24.0 LUFS） | 0.25s | 4.97s | 2.5dB |
| u2 | 25 | 5.68s | 24.16s | 4.678s（0.977–5.655s，-20.1 LUFS） | 5.29s | 9.97s | -1.4dB |
| u3 | 20 | 2.8s | 12.74s | 2.724s（0.043–2.768s，-23.8 LUFS） | 10.35s | 13.07s | 2.3dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=4:normalize=0:duration=first,volume=1.1dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -4.5 dBTP**。
- 画面：从 `data/xl/ch9/seg09/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我站在隔间里手指冰凉像被一盆冰水从头交到脚抄袭这两个字对我这个设计师来说是最致命的指控我没有抄袭我绝不能在这种时候乱了阵脚`。
- 抽帧预览：`ch9_seg09_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg09/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 0.9 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.35× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 2.29× → rms 0.0075 |
| u3 | HPSS-P-only+amb | 1.82× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,527,711 B；sha256 `2b65bbdf99f6ea37bbccd66d2d3af2197342e6d39b70a08d4b8900973dec0413`（改前 `835161c1ef13078e338954c66181dac97e12b66a348f8910def3386e254cc55f`）。
- 响度：-17.8 LUFS / 真峰值 -4.6 dBTP。
- ASR：`我站在隔间里手指冰凉像被一盆冰水从头浇到脚抄袭这两个字对我这个设计师来说是最致命的指控我没有抄袭我绝不能在这种时候乱了阵脚`。
- 备份：`data/xl/ch9/seg09/_backup_v2/`（改前副本）。


## v4（2026-12-26 03:08 CST，用户：「图中这 14 条文本需要重新生成，人物音色偏离比较严重；同时人物内心独白需要用（）框起来，和人物实际说话在字幕上区分开来」）

- 本段改两处：①字幕层所有内心独白加全角括号（…）（本段 3 条）；②重录 1 条独白干声（u2）。
- 括号只加在字幕显示层（`subtitle` / `subtitleTimings[].text` / ASS）；`dialogues[].text`、prompt 引号原文、TTS 干声文本都不带括号。对白、手机消息字幕不加括号。

### 重录的独白（Qwen3-TTS 多候选 + CAM++ 说话人相似度择优）

| unit | 文本 | 旧 sim_ref | 新 sim_ref | 新 sim_v1mean | 选中候选 | fit | 干声时长 | 放置起点 | 字幕时段 |
|---|---|---|---|---|---|---|---|---|---|
| u2 | 抄袭。这两个字，对我这个设计师来说是最致命的指控。 | 0.276 | 0.714 | 0.575 | 5 | 1/6 | 4.678s → 4.56s | 5.29s → 5.29s | 9.99s → 9.95s |

- 候选池：同一参考音（`assets/renders/ch9/by_segment/12月25日 (1).mp3`，ref_text `没有，就是……不太擅长这种集体活动。`）默认采样（temperature 0.9/top_k 50/top_p 1.0，ICL 模式）每条重生成 6–14 个候选，只保留修剪后时长能落进该 unit 空档的候选。
- 打分：CAM++（`E:/Project/index-tts/checkpoints/hf_cache/campplus_cn_common.bin`，80 维 fbank → 192 维 embed）对参考音（sim_ref）与 5 条 ch9 原声林晚对白（sim_v1mean/max）的余弦相似度；按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优。
- 旧 14 条与其余 62 条对照：旧选中 14 条 mean sim_ref 0.365 / 其余 62 条 0.596（CAM++），重录后见上表。
- 修剪：−45 dBFS 首尾静音、±25 ms 边、10 ms 淡入淡出，24k mono PCM16（同 v2）。

### 混音 / 成片

- 底床：`temp/ch9-music-scan/seg09_bed_clean.wav`（v3 去背景音乐净底床，不变）；TTS 干声逐条按 −21.5 LUFS 归一（`{'u1': 2.5, 'u2': 3.9, 'u3': 2.3}`），`highpass=f=70`、`pan=stereo`、`adelay=<起点>ms`；`amix normalize=0`；post 0.8 dB；`alimiter limit=0.84:level=0`；`atrim=0:15`。
- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,530,764 B；sha256 `e7f2cb04568f9c236a066d58739a042674ca09bc75a1b2e3c461fc1dbd86e5c4`（v3 `2b65bbdf99f6ea37bbccd66d2d3af2197342e6d39b70a08d4b8900973dec0413`）。
- 响度：-17.9 LUFS / 真峰值 -2.9 dBTP。
- 备份：`data/xl/ch9/seg09/_backup_v3/`（v3 成片 `ch9_seg09_15s.v3.mp4`、ASS、工作单、voice/verify/beats/prompts 文档；旧 TTS wav 存 `_backup_v3/voice/`）。
- 费用：**$0**（本地 Qwen3-TTS；未重跑 HappyWan / 未重做首帧）。
