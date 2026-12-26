# 旧段去背景音乐 SOP（xl-music-removal 细则）

> 试点：`ch8_seg02`（v3→v4）、`ch8_seg03–25`（批量，2026-12-25 晚，用户「当前效果不错，把这个也做成一个技能，同时把第八章的其他片段都去掉背景音」）。
> 目标：去掉 HappyWan 原带音轨里的**背景音乐（持续和声/旋律垫音）**，保留**人物说话声**（现场对白 + 后期 Qwen3-TTS 独白）和**音效**（瞬态/底噪）。纯脚本（librosa HPSS + ffmpeg + 可选 htdemucs）；$0；**不动画面/字幕/人声干声/raw**。

## 0. 适用 / 不适用

适用：
- 用户点名某段/若干段「去掉背景音乐/背景音，只留音效和人物声音」。
- 成片与 `data/xl/ch{N}/seg{SS}/concat.mp4`（无字幕基片）、`_backup_v1/…_15s.v1.mp4`（原带音轨来源）、TTS 干声 `assets/renders/ch{N}/seg{SS}/voice/u*_linwan_inner.wav` 都在。

不适用：
- 新段首生出片（走 `xl-storyboard-prompts → xl-unit-plan → …`，prompt 里就别写 BGM）。
- 要重做口型/重新生成画面：另走 `xl-video-gate` + `xl-happywan`（花钱）。

## 1. 先判断：哪些 unit 有音乐，哪些有现场对白

1. 抽 v1 原音轨：`ffmpeg -i data/xl/ch{N}/seg{SS}/_backup_v1/ch{N}_seg{SS}_15s.v1.mp4 -vn -c:a pcm_s16le -ar 48000 -ac 2 v1.wav`（原生 ffmpeg 要传 `E:/...` 正斜杠路径，`/e/...` 会 No such file）。
2. 语音区间：已有 ASR word 时间（如 `temp/ch8-batch-inner/v1_speech.json`，whisper 在同一批里产出的）或现跑 faster-whisper（`E:\Project\voicebox\stt_quicktest\.venv`，small/cpu/int8/zh，`word_timestamps=True, vad_filter=True`）。注意 whisper 会把静音/纯音乐段幻觉成「字幕 by 索兰娅」「字幕 by 索兰娅」之类——含 `字 幕 by 索 兰 娅` 的词丢掉。
3. 每 unit 5s 窗口 ← 落 speech 区间且有交集 = **有对白 unit**；否则 = **无对白 unit**。
4. HPSS 谐波比：`librosa.decompose.hpss(S, margin=3.0)`，`Hfrac = sum|H|²/(sum|H|²+sum|P|²)`。
   - 无对白 unit：Hfrac ≥ ~0.85 基本都有音乐垫（HappyWan 自带）；≤0.7 多为环境/瞬态（例外：seg02 u1/u2 0.55/0.57 无音乐，已目测频谱确认）。
   - 有对白 unit：Hfrac 混着语音谐波，不能用来判音乐，直接按「有对白」处理（demucs）。
5. **有对白判定以 v1 原带 ASR 词时标为准，别只看工作单 `dialogues`**（ch9 批量踩到）：HappyWan 原带里常有工作单没登记的现场人声——ch9 里 seg13 三个 unit 的汇报演讲（「关于这次项目的风险评估……」「大家可以看到这个配色方案……」）、seg17 u3 的「林晚你被公司开除了」、seg07 u1 / seg20 u2 / seg26 u1 的零散人声，工作单 `dialogues` 都是空/只有 inner。按 ASR 判为有对白 → 走 demucs 保留；按工作单判会走 HPSS 把真人声一起删掉。
6. 拿不准就用 `ffmpeg -ss <t> -t 5 -i v1.wav -lavfi "showspectrumpic=s=800x380:legend=1:scale=log:fscale=log" u.png` 看：跨秒、平行、等间距的水平亮线 = 音乐；竖直瞬态=音效击打；弯曲短谐波=语音。**别用 `-ss 15` 去截 u3（第三段从 10s 起，-ss 15 只剩 0.08s）。**

## 2. 备份

`data/xl/ch{N}/seg{SS}/_backup_v{idx}/`（`idx` 取下一个空闲号，如已存在 `_backup_v1` 就 `_backup_v2`）：被覆盖成片 `ch{N}_seg{SS}_15s.v{idx}.mp4`、`.ass`、`ch{N}_seg{SS}.workorder.v{idx}.json`、`voice.v{idx}.md`、`verify.v{idx}.md`；记 `sha256sum` 前值写进 `voicePatch.musicRemoval.sha256Before`。

## 3. 做新 bed（逐 unit 拼 15s 48k stereo）

Python 环境：`E:\Project\voicebox\backend\.venv\Scripts\python.exe`（有 librosa 0.11 / soundfile / numpy 1.26 / torch 2.9.1+cu128 / torchaudio / safetensors 0.8 / demucs 4.1.0）；跑时 `PYTHONPATH=` 先清空。

