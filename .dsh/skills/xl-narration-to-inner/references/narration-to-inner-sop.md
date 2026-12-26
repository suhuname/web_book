# 旁白 → 人物内心独白 v2 返工 SOP

本文件是 `xl-narration-to-inner` 的细则。试点：`ch8_seg02`、`ch8_seg03`（2026-12-25 晚，用户点名）。
目的：把**已出片段中、该角色此刻已经知道的第三人称「字幕」旁白**改成**主视角角色（默认林晚）第一人称内心独白**，字幕同步，用本地 Qwen3-TTS 0.6B 克隆林晚音色后期补录，重出 v2 成片。**不重生成画面，新费用 $0。**

> **2026-12-26 v3 归属修正**：先逐条判 `_shared/workorder.md`「旁白 vs 内心独白」的归属四问。只有**该角色此刻知道、且是心里的话 / 念头**（亲历 / 已发生，含当下记忆、情绪、猜测）的旁白才能改成 `kind:"inner"`；**未发生的预告、结局剧透、角色不知道 / 不在场的事、别人的内心、人物当前状态（神态、生理反应、动作）的客观描述 → 保留旁白**，不配音、不加（）、不改 kind（例「我的眼眶红了，声音颤抖得厉害。」是状态描述，属旁白，不能改成内心独白）。用户点名这一技能只是授权改写范围，不是把全知旁白或状态描写硬转内心独白的理由；拿不准的列「存疑」问用户。

## 0. 适用 / 不适用

适用：
- 用户明确点名某个旧段（例如「把第八章的第二个片段改了」「第三个片段也改了」）。
- workorder 里 `units[].dialogues == []`，`subtitleTimings[].speaker == "字幕"` 且文本是「林晚/她…」第三人称旁白。
- 现有 `assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4` 和 `data/xl/ch{N}/seg{SS}/concat.mp4`（无字幕基片）都在。
- 默认角色林晚；如果换成别的角色，要同时换该角色的参考音色与 `speaker`，不能拿林晚参考音冒充。

不适用：
- 新段首次出片：走 `xl-storyboard-beats → xl-storyboard-prompts → xl-unit-plan → ...` 的默认流程（新段内心独白在 prompt 里就让视频模型念）。
- `xl-dialogue-voice` 的 native-* 路线（改 prompt + `generateAudio=true`）；本技能是外部 Qwen TTS **后期补录**。
- 老段默认不回改（ch7–ch9）；只有用户点名才做。不要顺手改别的段或正文。
- 要“严格闭唇/重新对口型”的 v2 画面：本技能只沿用 v1 画面，不重跑 HappyWan；要重做画面另案过 `xl-video-gate` 并报预算。

## 1. 备份 v1（先做）

目录：`data/xl/ch8/seg{SS}/_backup_v1/`
- `beats.md` `prompts.md` `compose.md` `gate.md` `review.md` `verify.md`
- `ch8_seg{SS}_15s.ass`
- `ch8_seg{SS}_15s.v1.mp4`（原成片，原路径将被 v2 覆盖）
- `ch8_seg{SS}.workorder.v1.json`
- 记录原成片 SHA256（例：seg02 `11402AF4…80E65`；seg03 `2006A9AC…A3329`），用于确认备份未被覆盖。

## 2. 改写文本 + 写回工作单

### 2.1 改写规则
- 每条旁白改**第一人称「我……」**的内心独白，保留原意与情绪；不要只把「她/林晚」机械替换成「我」就交差。
- 单句 24–26 字（含标点）最容易落在 5 秒内；14 字也可，TTS 实测约 2 秒。超过 27 字先缩句，不要硬塞。
- 默认说话人 `林晚`；`subtitleTimings[].speaker` 写 `林晚·内心独白`（`dialogues[].speaker` 仍 `林晚`）。
- 不要动原文 `data/chapters/ch_8.json`；这是 v2 镜头台本改写，不是回改正文。

试点用词（可作改写风格参考）：

