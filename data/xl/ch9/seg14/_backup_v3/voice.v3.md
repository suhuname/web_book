# ch9_seg14 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg14。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg14/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg14_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg14_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg14/_backup_v1/ch9_seg14_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg14/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg14_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg14/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,495,581 B。
- SHA256（v2 成片）：`e0ea50f33ededb59c77e03a2216327c878e9a30f36a3cc704dafea73de183fd2`；v1 成片：`4972a4f1593c1776f4a5822a7988e16eb27d44308258bb642429a12303c1dee3`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 讲到一半的时候，有人打断了她。 | 讲到一半，我被人打断了。 |
| u3 | 会议室里响起一阵低低的议论声。 | 我听见会议室里响起一阵低低的议论声。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 字幕 | 讲到一半，我被人打断了。 | 0.35–2.84s |
| u1 | 男设计师 | 林晚，你这个配色方案， | 3.02–4.75s |
| u2 | 男设计师 | 和去年 IDEA 大奖的银奖作品 Liquid City 很像啊。 | 5.35–9.75s |
| u3 | 林晚·内心独白 | 我听见会议室里响起一阵低低的议论声。 | 10.35–13.41s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u3 | 18 | 2.96s | 13.64s | 2.931s（0.029–2.96s，-25.0 LUFS） | 10.35s | 13.28s | 3.5dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=2:normalize=0:duration=first,volume=1.3dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -4.9 dBTP**。
- 画面：从 `data/xl/ch9/seg14/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 未配音的旁白（本 unit 原音轨无空档）

- u1 原文「讲到一半的时候，有人打断了她。」→ 文本改「讲到一半，我被人打断了。」；该 unit 原音轨（对白/人声）已占满，按 ASR 词时标找不到足够长的空档，为避免盖住原人物语音只保留字幕、不补录 TTS。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`林婉你这个配色方案和去年IDR大奖的赢奖作品Liquid City很像啊我听见会议室里想起一阵滴滴的议论声`。
- 抽帧预览：`ch9_seg14_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg14/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.3 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.0547（原 0.05518） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.06876（原 0.0691） |
| u3 | HPSS-P-only+amb | 2.84× → rms 0.00432 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,497,189 B；sha256 `5cfc97b94c77c33f5311670eabcb6d05f544c80b08c2f71b0730cecccec817ed`（改前 `e0ea50f33ededb59c77e03a2216327c878e9a30f36a3cc704dafea73de183fd2`）。
- 响度：-17.8 LUFS / 真峰值 -4.8 dBTP。
- ASR：`林婉你这个配色方案和去年IDR大奖的赢奖作品Liquid City很像啊我听见会议室里想起一阵滴滴的议论声`。
- 备份：`data/xl/ch9/seg14/_backup_v2/`（改前副本）。