```python
import numpy as np, soundfile as sf, librosa
S = librosa.stft(seg.T, n_fft=2048, hop_length=512)   # seg: (T, C) stereo 5s 48k
H, P = librosa.decompose.hpss(S, margin=3.0)
bed = librosa.istft(P, hop_length=512, length=seg.shape[0]).T   # 只留 percussive
```

- **无对白有音乐 unit**：`P` only（**丢 H 和 residual**）；增益 `g = min(0.0075/rms(P), 0.22/peak(P))`；再叠纯底噪床：`amb` = 已知无音乐素材（seg02 u1）的 `HPSS(P + 0.30·residual)`，无谐波，缩放到 rms 0.0035（`temp/ch8-batch-inner/ambience_donor_seg02u1.wav`）。
  - 为什么丢 residual：只丢 H 时 seg02 u3 的 `H/(H+P)` 仍 0.613（音乐 pad 混响尾巴藏 residual），用户听后「还是有点」；P only 后 0.045。
- **有对白 unit**：demucs `htdemucs` 的 `vocals` stem（对白干净留在 vocals，音乐/伴奏在 other）+ 同样的 `amb`。
- 无音乐 unit：原轨 0 dB 原样不动。

### demucs 用法（墙内怎么拿到权重）

- 安装：`PYTHONPATH= uv pip install --python "E:/Project/voicebox/backend/.venv/Scripts/python.exe" demucs --index-url https://mirrors.aliyun.com/pypi/simple/`（装成 demucs 4.1.0 + julius/lameenc/sphn）。
- 权重：官方 `https://dl.fbaipublicfiles.com/demucs/hybrid_transformer/955717e8-8726e21a.th`（80 MB）国内 ~80 kB/s 太慢；走 hf-mirror 的 safetensors：`https://hf-mirror.com/adefossez/HTDemucs/resolve/main/955717e8.safetensors`（84 MB，支持 Range；单连接也慢，6 线程 Range 分块几十秒下完；分块脚本见 `temp/ch8-music-scan/dl_parallel.py`）。
- 加载 safetensors 进 `demucs.htdemucs.HTDemucs`：`safe_open(..., framework="pt").metadata()` 里有 `klass` / `kwargs` JSON；**`kwargs["segment"]` 是 `{"_type":"fraction","numerator":39,"denominator":5}`，要转 `Fraction(39,5)=7.8` 秒**（demucs 不认这个 dict，`apply_model` 会 `'<' not supported between dict and float`）。`model.load_state_dict(state, strict=False)` → missing 0 / unexpected 0。样本率 44100，输入 48k→44.1k 用 `librosa.resample(..., res_type="soxr_hq")`，输出再 44.1k→48k。
- `from demucs.apply import apply_model` → `apply_model(model, wav[None], device="cuda", shifts=0, split=True, overlap=0.25, progress=False)` → shape `[1, 4, 2, T]`，顺序 = `model.sources`（`drums,bass,other,vocals`）。
- 质量验收：对 `vocals` stem 跑 ASR 应逐字得到原对白（如 seg14：「你睡着了几点了快五点了找我色彩方案改完了想让你看一下好」）；`other` stem 里听不到对白（ASR 只会幻觉「字幕by索兰娅」）。
- 参考跑法：`temp/ch8-music-scan/demucs_sep.py`、`temp/ch8-batch-inner/clean_mixed.py`、`clean_all.py`。

## 4. 混音 + 重编码

bed 0 dB（不要压原音轨），已有 TTS 独白干声各自拉到 −21.5 LUFS：

```
ffmpeg -y -i bed.wav -i u1.wav -i u2.wav -i u3.wav -filter_complex \
"[0:a]anull[bg];\
 [1:a]aresample=48000,highpass=f=70,volume=<G1>dB,pan=stereo|c0=c0|c1=c0,adelay=<ms>|<ms>[v1];\
 ... ;\
 [bg][v1][v2][v3]amix=inputs=4:normalize=0:duration=first,volume=<post>dB,alimiter=limit=0.84:level=0,atrim=0:15,asetpts=PTS-STARTPTS[a]" \
 -map "[a]" -ar 48000 -ac 2 -c:a pcm_s16le mix_final.wav
```

- TTS 增益：`G = -21.5 − 干声 ebur128 integrated`（实测干声 −23.6~−26.3 → +1.6~+5 dB 不等，逐条量）。
- 先不加 post 混试 → 取 integrated → `post = -17.8 − I_trial`（夹在 −2~+6）；再量最终，TP > −1.0 就降 `limit`（0.84→0.78→0.72）或减 post。**`alimiter` 一定带 `:level=0`**：默认自动增益会把整片抬 3 dB+（实测 −17.8 变 −14.5）。
- `ebur128` 看结果：`ffmpeg … -filter_complex ebur128=peak=true -f null - 2>&1 | tail -12` 或 `grep -A3 "Integrated loudness" | head -5`（逐帧行也带 `I:` 会刷屏）。
- 重编码（cwd = `assets/renders/ch{N}`，`ass=` 用相对文件名）：`ffmpeg -i <abs>/data/xl/ch{N}/seg{SS}/concat.mp4 -i mix_final.wav -filter_complex "[0:v]ass=ch{N}_seg{SS}_15s.ass[v]" -map "[v]" -map 1:a -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart out.mp4`。**不从旧成片重编码**（会叠字幕）。

