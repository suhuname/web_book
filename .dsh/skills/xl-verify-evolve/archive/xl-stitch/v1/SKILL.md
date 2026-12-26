---
name: xl-stitch
description: 3条5秒拼成15秒，烧字幕核时长。
version: 1
---

# xl-stitch

> 只做：3 条已 pass 的 5 秒 clip → 裁到 5.000 → 拼 15.000 秒 → 烧 ASS 字幕 → 出成片。

## 接口卡
- **读**：`workorder.units[].subtitle`、`clips[]`（必须全 pass）、`params.aspectRatio`
- **写**：`.ass`、`assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4`、`..._preview.png`；`stage="stitched"`；`next=["xl-production-log","xl-verify-evolve"]`
- **不做**：不生成视频、不改字幕内容（只排版/时间）、不重新验收内容。

## 步骤
1. 前置：3 条 clip 全部 `pass`；缺一条回 `xl-clip-review`。
2. 每条裁到 **5.000 秒**（`-t 5`；原片通常 5.04s），按 u1→u2→u3 concat → 15.000s；统一分辨率 854×480（或当前画幅）与帧率。
3. 字幕：`assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass`，`PlayResX/Y` 跟成片走；480p 字号 28，白字黑描边，居中下方，安全区 30px；ASS 时间**必须两位厘秒**（`0:00:00.50`）；u1、u2 各一条台词，u3 无台词就不放字。
4. 用 ffmpeg 烧录：`-vf "ass=..."`，`-c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15`。
5. ffprobe 核 duration=15.000 / width×height / fps / 音轨；抽字幕帧 → `_preview.png`。
6. `checks[]` 写 `gate="xl-stitch"` pass；`stage="stitched"`、`next=["xl-production-log","xl-verify-evolve"]`。

## 硬规则
- 只换字幕走 recipe `resubtitle-only.md`，不重新生成。
- 成片必须 15.000s（误差 ≤0.05s）；字幕完整可读不压脸；旧版先留档。
- 详细命令见 `references/stitch-sop.md`。
