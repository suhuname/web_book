# 15 秒拼接 + 烧字幕 SOP（xl-stitch）

## 输入

- 3 条通过验收的 clip：`assets/renders/ch7/seg02/raw/u1.mp4` … `u3.mp4`（约 5.04s/条）
- `workorder.units[].subtitle`；默认字幕只放在对应 unit 的时间窗内

## 1. 每条裁到 5.000 秒，统一画幅/帧率

```bash
ffmpeg -y -i u1.mp4 -vf "scale=854:480,fps=24" -t 5 -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -an data/xl/ch7/seg02/u1.trim.mp4
# u2、u3 同理
```

**默认 `subtitle-only`：不管原片有没有音轨，一律 `-an` 去掉**（HappyWan 自带的是模型音轨，常是跨段不连贯的 BGM；2026-12-25 用户决定后续成片不加背景音乐）。不要去掉 `-an`，把模型音轨带进成片。`audioPolicy` 非 `subtitle-only`（`native-dialogue` / `native-soundscape` / `native-audio`）时，有原声的 unit 一律保留其已有音轨（人声、环境 bed / 拟音不能因无台词就丢），去掉 `-an` 并加 `-c:a aac -b:a 128k -ar 48000 -ac 2 -t 5`；这些策略也不配乐。有 `bridges[]` 时必须全 `status="pass"` 才拼，拼接就是原 3×5.000s 硬切，不另加过渡帧 / 叠化。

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
- 句子停留时长按字数给足（约 4–6 字/秒）；字幕结束 ≥ 下一 unit 切入前 0.1–0.2s。u3 无台词不加字。

## 4. 烧字幕 + 截 15.000

在 `assets/renders/ch7` 目录下执行（避免 Windows 盘符冒号在滤镜里转义）：

```bash
ffmpeg -y -i <concat.mp4 绝对或相对路径> -vf "ass=ch7_seg02_15s.ass" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15 -an ch7_seg02_15s.mp4
```

默认 `subtitle-only` 必须带 `-an`（静音，无音轨）。只有 `native-*` 策略才把 `-an` 换成 `-c:a aac -b:a 128k`（保留原声，仍不配乐）。若要更精确：`-t 15.000` + `-movflags +faststart`。

## 5. 验收（写 checks）

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate,codec_name,codec_type -of json ch7_seg02_15s.mp4
ffmpeg -y -ss 12 -i ch7_seg02_15s.mp4 -frames:v 1 -q:v 2 ch7_seg02_15s_preview.png
```

- duration = 15.000 ± 0.05
- width × height = 854 × 480（或当前画幅 480p）
- 视频流 h264；`subtitle-only` 应**没有音频流**（有音轨就重拼），`native-*` 才有音频流 aac
- preview 帧看字幕完整、不压脸、不超安全区

## 写回

- `checks[] += {id:"stitch-...", gate:"xl-stitch", at, status:"pass", detail:"3×5.000s → 15.000s / 854x480 / h264 / 字幕2条"}`
- `workorder.deliverables = {finalPath, subtitlePath, previewPath}`（三件路径相对项目根）
- `units[].subtitle` 不动；`stage="stitched"`、`next=["xl-production-log","xl-verify-evolve"]`

## 6. 音轨 QC（audioPolicy 非 subtitle-only 才跑）

```bash
node .dsh/skills/xl-stitch/scripts/audio-qc.mjs data/workorders/<id>.json
```

- 用 `ffmpeg ebur128=peak=true` 实测每条 clip 与成片的 integrated LUFS / true peak（只量，不改音频）。
- **fail**（不写 stitched）：有文件没有音轨；任一 true peak > **−1 dBFS**（削波风险）。
- **warn**：成片 integrated 不在 **−18 ~ −14 LUFS**；相邻 clip 的 integrated 差 > **3 LU**（跨 clip 响度一致 / `audioHandoff:"continuous-bed"`）。
- 结果写 `checks[]`：`gate="xl-stitch-audio"`，`status: pass|warn|fail`，detail 带数字（如 `u1 -31.6 LUFS / final -31.6 LUFS / peak -5.4`）。
- 要不要 loudnorm / 混音 / 配乐先报方案等用户确认；本技能只量不改音。