| 段 | v1 旁白 | v2 独白 |
|---|---|---|
| seg02 u1 | 周一早上，林晚比平时早了二十分钟到公司。 | 周一早上，我比平时早了二十分钟到公司。 |
| seg02 u2 | 开放式办公区里只亮了几盏灯，安静得能听到空调的低鸣声。 | 办公区里只亮了几盏灯，安静得我只能听见空调的低鸣声。 |
| seg02 u3 | 她的工位在靠窗那排，需要经过顾深的办公室。 | 我的工位在靠窗那排，得经过顾深的办公室。 |
| seg03 u1 | 很短的一瞬——不到一秒——但林晚觉得那一秒被拉得很长。 | 很短的一瞬，不到一秒，可我觉得那一秒被拉得很长。 |
| seg03 u2 | 刚才那一眼让她有些不知所措——不是因为冷淡，而是因为太正常了。 | 刚才那一眼让我有些不知所措。不是冷淡，而是太正常了。 |
| seg03 u3 | 她咬了咬嘴唇，打开设计软件。 | 我咬了咬嘴唇，打开设计软件。 |

### 2.2 必写字段（每个 unit）
```json
"dialogues": [{"speaker": "林晚", "text": "…第一人称…", "kind": "inner"}],
"subtitle": "（…第一人称…）",
"subtitleTimings": [{"speaker": "林晚·内心独白", "text": "（…第一人称…）", "start": 0.40, "end": 4.70}]
```
- **2026-12-26 起新做的 v2 返工**：字幕层（`subtitle`、`subtitleTimings[].text`、ASS）的独白一律用全角括号 `（…）` 包住（对白/消息不加）；`dialogues[].text` 与 prompt 引号原文仍是不带括号的原句。旧 v2 默认不回改，也不补 `subtitleConvention` 标记；**例外**：ch9 已按用户 2026-12-26 点名回改（86 条独白字幕加括号 + 14 条 TTS 重录，见 §9）；ch8 的括号由 `xl-subtitle-parens` 另行批量补（只换字幕、AAC 直拷）。
- `subtitleTimings` 可以为每 unit 一条（最多 unit 内分两条，但两个时段不能重叠、不能出本 unit 的 5s 段）。
- `prompt` 末尾追加（必须带原文，否则 `verify-workorder` 会红）：
  `画外音（林晚的内心独白，不是开口说话，她全程嘴唇闭合、不对口型）：林晚，清透偏轻的年轻女声，音高偏高，标准普通话，语速偏慢，音量偏小。林晚画外内心独白：“<text>” 音效：<环境/动作音效>。`
- `negativePrompt` 追加：`、背景音乐、配乐、BGM、张嘴、开口说话、说话口型、对口型、嘴唇开合`。
- `updatedAt` 刷新；别改 `costUsd`/`attempts`/`frames`/`clips`/`raw`/`stage`/`next`/`route`（试点保持 `stage:"verified"`、`next:[]`、`route:[]`；支付事实不变）。
- 加 `rework`（审计）：`{by:"user", at, request:"原话", scope:"只做 ch8_seg0X；...画面沿用 v1、不重生成；Qwen3-TTS 后期补录", v1Archive:"data/xl/ch8/seg0X/_backup_v1/", rules:"...新规..."}`。
- 加 `voicePatch`（见 §5）。

提示：`verify-workorder.mjs` 对 `kind:"inner"` 的检查是：含「我」、原文包含在 `subtitle`、原文包含在 `prompt`、`prompt` 有「内心独白」、有「画外|内心声」、有「嘴唇|嘴不动|不开口|闭着嘴」。不满足会红。

### 2.3 文档同步
- `data/xl/ch{N}/seg{SS}/beats.md` / `prompts.md`：顶部加 `> v2（2026-12-25 晚）：…画面沿用 v1…v1 原文见 _backup_v1/`；台词/字幕表换 v2 文本与时段（并改总字数）。
- `data/xl/ch{N}/seg{SS}/verify.md`：追加 `## v2 返工` 小节（文本、成片、ASR、响度、自动校验结果）。
- 新写 `data/xl/ch{N}/seg{SS}/voice.md`：对照 v1→v2 文本、参考音、参考文本、合成参数、每条 raw/trim/耗时、混音参数、响度、ASR、边界。

## 3. 合成：本地 Qwen3-TTS 0.6B（不是 IndexTTS-2）

