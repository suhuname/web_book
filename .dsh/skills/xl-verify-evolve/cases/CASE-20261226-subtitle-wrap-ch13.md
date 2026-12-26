# CASE-20261226 · 长字幕换行（只改 ASS 显示层，$0 重烧）

## 触发

2026-12-26 晚，用户贴 ch13 seg06 首句字幕截图（「【星澜文化的团队被安排在靠前的桌位。…】」左右出屏）：「其他没有问题就是字幕过长，会超出屏幕，这种可以换行处理，不用重新生成视频，用脚本改下字幕就行」。

## 定位

- 字幕是 stitch 一次烧进成片的：854×480，Microsoft YaHei 28px，MarginL/R 30 → 安全宽 794px；seg06–10 有 7 行超过 760px（最大 1204px），中文无空格、libass 没断行 → 出屏。
- 不是台词 / 配音问题，不需要重生成任何 clip；只需改 ASS 显示层并重烧。

## 处理（只改显示层）

- 在字词边界断行：只允许在 `。，、；：！？` 或右括号后插 ASS 硬换行 `\N`（下一行不以标点起头）；Microsoft YaHei 28 实测宽度，单行 ≤760px；DP 先最少行数、再尽量均分。7 行：
  - seg06 u1: 1204 → 672 / 532；seg06 u2: 868 → 448 / 420；
  - seg07 u2: 812 → 560 / 252；seg08 u2: 784 → 504 / 280；
  - seg09 u1: 924 → 448 / 476；seg09 u2: 840 → 504 / 336；
  - seg10 u1: 1148 → 672 / 476。
- **不改** `dialogues[].text` / `subtitleTimings[].text` / 时间码 / 台词 / prompt；只在 `.ass` 文本里加 `\N`。
- 从既有 `data/xl/ch13/segXX/concat.mp4` + 旧成片音轨 `-c:a copy` 重烧 → 15.000s / 854×480 / 24fps h264+AAC；音轨流 MD5 与旧成片一致；`preview.png` + `preview_u1..uN.png` 全部重出（第一句写两份）。旧 ASS / 成片留 `data/xl/ch13/segXX/_backup_subtitle_v1/`。$0、不新增 attempts、costUsd 不变。
- **seg06 原成片被 PotPlayer 占用**：不杀播放器；曾暂存 `assets/renders/ch13/ch13_seg06_15s_wrap.mp4` 并把 `deliverables.finalPath` 指到它（其余 4 段原地覆盖）。用户关闭 PotPlayer 后，已换回规范名 `ch13_seg06_15s.mp4`（hash 同、删 wrap、deliverables 已恢复）。

## 技能改动

| 技能 | before | after |
|---|---|---|
| xl-verify-evolve | 9：ASS `plainAss` 直接 includes 原文 / 括号 | 10：`plainAss` 先 `.replace(/\\N/g,'')` 再去比原文 / 括号；verify-spec 记「ASS 显示层换行」；别用这个容忍真丢括号 / 原文 |
| xl-stitch | 12：只有一句一行烧字幕 | 13：stitch-sop §7 长字幕换行规范（标点后断、≤760px、仅 ASS、音轨 MD5 不变、preview 两份、播放器占用另存 `_wrap`） |
| STATUS / CHANGELOG | — | 顶部注明；旧 SKILL 归档 xl-verify-evolve/v9、xl-stitch/v12 |

## 证据

- 重新 validate-workorder + verify-workorder：5/5 通过（0 warn）。
- 成本：`$0.1585` 不变；`attempts` 无新增；`updatedAt` / `checks[]` 加 `gate:"xl-stitch"` 的 subtitle-wrap 记录。
- 图像：`assets/renders/ch13/ch13_seg06_15s_preview.png` 已见两行（672/532）完整在屏内；`preview_u1.png` 同步。
- 脚本：`temp/xl-ch13-rest/wrap-subtitles.py`、`wrap-plan.py` → `wrap-plan.txt`、`wrap-report.json`；报告 `data/xl/ch13/BATCH_REPORT_06-10.md` 末尾追加。
