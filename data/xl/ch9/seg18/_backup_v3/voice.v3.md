# ch9_seg18 · voice


## v2（去背景音乐；2026-12-25T15:41:48.000Z，用户「把第九章的背景音乐也去了」）

- 只动音轨。字幕文本/时段、TTS 独白干声、画面、raw 全不变。
- 做法：
  - 无对白 unit：HPSS（n_fft=2048 / hop=512 / margin=3.0）只留 percussive（丢谐波 H 与 residual），增益 min(0.0075/rms, 0.22/peak)，叠纯底噪床（seg02 u1 提取的无谐波 ambience，rms 0.0035）。
  - 有对白 unit：`htdemucs` 的 `vocals` stem（对白在 vocals、音乐/伴奏归 other）+ 同底噪床；vocals stem ASR 逐字等于原对白。
  - TTS 独白干声各自 −21.5 LUFS；amix normalize=0；post 2.1 dB；alimiter limit=0.84:level=0；从 concat.mp4 + 原 ASS 重编码。

| unit | 处理 | 电平 |
|---|---|---|
| u1 | demucs-vocals+amb | 对白干声 rms 0.05678（原 0.05731） |
| u2 | demucs-vocals+amb | 对白干声 rms 0.06289（原 0.06316） |
| u3 | demucs-vocals+amb | 对白干声 rms 0.07244（原 0.07256） |

- 成片：15.000s / 854×480 / 24fps / 360 帧 / h264 + AAC 48k stereo 192k；1,237,404 B；sha256 `ce86b839bf2c40af442d8164879d10ff0a62830601dce2ef2640848edb939d2a`（改前 `bb8f1dc5c1e1826ccea352f58867f3d10e79f33f0da4e4a25f0cf7273e306a1a`）。
- 响度：-17.9 LUFS / 真峰值 -5.4 dBTP。
- ASR：`Liquid City的公开资料我在网上查过配色虽然相近但设计逻辑完全不同一个是用色彩模拟水的流动性一个是用色彩表达城市的温度这是两回事`。
- 备份：`data/xl/ch9/seg18/_backup_v1/`（改前副本）。
