# 15 秒拼接 + 烧字幕 SOP（xl-stitch）

## 输入

- 3 条通过验收的 clip：`assets/renders/ch7/seg02/raw/u1.mp4` … `u3.mp4`（约 5.04s/条）
- `workorder.units[].subtitle`；默认字幕只放在对应 unit 的时间窗内

## 1. 每条裁到 5.000 秒，统一画幅/帧率

```bash
ffmpeg -y -i u1.mp4 -map 0:v:0 -map 0:a:0 -vf "scale=854:480,fps=24" -t 5 -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -c:a aac -b:a 128k -ar 48000 -ac 2 data/xl/ch7/seg02/u1.trim.mp4
# u2、u3 同理
```

**默认保留原带音轨**（2026-12-25 纠偏）：HappyWan 原带里有人物台词、环境声／拟音，每条 clip 有音轨就保留——去掉 `-an`，加 `-c:a aac -b:a 128k -ar 48000 -ac 2 -t 5`；原本没有音轨才留空，不硬造。用户说的是**不另配乐／不叠 BGM**（跨 5 秒 / 15 秒会不连贯），不是要成片无声；`subtitle-only` 只是「不额外做 native 声音设计」，绝不能 `-an` 丢音轨（v6 已纠正）。`audioPolicy` 非 `subtitle-only`（`native-dialogue` / `native-soundscape` / `native-audio`）时同样保留所有已有音轨（人声、环境 bed / 拟音不能因无台词就丢），也不配乐。有 `bridges[]` 时必须全 `status="pass"` 才拼，拼接就是原 3×5.000s 硬切，不另加过渡帧 / 叠化。

## 2. concat

`list.txt`（放 data/xl/ch7/seg02/）：

```text
file 'u1.trim.mp4'
file 'u2.trim.mp4'
file 'u3.trim.mp4'
```

```bash
ffmpeg -y -f concat -safe 0 -i list.txt -c copy concat.mp4
```

## 3. ASS 字幕

`assets/renders/ch7/ch7_seg02_15s.ass`（480p）：

```text
[Script Info]
ScriptType: v4.00+
PlayResX: 854
PlayResY: 480
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Microsoft YaHei,28,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,1,0,1,2,1,2,30,30,28,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.40,0:00:04.60,Default,,0,0,0,,{\fad(120,120)}你怎么知道我的口味？
Dialogue: 0,0:00:05.40,0:00:09.80,Default,,0,0,0,,{\fad(120,120)}面试那天你拿着的咖啡杯上写着订单标签。
```

**时间必须是两位厘秒**（`0:00:05.40`）；写成 `.400` / `.000` libass 不渲染。

## 3b. 字幕入点：跟实际开口帧，不跟 3 秒节拍

- 先把 clip 每 0.4–0.5 秒抽一帧看动作 / 口型（`-ss 2.0 -t 3.2 -i u1.mp4 -vf "fps=2.5,scale=427:-1,tile=4x2" -frames:v 1 tail_sheet.jpg`）。
- ch7_seg02 实测：u1 的「犹豫 → 抬眼 → 开口」里，0–2.8s 是低头犹豫，约 3.0s 才开口；最初按节拍写 0.40–4.60s 太早，最终改 **2.80–4.80s** 才跟口型对上。
- 句子停留时长按字数给足（约 4–6 字/秒）；字幕结束 ≥ 下一 unit 切入前 0.1–0.2s。无 `subtitle` 的 unit 才不加字。
- **2026-12-25 晚起**：角色内心独白（`dialogues[].kind:"inner"`，第一人称、画外音）也要上字幕；入点对画外音实际起点（听校 / 波形或字幕时间表），不是对口型。对白按开口帧。

## 4. 烧字幕 + 截 15.000

在 `assets/renders/ch7` 目录下执行（避免 Windows 盘符冒号在滤镜里转义）：

```bash
ffmpeg -y -i <concat.mp4 绝对或相对路径> -vf "ass=ch7_seg02_15s.ass" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15 -c:a aac -b:a 128k -ar 48000 -ac 2 ch7_seg02_15s.mp4
```

默认保留原带音轨：不要 `-an`，用 `-c:a aac -b:a 128k -ar 48000 -ac 2`（原带无音轨才允许无音轨）；不另配乐。若要更精确：`-t 15.000` + `-movflags +faststart`。

## 5. 验收（写 checks）

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate,codec_name,codec_type -of json ch7_seg02_15s.mp4
ffmpeg -y -ss 12 -i ch7_seg02_15s.mp4 -frames:v 1 -q:v 2 ch7_seg02_15s_preview.png
```

- duration = 15.000 ± 0.05
- width × height = 854 × 480（或当前画幅 480p）
- 视频流 h264；clip 带原声时成片**必须有 AAC 音频流**（没了就是丢音轨，重拼）；原本无音轨才允许没有音频流
- preview 帧看字幕完整、不压脸、不超安全区

## 写回

- `checks[] += {id:"stitch-...", gate:"xl-stitch", at, status:"pass", detail:"3×5.000s → 15.000s / 854x480 / h264 / 字幕2条"}`
- `workorder.deliverables = {finalPath, subtitlePath, previewPath}`（三件路径相对项目根）
- `units[].subtitle` 不动；`stage="stitched"`、`next=["xl-production-log","xl-verify-evolve"]`

## 6. 音轨 QC（clip 带音轨或 audioPolicy 非 subtitle-only 时跑）

```bash
node .dsh/skills/xl-stitch/scripts/audio-qc.mjs data/workorders/<id>.json
```

- 用 `ffmpeg ebur128=peak=true` 实测每条 clip 与成片的 integrated LUFS / true peak（只量，不改音频）。
- **fail**（不写 stitched）：有文件没有音轨；任一 true peak > **−1 dBFS**（削波风险）。
- **warn**：成片 integrated 不在 **−18 ~ −14 LUFS**；相邻 clip 的 integrated 差 > **3 LU**（跨 clip 响度一致 / `audioHandoff:"continuous-bed"`）。
- 结果写 `checks[]`：`gate="xl-stitch-audio"`，`status: pass|warn|fail`，detail 带数字（如 `u1 -31.6 LUFS / final -31.6 LUFS / peak -5.4`）。
- 要不要 loudnorm / 混音 / 配乐先报方案等用户确认；本技能只量不改音。