服务（Windows 本机）：
- `E:\Project\voicebox\qwen_webui\app.py`，使用 `E:\Project\voicebox\backend\.venv\Scripts\python.exe` 执行，cwd=`E:\Project\voicebox\qwen_webui`，环境 `PYTHONPATH=''`、`HF_HUB_OFFLINE=1`。监听 `http://127.0.0.1:7862/`。模型：`E:\Project\voicebox\models\qwen\models\Qwen--Qwen3-TTS-12Hz-0.6B-Base\snapshots\master`，CUDA bfloat16 / sdpa。
- 起服务前可 GET 一下确认 HTTP 200；若 7862 没起，等它加载完（缓存热时约十几秒，冷时可 2–3 分钟）。若 IndexTTS-2 在 7863 占着显存，停掉再起 Qwen（8GB 卡两者不同时装）。
- **不要用 IndexTTS-2 做本快速版**：2026-12-25 试听实测模型加载 372.8s，之后第一条 5s 候选仍未出；用户明确说太慢，接受降效果用回 Qwen3-TTS 0.6B。

参考音色（林晚）：
- 参考音频：`assets/renders/ch8/by_segment/12月25日 (1).mp3`（2.952s，44.1k stereo mp3）
- 参考文本：`没有，就是……不太擅长这种集体活动。`（与 `data/workorders/ch7_seg09.json` 的 u2 林晚台词一致；可先 ASR 校验）
- 参考文本必须与参考音频一致：文本错时模型可能不吐 EOS —— 实测 16 字 → 24.88s 音频/81s；37 字 → 45.04s/149s 且开头就乱说。发现慢/怪立刻停，不要等。
- 同一参考音 + 同一 `REF_TEXT` 的三条才像同一个人；不要中途换参考音。

调用（`gradio_client`，backend venv 里已有）：
```python
from gradio_client import Client, handle_file
from pathlib import Path
c = Client("http://127.0.0.1:7862/", verbose=False)
res = c.predict(text, handle_file(REF_MP3), REF_TEXT, "中文", 1.0, api_name="/_tts")
# res[0] = 生成 wav 路径；res[1] = 状态文本
```
- 逐条调用；每次实测约 10–20s（刚重载后第一条曾 105s，可容忍，但几分钟不出要查）。模型 `generate_voice_clone` ICL、`non_streaming_mode=True`、默认采样；webui 的 `speed` 参数实际上没用，别依赖。
- 输出先存 `temp/ch{N}-seg{SS}-inner/voice/raw/u{K}_raw.wav`；原始 `res` 信息（耗时/字数/dur）写 `temp/.../voice/gen_result.json`。

## 4. 修剪、响度、时间对齐

修剪（soundfile/numpy）：
```python
x, sr = sf.read(raw)                 # 24 kHz mono
idx = np.where(np.abs(x) > 10**(-45/20))[0]   # -45 dBFS
pad = round(0.025 * sr)
y = x[max(0, idx[0]-pad): min(len(x), idx[-1]+1+pad)]
# 两端各 10 ms 线性淡入淡出；sf.write(dst, y, 24000, subtype="PCM_16")
```
- 写 `assets/renders/ch8/seg{SS}/voice/u{K}_linwan_inner.wav`（24k mono，PCM16）。
- 每段试听/测量后决定放音点；**整条在所在 5s unit 内**（u1 0–5，u2 5–10，u3 10–15）。起点可取 0.40–0.50 / 5.05–5.40 / 10.30–10.40，使 end ≤ unit_end−0.05。字幕起止 = 实际出声窗口：起点≈voice_start，终点=voice_end+0.10~0.15s（仍须 < unit_end）。

实测参考：
| 段 | 文句字数 | raw | 修剪后 | 放置 start | 音视频实际 end | 字幕 start–end | 字幕 speaker |
|---|---|---|---|---|---|---|---|
| ch8_seg02 u1 | 19 | 3.120s | 2.936s | 0.50 | 3.436 | 0.50–3.55 | 林晚·内心独白 |
| ch8_seg02 u2 | 26 | 4.080s | 4.072s | 5.40 | 9.472 | 5.40–9.55 | 林晚·内心独白 |
| ch8_seg02 u3 | 20 | 3.840s | 3.356s | 10.30 | 13.656 | 10.30–13.75 | 林晚·内心独白 |
| ch8_seg03 u1 | 24 | 4.240s | 4.179s | 0.40 | 4.579 | 0.40–4.70 | 林晚·内心独白 |
| ch8_seg03 u2 | 26 | 4.960s | 4.794s | 5.05 | 9.844 | 5.05–9.95 | 林晚·内心独白 |
| ch8_seg03 u3 | 14 | 2.160s | 1.987s | 10.40 | 12.387 | 10.40–12.55 | 林晚·内心独白 |