## 5. 验收与归档

- `ffprobe`：`duration=15.000000`、`nb_frames=360`、854×480、24/1、h264 + aac 48k stereo。
- 响度：−17.8~−17.9 LUFS，TP ≤ −1（ch8 批量实测 −1.4~−5.3 dBTP）。
- 频谱复核：处理过的 unit `showspectrumpic` 上无跨秒水平谐波线；对白 unit 的 `vocals` stem ASR = 原台词。
- 成片 ASR（faster-whisper small）：内层独白 + 现场对白（有对白段）逐字命中（同音字归一：成玉/程玉→程昱、固身→顾深、心差→心颤、挂中低打响→挂钟嘀嗒响；静音尾容易幻觉出重复句，忽略）。
  - **验收 ASR 要把成片解码成 48 kHz 立体声再喂 whisper**（`ffmpeg -i mp4 -vn -ac 2 -ar 48000`），别先压成 16k 单声道：ch9 实测 16k mono 解码会让 whisper 漏掉弱词（seg12 开头「林婉」、seg02 整两句周明的对白），换成 48k stereo 解码同一条成片就都回来了；对照该段 bed/temp wav 的 ASR 也能确认语音没丢（成片里 TTS 同框时 whisper 仍可能漏掉弱句）。
- 处理后的量化复核：无对白 unit 再跑一次 Hfrac（ch9 批量 58 个 unit 由 0.70–0.98 降到 ≤ 0.151，记 `post_hfrac.json`）；有对白 unit 把 bed 在 ASR 语音区间内的 rms 与 v1 同区间比（ch9 批量 47 个 unit 多数 −0.0 ~ −0.8 dB，个别弱语音 seg07 u1 −3.2 dB）。
- 抽帧预览仍可看（画面/字幕没动，可不重抽）。
- 写回：工作单 `voicePatch.musicRemoval = {at, requestedBy, request, method, evidence, sha256Before, sha256After, savedAs, backup, metrics, voiceGainsDb, asr, units[]}`；`voicePatch.changed` 追加一行；更新 `finalSha256` / `loudness` / `video.sizeBytes` / `voiceGainsDb`；`checks[]` 追加 2 条（`xl-dialogue-voice-post` + `xl-stitch`，id 带 `-20261225-0X`）；`updatedAt` 刷新。`voice.md`、`verify.md` 各加一节（原因/做法/证据/数字/备份）。
- 跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/ch{N}_seg{SS}.json` 和 `verify-workorder.mjs …`：0 警告。费用 $0。**不动 `params.audioPolicy`（仍 subtitle-only）/ `units[].dialogues` / 字幕 / 预览时间段。**

## 6. 坑

- **有对白 unit 直接跑 HPSS 会连语音谐波一起删**（元音就是谐波）——必须 demucs vocals，或原样保留并写明。
- HPSS residual 里含音乐混响尾巴（H/(H+P) 仍 0.6+）；只保留 P 才干净；代价是音效变干，补一层纯底噪床。
- 纯底噪床不能从有音乐的段里提（会带回音乐）；用已知无音乐的素材（seg02 u1）。
- 底噪床跨场景复用（办公室）在街景/面馆段只当很低电平（rms 0.0035≈−49 dBFS）的底噪，听感可接受。
- ffmpeg 原生程序在 git-bash 要 `E:/…` 正斜杠路径；`/e/…` 会报 No such file。
- `alimiter` 必须 `level=0`；`volume=<post>` 在 alimiter 前，limiter 后不再放大。
- 没有 TTS 独白的分段（如 ch9_seg18：全段现场对白、工作单没有 `voicePatch`、无 `voice/` 目录）：`labs` 只有 `[bg]`，不要拼 `amix=inputs=1`，直接用 `[bg]anull`；工作单缺 `voicePatch` 就先补 `{kind:"post-production-music-removal", requestedBy, at, costUsd:0, notes, changed:[]}` 再写 `musicRemoval`，`savedAs` 记 `v2(clean)`；其改前状态与 `_backup_v1/` 相同，**不要另建 `_backup_v2` 重复存一份 v1**，备份路径直接指 `_backup_v1/`。
- 提示词/工作单里 `prompt` 的「内心独白声线」等文字 v2 已写好，本技能**不改 prompt**。
- `check-skills.mjs` 对 `xl-*` 测试路径：新技能要在 `.dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` 的 `groups.film` 加名并改计数；`AGENTS.md` 三处计数 + 索引行 + 「谁还管什么」；`STATUS.md` 版本行；`CHANGELOG.md` 条目。
