# 15 秒拼接 + 烧字幕 SOP（xl-stitch）

## 输入

- 3 条通过验收的 clip：`assets/renders/ch7/seg02/raw/u1.mp4` … `u3.mp4`（约 5.04s/条）
- `workorder.units[].subtitle`；默认字幕只放在对应 unit 的时间窗内

## 1. 每条裁到 5.000 秒，统一画幅/帧率

```bash
ffmpeg -y -i u1.mp4 -vf "scale=854:480,fps=24" -t 5 -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -an data/xl/ch7/seg02/u1.trim.mp4
# u2、u3 同理
```

如果原片带环境音（先 ffprobe 看有没有音频流），去掉 `-an` 并加 `-c:a aac -b:a 128k -ar 48000 -ac 2 -t 5`；三条都保留或都不保留，最后合成时统一。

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

## 4. 烧字幕 + 截 15.000

在 `assets/renders/ch7` 目录下执行（避免 Windows 盘符冒号在滤镜里转义）：

```bash
ffmpeg -y -i <concat.mp4 绝对或相对路径> -vf "ass=ch7_seg02_15s.ass" -c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15 -c:a aac -b:a 128k ch7_seg02_15s.mp4
```

若要更精确：`-t 15.000` + `-movflags +faststart`。

## 5. 验收（写 checks）

```bash
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate,codec_name,codec_type -of json ch7_seg02_15s.mp4
ffmpeg -y -ss 12 -i ch7_seg02_15s.mp4 -frames:v 1 -q:v 2 ch7_seg02_15s_preview.png
```

- duration = 15.000 ± 0.05
- width × height = 854 × 480（或当前画幅 480p）
- 视频流 h264、音频流 aac（如有）
- preview 帧看字幕完整、不压脸、不超安全区

## 写回

- `checks[] += {id:"stitch-...", gate:"xl-stitch", at, status:"pass", detail:"3×5.000s → 15.000s / 854x480 / h264 / 字幕2条"}`
- `units[].subtitle` 不动；`stage="stitched"`、`next=["xl-production-log","xl-verify-evolve"]`