响度：
- `ffmpeg -hide_banner -nostats -i clip.wav -filter_complex ebur128=peak=true -f null -` 看每条 integrated。实测修剪后 u1/u2/u3：seg02 ≈ −25.5/−24.1/−26.6 dBFS RMS（统一 +4dB 足够）；seg03 LUFS −26.0/−30.2/−24.9（u2 原音明显小，必须逐条补：+4.5/+8.7/+3.4 dB 才拉齐）。
- 不要盲抄增益；先量后用。最终成片目标 **−18 ~ −14 LUFS，真峰值 ≤ −1 dBTP**。

## 5. ASS + 混音 + 重编码

ASS：`assets/renders/ch8/ch8_seg{SS}_15s.ass` 保留原 header/style（PlayRes 854×480、Microsoft YaHei 28、白字黑描边、底部居中、`{\fad(120,120)}`），3 条 Dialogue 换新文本/时段：
```
Dialogue: 0,0:00:00.40,0:00:04.70,Default,,0,0,0,,{\fad(120,120)}很短的一瞬，不到一秒，可我觉得那一秒被拉得很长。
```
ASS 时间必须两位厘秒，不跨 unit。

提取 v1 原声为 48k stereo wav（注意 AAC 解码常 15.08s，用 `atrim=0:15` 截）：
```powershell
ffmpeg -y -i data/xl/ch8/seg03/_backup_v1/ch8_seg03_15s.v1.mp4 -vn -c:a pcm_s16le -ar 48000 -ac 2 temp/ch8-seg03-inner/orig_audio.wav
```
混音（seg03 实例，G1/G2/G3 是逐条实测后的增益；seg02 为统一 +4dB，无 post −0.5）：
```
ffmpeg -y -i orig_audio.wav -i u1_linwan_inner.wav -i u2_linwan_inner.wav -i u3_linwan_inner.wav -filter_complex
"[0:a]volume=-4dB[bg];
 [1:a]aresample=48000,highpass=f=70,volume=4.5dB,pan=stereo|c0=c0|c1=c0,adelay=400|400[v1];
 [2:a]aresample=48000,highpass=f=70,volume=8.7dB,pan=stereo|c0=c0|c1=c0,adelay=5050|5050[v2];
 [3:a]aresample=48000,highpass=f=70,volume=3.4dB,pan=stereo|c0=c0|c1=c0,adelay=10400|10400[v3];
 [bg][v1][v2][v3]amix=inputs=4:normalize=0:duration=first,
 alimiter=limit=0.84,volume=-0.5dB,atrim=0:15,asetpts=PTS-STARTPTS[a]"
 -map "[a]" -ar 48000 -ac 2 -c:a pcm_s16le mix_final.wav
```
- 先只混音量 `ebur128`；若真峰值 > −1 dBTP，加 post `volume=-0.5dB`（even if integrated 稍降）。
- 重编码必须从这个**无字幕基片** `data/xl/ch8/seg{SS}/concat.mp4`，不是从旧成片（否则旧字幕叠新字幕）：
```
# cwd = E:\Project\web_book_new\assets\renders\ch8
ffmpeg -y -i <abs>/data/xl/ch8/seg03/concat.mp4 -i <abs>/temp/ch8-seg03-inner/mix_final.wav \
  -filter_complex "[0:v]ass=ch8_seg03_15s.ass[v]" -map "[v]" -map 1:a \
  -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15 \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart <temp>/ch8_seg03_15s_v2.mp4
```
- 核 `ffprobe`：15.000s / 854×480 / 24fps / 360f / h264 + aac 48k stereo；再量 `ebur128`。
- 写回：原路径 `assets/renders/ch8/ch8_seg{SS}_15s.mp4` 覆盖；`_preview_u{1,2,3}.png` 用新 mp4 在出声中段抽（seg02 用 1.5/6.5/11.5s；seg03 用 1.5/6.5/11.0s）；`_preview.png` = `_preview_u1.png`。原 v1 仍在 `_backup_v1/`。
- 不要用 `-an`；不要动原始 `concat.mp4`；不要改 `raw/u*.mp4`、`frames[]` 或首帧。

