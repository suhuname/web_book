---
name: xl-music-removal
description: 把旧段原音轨里的背景音乐去掉，保留音效和人声。
version: 1
---

# xl-music-removal

> 只做：把已出片段原音轨里的背景音乐（HappyWan 自带和声/旋律垫音）去掉，保留人物说话声（现场对白 + 后期 TTS 独白）与音效（瞬态/底噪）。纯 librosa HPSS + ffmpeg；$0；不重生成画面。

## 接口卡
- **读**：`data/workorders/ch{N}_seg{SS}.json`（units / dialogues / subtitleTimings / voicePatch）；`data/xl/ch{N}/seg{SS}/_backup_v1/ch{N}_seg{SS}_15s.v1.mp4`（原音轨来源）、`concat.mp4`（无字幕基片）、`ch{N}_seg{SS}_15s.ass`；TTS 干声 `assets/renders/ch{N}/seg{SS}/voice/u{K}_linwan_inner.wav`；ASR 语音时间（`temp/.../v1_speech.json` 或现跑 faster-whisper word timestamps）。
- **写**：新 bed wav（temp）；覆盖 `assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4`；工作单 `voicePatch.musicRemoval` + `checks[]` + `updatedAt`；`data/xl/ch{N}/seg{SS}/voice.md`、`verify.md` 追加节；`_backup_v{N}/`（被覆盖前成片/ASS/工作单/voice/verify）。
- **不做**：不重生成视频/首帧/字幕文本/人声；不改正文/分镜/`raw/`；不碰用户没点名的段；**有现场对白的 unit 不直接跑 HPSS**（语音谐波会被一起删），走 demucs vocals stem 或原样保留并记明。

## 步骤
1. **判有没有音乐**：逐 unit 算 HPSS 谐波比 `H/(H+P)`（无对白且 ≥0.85 多有音乐垫；≤0.7 多是环境/瞬态）；不确定就 `ffmpeg showspectrumpic` 抽图看有没有跨秒水平谐波线。无音乐 unit 0 dB 保持原样。
2. **备份**：成片/ASS/工作单/voice.md/verify.md → `data/xl/ch{N}/seg{SS}/_backup_v{N}/`，`sha256sum` 记前值。
3. **做 bed**（逐 5s unit，48 kHz stereo）：
   - 无对白有音乐：`librosa.stft(n_fft=2048, hop=512)` → `hpss(margin=3.0)` **只留 percussive**（丢 H 和 residual），`istft` 回波形；增益 `min(0.0075/rms, 0.22/peak)`；叠纯底噪床（无音乐素材的 HPSS `P + 0.30·residual`，无谐波，rms 0.0035）。
   - 有现场对白：床 = 该 unit 的 `htdemucs` vocals 干声（含对白、去音乐）+ 纯底噪床；做不了就保留原样并在文档写明。
4. **混音**：bed 0 dB；已有 TTS 独白干声各自拉到 −21.5 LUFS（`aresample=48000,highpass=f=70,volume=<gain>dB,pan=stereo,adelay=<起点ms>`）；`amix=inputs=N:normalize=0:duration=first,volume=<post>dB,alimiter=limit=0.84:level=0,atrim=0:15`。post = 目标（≈−17.8 LUFS）− 试混 integrated；真峰值 > −1 就降 limiter / 减 post。
5. **重编码**：`concat.mp4`（无字幕基片）+ 原 ASS（不改字幕）：`libx264 crf20 preset medium -r 24 -t 15` + `aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart`。
6. **验收**：`ffprobe` 15.000s / 360 帧 / 854×480 / h264+aac；`ebur128` −18~−14 LUFS、TP ≤ −1；频谱图复核处理段无水平谐波线、人声在；faster-whisper 回读（同音字归一）；写 `voicePatch.musicRemoval`（method / evidence / shaBefore / shaAfter / backup / metrics）+ `checks[]` + voice.md/verify.md；`validate-workorder.mjs` + `verify-workorder.mjs` 0 警告。$0。

## 硬规则
- 只改音轨：画面、字幕文本/时段、人声干声、`raw/`、`_backup_v1` 都不动。
- 原人物台词不能丢：混音后 ASR 确认现场对白逐字还在；有对白的 unit 不能拿 HPSS 直接删谐波。
- `alimiter` 必须带 `level=0`（默认自动增益会把整片抬响 3 dB+）；HPSS 若保留 residual，音乐混响尾巴会留下（H/(H+P) 仍 0.6+）——要只留 P 或另行验证。
- 一次只处理用户点名的段；先备份再覆盖；刷新 `updatedAt`；不改 `params.audioPolicy`。

细则（参数、命令、seg02 v3/v4 案例、demucs 用法、坑）见 `references/music-removal-sop.md`。
