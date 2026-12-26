# ch9_seg33 · 旁白改人物独白 + Qwen3-TTS 克隆音色后期补录（v2）

> 2026-12-25 晚用户：「把第九章里面的旁白也换成角色的内心独白」（全章 seg01–seg35）。
> 只做 ch9_seg33。字幕旁白改林晚第一人称内心独白（画外音），Qwen3-TTS 0.6B 克隆林晚音色后期补录。
> **原音轨 0 dB 完整保留**：原人物台词语音（林晚/顾深/周明等）+ 环境音一律不降、不替换；TTS 只放在无对白的空档。画面/首帧/raw clips 沿用 v1，未重生成视频。
> v1 原文与成片在 `data/xl/ch9/seg33/_backup_v1/`。

## 结果与文件

| 用途 | 路径 |
|---|---|
| v2 成片（覆盖原交付路径） | `assets/renders/ch9/ch9_seg33_15s.mp4` |
| v2 字幕（覆盖原交付路径） | `assets/renders/ch9/ch9_seg33_15s.ass` |
| v1 成片备份 | `data/xl/ch9/seg33/_backup_v1/ch9_seg33_15s.v1.mp4` |
| v1 字幕/工作单备份 | `data/xl/ch9/seg33/_backup_v1/` |
| v2 预览（3 张） | `assets/renders/ch9/ch9_seg33_15s_preview_u{1,2,3}.png`（另 `_preview.png`） |
| 独白干声（24k mono） | `assets/renders/ch9/seg33/voice/u*_linwan_inner.wav` |
| 参考音 | `assets/renders/ch9/by_segment/12月25日 (1).mp3` |
| 过程脚本/原始输出 | `temp/ch9-batch-inner/` |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,532,903 B。
- SHA256（v2 成片）：`7bc84938159377961ebf1f02ee0ce69e479f5d4b26d8da7fd3d50980954f2d11`；v1 成片：`bfee0f5ff2e2e5b809cc93b5414fd5abfa81c45c714c2cb883049d3cc6c2bc1d`。
- 费用：**$0**（本地 Qwen3-TTS，无付费 API；未重跑 HappyWan）。

## 文本（v1 旁白 → v2 林晚内心独白）

| unit | v1 旁白（旧） | v2 林晚·内心独白（画外音） |
|---|---|---|
| u1 | 文件夹里夹的是顾深下午落在会议室的那部手机， | 我手里那个文件夹里，夹着顾深下午落在会议室的手机。 |
| u2 | 周明出去前顺手放在了她桌上，说她要走的时候，劳驾给顾总带上去。 | 周明出去前放在我桌上，让我走时顺手带给顾总。 |
| u3 | 她拿起那部手机，本意只是想放到一边。 | 我拿起那部手机，本意只是想放到一边。 |

## 字幕与时段（v2 全部字幕）

| unit | 说话人 | 文本 | 时段 |
|---|---|---|---|
| u1 | 林晚·内心独白 | 我手里那个文件夹里，夹着顾深下午落在会议室的手机。 | 0.35–4.02s |
| u2 | 林晚·内心独白 | 周明出去前放在我桌上，让我走时顺手带给顾总。 | 5.35–9.35s |
| u3 | 林晚·内心独白 | 我拿起那部手机，本意只是想放到一边。 | 10.35–13.35s |

## 合成与混音

| unit | 字数 | raw | 生成耗时 | 修剪后干声（LUFS） | 放置起点 | 实际结束 | TTS 增益 |
|---|---|---|---|---|---|---|---|
| u1 | 25 | 3.6s | 16.73s | 3.54s（0.053–3.593s，-23.0 LUFS） | 0.35s | 3.89s | 1.5dB |
| u2 | 22 | 4.08s | 18.97s | 3.866s（0.163–4.029s，-22.1 LUFS） | 5.35s | 9.22s | 0.6dB |
| u3 | 18 | 3.12s | 14.43s | 2.87s（0.247–3.117s，-23.9 LUFS） | 10.35s | 13.22s | 2.4dB |

- 干声：24k mono，裁掉首尾 −45 dBFS 以下静音（两侧 25ms 边），10ms 淡入淡出。
- 混音：`[0:a]` = v1 原音轨（**0 dB，未做任何衰减或替换**）；每条独白 `aresample=48000,highpass=f=70,volume=<增益>,pan=stereo,adelay=<起点ms>`；`amix=inputs=4:normalize=0:duration=first,volume=1.4dB,alimiter=limit=0.84:level=0,atrim=0:15`。
- 增益目标：把每条 TTS 拉到 −21.5 LUFS（≈本章原人物台词语音电平）；整片再统一定到 ≈ −17.8 LUFS（与 ch8 v2 批次的 −17.8 LUFS 口径一致）。
- 响度（ffmpeg ebur128，最终 mp4）：**-17.8 LUFS，真峰值 -2.5 dBTP**。
- 画面：从 `data/xl/ch9/seg33/concat.mp4`（无字幕基片）用新 ASS 重烧。

## 验声 / 验字幕

- ASR（faster-whisper small，zh，CPU）回读 v2 成片：`我手里那个文件夹里夹着固身下午落在会议室的手机周明出去前放在我桌上让我走时顺手带给顾总我拿起那部手机本意只是想放到一边`。
- 抽帧预览：`ch9_seg33_15s_preview_u1/u2/u3.png`。

## 边界

- 没重跑 HappyWan / 没重做首帧 / 没改正文 / 没改 raw clip；没有新增付费。
- 原音轨（含原人物台词语音与环境音）完整保留、未降音量；TTS 只占无对白空档。
- 画面沿用 v1，口型未按新规重生成。
- `params.audioPolicy` 仍为 `subtitle-only`；本次后期补录用 `voicePatch` 与 `checks[]`（`xl-dialogue-voice-post` / `xl-stitch`）记录。
- v1 原文、ASS、工作单、beats/prompts 在 `data/xl/ch9/seg33/_backup_v1/`。


## v3（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 1.0 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | HPSS-P-only+amb | 2.54× → rms 0.0075 |
| u2 | HPSS-P-only+amb | 1.67× → rms 0.0075 |
| u3 | HPSS-P-only+amb | 2.44× → rms 0.0075 |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,532,977 B；sha256 `e4c915fb54fa1b0bad00713297d9b018a1510b5a25318d4509286a330e34f0f5`（改前 `7bc84938159377961ebf1f02ee0ce69e479f5d4b26d8da7fd3d50980954f2d11`）。
- 响度：-17.8 LUFS / 真峰值 -2.9 dBTP。
- ASR：`我手里那个文件夹里夹着顾身下午落在会议室的手机周明出去前放在我桌上让我走时顺手带给顾总我拿起那部手机本意只是想放到一边`。
- 备份：`data/xl/ch9/seg33/_backup_v2/`（改前副本）。