## 6. 验收 / 记账

- `ffprobe`：15.000s、854×480、24/1、360 帧、h264，audio aac 48k stereo。
- `ffmpeg ... -filter_complex ebur128=peak=true`：最终 **−17.2 LUFS / −1.2 dBTP (seg02)**；**−17.9 LUFS / −1.3 dBTP (seg03)**。
- ASR：抽 final 成片 `-vn -ac 1 -ar 16000 pcm_s16le`，用 `E:\Project\voicebox\stt_quicktest\.venv\Scripts\python.exe` 的 faster-whisper `small`（device cpu、compute_type int8、language zh）转写。seg02 三条命中，同音字：低名声→低鸣声、公位→工位、固身→顾深；seg03：那一言→那一眼。ASR 不带标点、同音字需归一后写 `verbatim_after_homophone_normalization:true` 并注明。
- 抽帧（可 `read_image` 看）确认三条新字幕可见且不压脸；接触表可 `ffmpeg -ss 0 -t 15 -vf fps=2,scale=427:240,tile=...`；本技能不重生成口型，别声称已按新规闭唇。
- 工作单追加：
  ```json
  "checks": [
    {"id":"voice-post-ch8_seg03-20261225-01","gate":"xl-dialogue-voice-post","at":"…Z","status":"pass","detail":"…Qwen3-TTS 0.6B 克隆林晚参考音…ASR…响度…$0…"},
    {"id":"stitch-rework-ch8_seg03-20261225-01","gate":"xl-stitch","at":"…Z","status":"pass","detail":"…从 concat.mp4 重烧 3 条…"}
  ]
  ```
  并写 `rework`、`voicePatch`（`engine`、`reference`、`voiceTimingsSec`、`subtitleTimingsSec`、`voiceGainsDb`、`loudness`、`video`、`finalSha256`、`files`、`asr` 等）；`deliverables.voiceNotes`、`deliverables.originalBackup`。
