---
name: xl-subtitle-parens
description: 旧章内心独白字幕批量补全角括号并重烧。
version: 2
---

# xl-subtitle-parens

> 只做：给旧章已登记的 `kind:"inner"` 内心独白字幕整行补全角圆括号，并只重烧字幕；$0，不重生成、不补录。

## 接口卡
- **读**：`data/workorders/ch{N}_seg{SS}.json` 的 `dialogues[].kind=="inner"`、`units[].subtitle`、`subtitleTimings`；`data/xl/ch{N}/seg{SS}/concat.mp4`（无字幕基片）、`assets/renders/ch{N}/` 现有 `.ass` / 成片 / 预览。
- **写**：`subtitle` / `subtitleTimings[].text` 中独白行的全角括号；`assets/renders/ch{N}/ch{N}_seg{SS}_15s.{ass,mp4}`、预览；工作单 `checks[]`（id=`resubtitle-inner-parens-v1`）+ `updatedAt`；`data/xl/ch{N}/RESUBTITLE_INNER_REPORT.md`、`data/xl/ch{N}/_backup_subtitle_v1/`（该目录已被前一批字幕重烧占用时，本批用独立 `--backup-dir data/xl/ch{N}/_backup_subtitle_parens_v1`）。
- **不做**：不改 `dialogues[].text`、prompt、clips、首帧、音轨、`costUsd`、`attempts[]`、`stage`、`next`、`route`；不把旧「字幕」旁白或手机消息当内心独白；不设 `subtitleConvention`；不调用生成模型。

## 步骤
1. **核源**：用 `.dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter N --build` 拆候选。确认 `kind:"inner"` 原文与 `subtitleTimings` 对应：普通一条对一条；消息卡用 `displayText`（`render:false` 不叠、不比、不加）；一条 inner 拆多条 timing 时按 speaker 内心独白 + 按序拼接等于原文校验，各片段各包 `（）`。已带括号跳过，无 inner 的段 SKIP 不重烧。
2. **预演**：可加 `--only 01,02` 只建指定段；候选在 `temp/xl-subtitle-parens/chN/build/`。看每段 `meta` 与 ffprobe：15.000s / 854×480 / 24fps / h264 yuv420p + AAC 48k 2ch；AAC 流 SHA-256 必须同旧成片。
3. **看候选**：读 `build/segSS/previews/*_preview_s*.png` 或 `qa/` 拼图，逐条确认括号为全角、长行仍在安全区、无裁切；不对就停手，别 apply。
4. **应用**：`... --chapter N --apply`。先备份旧 mp4 / ass / preview / workorder（有 `subtitle-timings.json` 也备份）到 `_backup_subtitle_v1/`，再替换候选、写新工作单、内置复核、写报告。该目录已存在时用 `--backup-dir` 另指（`--apply/--check/--restore` 必须同一个）；已有备份会拒绝重跑。
5. **验收**：脚本内置 `--check` 已核 workorder 只有 `subtitle` / `subtitleTimings[].text` 变化（另允许同批画布同步改 `deliverables.openTvAsset*` 指针）且 ASS 与应渲染 timings 逐条相等；再跑该章各段 `validate-workorder.mjs` + `verify-workorder.mjs`。要退回旧版：`... --chapter N --restore [--backup-dir …]`。

## 硬规则
- 只按 `dialogues[].kind=="inner"` 认独白；括号只包 `subtitle` / `subtitleTimings[].text` / ASS 的整行，原标点/引号/破折号留在括号内（`（我……）`）；一条原文拆多条 timing 时逐片段各包一对。对白、手机消息（含 `render:false` 内嵌气泡）、`speaker:"字幕"` 旧旁白一律不加。
- 括号绝不进 `dialogues[].text` 或 prompt 引号原文；它们会让生成/校验对不上原文。
- 重烧只从 `concat.mp4` 取视频，音频从旧成片 `-c:a copy`；不能从旧成片取画面（已烧旧字幕），不能丢音轨或重编码音频。
- 只换字幕：不增 `attempts[]` / 不改 `costUsd` / 不升级模型；不改已出 v2 的 `subtitleConvention`。原已带括号的行原样，重复运行必须幂等。
- 旧「字幕」旁白不是角色内心独白：不自动改文本/加括号/补录；要改是另一项用户确认任务（`xl-narration-to-inner`）。

细则（适用边界、字段、命令、回归夹、留档）见 `references/subtitle-parens-sop.md`。