- 跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/ch8_seg{SS}.json` 和 `node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/ch8_seg{SS}.json`；必须 0 警告。
- 最终成片 hash：seg02 `C55FCC4712417D74967CEAA08C885932305F2BAF71BE68C233FBCE35EC2C45B1`（1900130 B）；seg03 `5834EFB16E29510C22951CFEA5073B8FC831CD233D80795AC0B4BAED2874D3F6`（1541394 B）。
- `data/xl/ch8/seg02/voice.md`、`seg03/voice.md` 有完整表格；可直接参考它们 JSON 的 `rework`/`voicePatch` 形状（示例字段，不是 schema 必填）。

## 7. 常见坑
- **参考文本漏字**：Qwen 不吐 EOS → 长时间运行输出怪声；先核对参考音文本，再批量生成。
- **音色不统一**：同一次不要混用不同参考音/不同参考文本；默认就用 `12月25日 (1).mp3` + 固定 ref_text。
- **用 v1 成片当画面**：会叠旧字幕；必须用 `concat.mp4` 无字幕基片。
- **u2 音量小**：逐条量 ebur128、分别增益，不要一个 volume 打天下。
- **真峰值**：`alimiter=0.84` 后 AAC 仍可能 −0.7 dBTP；真峰值超 −1 就再加 post `volume=-0.5dB`（或更多）并重编码量。
- **verify 红「内心独白原文没进 prompt」**：给 `prompt` 追加含原文、含「内心独白」「画外音」「嘴唇闭合、不对口型」的段即可（不要改坏画面主干）。
- **不要声称重做闭唇**：本流程只换字幕/音频后重编码，画面仍是 v1。若用户要严格闭唇或重生成，另走新段/付费流程。
- **IndexTTS-2**：情感更好但实测太慢（加载 372.8s，首条未出）；本轮用户已放弃，不用它做这个技能。

## 8. 整章批量返工（ch9 全章 35 段实例，2026-12-25 晚）

批量脚本落在 `temp/ch{N}-batch-inner/`（ch9 版可直接当模板改章节号/段数）：`backup_all.py`（v1 备份 + hash）→ `probe_words.py`（v1 ASR 词时标，stt_quicktest venv）→ `make_rewrites.py`（第一人称改写 + `skip_units.json`）→ `gen_all.py`（Qwen3-TTS 断点续跑）→ `pipeline.py trim/plan`（修剪 + 空档规划；用 voicebox backend venv，含 numpy/soundfile）→ `render.py`（ASS + 混音 + 成片 + 预览；支持 `overrides.json` 固定起点）→ `asr_all.py`（成片回读）→ `docs.py`（workorder / voice.md / verify.md / beats / prompts）。

- **空档仍用 faster-whisper 词时标**（HALLU 过滤纯旁白段的幻听），别改用能量阈值：HappyWan 原带底噪起伏大，能量法会把环境声误当人声、切出大量假空档。
- **字幕不重叠是硬检查**：v1「字幕」时间多是栅格估时（0.35/5.35/10.35 起），和实际出声 / ASR 时标常常差 1–2 s；按 ASR 空档放 TTS 后，新独白字幕可能压到原对白字幕时段（ASS 两行同位置叠字）。render 完必须做 ASS 事件两两相交 + 重复文本检查；相交时先 `overrides.json` 挪起点到不碰 kept 字幕的空档，其次缩文本重生成，最后才降级成「只改文本不配音」。
- **文本长度预算** ≈ (空档 − 0.2 s) / 0.19 字；实测 Qwen raw 0.14–0.25 s/字（停顿敏感），规划先按 0.19 保守估，出不来再缩字重生成。
- **无空档的 unit**（原音轨人声 / 对白占满）：`skip_units.json` 记一条 → 文本照样改第一人称、`subtitleTimings[].speaker` 保持 `"字幕"`、不配音；voice.md 写「未配音的旁白」。若该 unit 原本有两条以上「字幕」行，先把它们并成一条再写回（否则字幕会重复显示）。
- **prompt 要带完整「内心独白声线」原句**（回音/混响 + 更轻/气声 + 嘴唇/不对口型）：现 `verify-workorder` 会查这些词，漏了会红。
- ch9 实测：86 个旁白 unit / 94 行 → **76 条配音 + 10 条文本-only**；TTS 约 15 s/条（79 条约 25 min）；成片 −17.8 LUFS / TP ≤ −1.5 dBTP；35/35 validate+verify PASS；总花费 $0。
- 遗留事实（非本次改动）：ch9 v1 原对白字幕时间本身就不贴实际出声（差 1–2 s），换文档时没动 kept 对白字幕；以后若重排整章字幕需另案。

## 9. 已出片段二次返工：TTS 重录择优 + 独白字幕括号（ch9 v4，2026-12-26 凌晨）

用户听完成片后点名几条「人物音色偏离比较严重」的独白，并要求内心独白字幕加 `（）`。$0，不重跑 HappyWan。

### 9.1 怎么确认「音色偏离」并择优
- **说话人相似度用 CAM++**（不是 Qwen 自带 speaker encoder：后者把 0.08 和 0.74 的条都打 0.94–0.98，无区分力）：`E:/Project/index-tts/checkpoints/hf_cache/campplus_cn_common.bin`（IndexTTS-2 资产）。代码 `sys.path.insert(0, r'E:\Project\index-tts')` → `from indextts.s2mel.modules.campplus.DTDNN import CAMPPlus; CAMPPlus(feat_dim=80, embedding_size=192)`。
- 特征：`torchaudio.compliance.kaldi.fbank(wav16k, num_mel_bins=80, dither=0, sample_frequency=16000)`，减均值，`model(feat.unsqueeze(0))` → 192 维，L2 归一，余弦。**注意**：voicebox backend venv 的 torchaudio 2.9 `torchaudio.load` 要 torchcodec（没有）→ 用 soundfile 读 + librosa 重采样 16k 再喂 fbank。
- 参照系：`sim_ref` = 与克隆参考音 `assets/renders/ch9/by_segment/12月25日 (1).mp3` 的余弦；`sim_v1mean/max` = 与 5 条 ch9 原声林晚对白（v1 成片按 workorder 时段切 1.3–2.7 s）的余弦。
- 校准结论：ch9 用户点名的 14 条 mean sim_ref **0.365**，其余 62 条 **0.596**（最差 seg14 u3 0.083 / seg24 u2 0.162 / seg22 u1 0.202）→ sim_ref 能抓到「音色偏离」。
- 重录：同参考音 + ref_text、**默认采样**（temperature 0.9 / top_k 50 / top_p 1.0、ICL、`non_streaming_mode=True`）每条 6–14 候选（同句不同次生成 sim_ref 0.20–0.75 波动很大，这是原批次 14 条偏低的根因；择优就是解法）。候选先按 −45 dBFS 修剪算时长，**只保留时长能落进该 unit 空档的**（空档 = v2 的 ASR 词时标 free window；起点可从旧起点往前挪到空档起点）；按 `sim_ref + 0.30·sim_v1mean + 0.10·sim_v1max` 择优。实测 14 条 0.365 → **0.665**（6 条 6 候选就 ≥0.63 达标提前停；seg22/23/24u2 跑了 14 候选；seg23 u2 空档仅 0.96 s、seg24 u2 1.51 s，fit 仅 1 / 11 个，sim 上限被时长卡在 0.567 / 0.526）。
- 验收：14 条新干声 faster-whisper small 回读逐字（同音字归一：程昱→承玉、流言→留言、响起→想起、低低→滴滴、沈瑶→神腰/沈爻）。

### 9.2 字幕括号（ch9 全章 86 条）
- 范围：`speaker=="林晚·内心独白"`（76 条配音）**+** `speaker=="字幕"` 的 10 条「未配音只改文本」第一人称独白也要加（它们是内心独白，只是原音轨无空档没配音）。对白（林晚/顾深/沈瑶/周明/程昱/女同事/男设计师）与手机消息（`林晚（消息）` / `顾深（消息）`）不加。
- 只改显示层：`units[].subtitle`、`subtitleTimings[].text`、ASS；`dialogues[].text`、prompt 引号原文、TTS 干声文本不带括号；`subtitle = "
".join(t['text'] for t in timings)` 重算。
- **不要给旧单补 `params.subtitleConvention="v2"`**：ch9 有手机消息字幕（speaker 带「消息」）但没有 `kind:"message"`，v2 强检会直接 fail 2 段（seg30 u2、seg31 u1）。旧章回改只加括号、不加标记。

### 9.3 重混 + 重编码（在 v3 去背景音乐之后返工时）
- 底床**必须用 v3 去音乐净底床** `temp/ch9-music-scan/segNN_bed_clean.wav`（不能回去用 v1 原音轨，否则音乐回来了）；TTS 逐条 `−21.5 LUFS − lufs(wav)`、`aresample=48000,highpass=f=70,volume,pan=stereo,adelay=<起点ms>`；`amix normalize=0`；post 到 −17.8 LUFS；`alimiter limit=0.84:level=0`；`atrim=0:15`；从 `data/xl/ch{N}/segNN/concat.mp4` + 新 ASS 重编码（crf20 / 24fps / AAC 192k）。
- 备份 `data/xl/ch{N}/segNN/_backup_v3/`（v3 mp4/ass/workorder/voice/verify/beats/prompts；被替换的旧 TTS 干声放 `_backup_v3/voice/`）。新增 `checks[]` id `voice-post-ch{N}_seg{SS}-20261226-01` / `stitch-rework-ch9_seg{SS}-20261226-01`；`voicePatch.subtitleParens`、`voicePatch.innerRegen`（含每 unit simRefBefore/After、候选数、时长/起点变化）；`rework.v4`。
- 脚本模板 `temp/ch9-inner-v3/`：`refs_and_embed.py`（Qwen encoder，仅参考）→ `campplus_eval.py`（旧 76 条 sim 基线）→ `gen_selected.py`（候选生成 + 打分 + fit，断点续跑）→ `select_apply.py`（择优、修剪写回 `assets/renders/chN/segNN/voice/`、更新 `voice_meta`、算新起点/字幕 end）→ `apply_v3.py`（括号 + ASS + 重混 + 重编码 + 备份 + 工作单）→ `docs_v3.py`（voice.md/verify.md/beats/prompts）→ `post_check.py`（35× validate+verify + ASS 括号/对白误加检查）。
- 坑：`torchaudio.load` 在 voicebox venv 要 torchcodec；生成会与 7862 Qwen WebUI 抢显存（可先 `taskkill` 7862，省 ~2.3 GB）；长句（22 字）一次生成 20–25 s、短句 8–12 s；`subtitleTimings` 的 `end` 是 `voice_end+0.13` 且要 ≤ unit_end−0.05 和 ≤ 下一条 kept 字幕 start−0.03。
