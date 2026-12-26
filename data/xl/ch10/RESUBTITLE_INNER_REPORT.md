# 第10章 · 内心独白字幕加全角括号（批量重烧）

- 执行时间：2026-12-26 05:52:23 +0800
- 触发：旧章内心独白字幕要和角色台词区分——内心独白字幕整行加全角圆括号，对白与手机消息不加括号。
- 做法：只认 `dialogues[].kind == "inner"`（常规：`subtitleTimings[].text` 的原文与它相等）；整行加全角括号，原标点/引号/破折号保留在括号内，例如 `（但我的心跳不听话。）`。一条独白被拆成多条时序字幕时，按「speaker 内心独白 + 按序拼接仍等于 inner 原文」校验，每个片段各自整行包括号，不改时序。已带括号的行原样跳过，不重复加。
- 只改字幕文本载体：`units[].subtitle`、`units[].subtitleTimings[].text`、`.ass`、重烧后的 15s 成片、预览。**没有改** `dialogues[].text`、`prompt`、首帧、clips、音频、`attempts[]`、`costUsd`、`stage`、`next`、`route`。
- 费用 **$0**：没有调用任何生成模型；`attempts[]` 不变。旧成片 AAC 音轨 `-c:a copy` 原样直拷，逐段 audio stream SHA-256 与旧成片一致。
- 画源：`data/xl/ch10/segNN/concat.mp4`（未烧字幕的三段拼接源）。
- 成片规格：15.000s / 854×480 / 24fps / h264 yuv420p + AAC 48kHz 2ch。
- 范围：第10章本次 **21** 段有改动；本批涉及内心独白字幕行 **48** 条（来自 **48** 条 kind:"inner" 独白原文），本次新加括号 **48** 条，原有括号（跳过）**0** 条。原 counts：对白 41 条、手机消息 0 条、旧「字幕」旁白 0 条。`subtitle` 多行 unit 只包内心独白行，其他行原样。
- 未改段：seg10（3 条对白）、seg19（5 条对白）只有 `kind:"spoken"`，无 `kind:"inner"` → SKIP；不在 21 段 / 48 行内，不重烧、不备份、不写 check，画布节点也未动。
- 本批无拆行独白、无消息卡：48 条 `kind:"inner"` 原文 ↔ 48 条 `subtitleTimings[].text` 一一对应；对白 41 条不加括号，ASS 共 89 行。
- 未改 `params.subtitleConvention`：本技能只按 `kind:"inner"` 补字幕括号，不把旧单整体升级 v2、不改手机消息 kind。

## 逐段核对

| 段 | 本次新加括号 | 原有括号 | 本段独白字幕行 | ASS 行数 | 时长 | 成片大小 旧→新 (B) | 音轨流 SHA-256(前12) | 重抽预览 |
|---|---:|---:|---:|---:|---:|---:|---|---|
| 01 | 3 | 0 | 3 | 3 | 15.000s | 1576587→1580495 | `4d57e40f3e0e` | 4 张 |
| 02 | 2 | 0 | 2 | 4 | 15.000s | 1663185→1666740 | `0ccdb52a38ff` | 5 张 |
| 03 | 3 | 0 | 3 | 4 | 15.000s | 1658047→1664693 | `313c85561685` | 5 张 |
| 04 | 3 | 0 | 3 | 4 | 15.000s | 1577899→1581914 | `ff1c51030421` | 5 张 |
| 05 | 2 | 0 | 2 | 6 | 15.000s | 1481373→1483349 | `bc27e5ba80aa` | 7 张 |
| 06 | 2 | 0 | 2 | 4 | 15.000s | 1353902→1355082 | `3e3e0eebd56a` | 5 张 |
| 07 | 3 | 0 | 3 | 6 | 15.000s | 1489671→1496941 | `afa150354b6b` | 7 张 |
| 08 | 1 | 0 | 1 | 3 | 15.000s | 1483314→1488153 | `69d9bddbedde` | 4 张 |
| 09 | 1 | 0 | 1 | 5 | 15.000s | 1550844→1551698 | `867aa776b606` | 6 张 |
| 11 | 2 | 0 | 2 | 5 | 15.000s | 1482146→1483461 | `220aa8cf6b69` | 6 张 |
| 12 | 1 | 0 | 1 | 6 | 15.000s | 1472733→1472984 | `5bf084e87481` | 7 张 |
| 13 | 1 | 0 | 1 | 5 | 15.000s | 1304539→1305464 | `25d3377735f2` | 6 张 |
| 14 | 3 | 0 | 3 | 5 | 15.000s | 1516177→1521993 | `7c3b9e691a77` | 6 张 |
| 15 | 2 | 0 | 2 | 5 | 15.000s | 1616327→1619882 | `edb69902c5b7` | 6 张 |
| 16 | 2 | 0 | 2 | 4 | 15.000s | 1560386→1566258 | `19f5f47e6b6b` | 5 张 |
| 17 | 3 | 0 | 3 | 3 | 15.000s | 1386672→1390370 | `3c20a916ae79` | 4 张 |
| 18 | 2 | 0 | 2 | 5 | 15.000s | 1316081→1318757 | `904adccf32b1` | 6 张 |
| 20 | 3 | 0 | 3 | 3 | 15.000s | 1361132→1364243 | `b323dcf982ae` | 4 张 |
| 21 | 3 | 0 | 3 | 3 | 15.000s | 1479439→1483365 | `54c088882666` | 4 张 |
| 22 | 3 | 0 | 3 | 3 | 15.000s | 1246237→1248818 | `f2a87c596a22` | 4 张 |
| 23 | 3 | 0 | 3 | 3 | 15.000s | 1758184→1768620 | `c3a5cf30f304` | 4 张 |
| **合计** | **48** | **0** | **48** | **89** | 21×15s | | | |

## 验证

- 逐段 `ffprobe`：时长/分辨率/帧率/编码/音轨全部符合上表。
- 逐段 `audio_stream_hash(candidate) == audio_stream_hash(old final)`：AAC 音轨逐包未变（-c:a copy）。
- 逐段解析 ASS：`Dialogue` 纯文本（去覆盖标签）序列 == 应渲染的 `subtitleTimings`（普通字幕取 `text`，消息卡取 `displayText`）；消息卡 `render:false` 的原画面气泡不叠字幕、不参与 ASS 对比，也不加括号；ASS 带括号行数 == workorder inner 行数。
- 逐段比对 workorder：除 `updatedAt`、新增 `checks[]` 记录、`subtitle`/`subtitleTimings[].text` 之外无内容差异；同批 Canvas 同步只更新 `deliverables.openTvAssetId/RelativePath/Sha256` 三个画布资产指针（若做了画布同步），`dialogues` 原文、prompt、costUsd、attempts 全部未动。
- 重抽全部字幕中点 QA 帧：逐条看括号是否全角、是否在 854×480 安全区内、有无换行/裁切。各段交付预览在 `assets/renders/ch10/`；对照拼图在 `temp/xl-subtitle-parens/ch10/qa/`。
- 脚本内置 `--check` 已通过；再跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs` 与 `verify-workorder.mjs` 全段复核（摘要存 `temp/xl-subtitle-parens/ch10/verify-node-summary.txt` 可选）。

## 留档 / 回滚

- 旧版按原相对路径备份在 `data/xl/ch10/_backup_subtitle_v1/`（mp4 / ass / preview / workorder；有 `subtitle-timings.json` 的段也备份）。
- 脚本：`.dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py`。
- 回滚：`python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 10 --restore`（恢复备份并移除本次报告）。
- 中间候选与 QA：`temp/xl-subtitle-parens/ch10/build/`、`temp/xl-subtitle-parens/ch10/qa/`。

## 执行后验收补充

- `validate-workorder.mjs`：23/23 PASS（schema + route/next 不变量）。
- `verify-workorder.mjs`：21/23 PASS（0 警告）；**seg01 未通过 6 项、seg02 未通过 4 项**。失败全是改前已存在的旧 prompt 静态断言：u* prompt 的内心独白没写「更重的回音/混响」与「与对白有别的声线（更轻/更内收/气声）」。用本批备份的改前工作单（`_backup_subtitle_v1/data/workorders/ch10_seg01.json`、`ch10_seg02.json`）直接重跑 verify 复现同样失败；这是 10 章最早两段早于声线新规的历史遗留，**不是本批字幕改动引入**，本技能按硬规则不改 prompt。
- 证据：`temp/xl-subtitle-parens/ch10/verify-node-summary.txt`；成片/ASS/工作单字幕字段复核未发现其它问题。

## OpenTV 章节画布同步

- 同批 $0 用本机 OpenTV API 上传 21 段新成片 → 替换章节画布 `proj-2532c180 / canvas-1` 的 `s{SS}-final.outputAssets` → 逐段回读 sha256/size 与本地新成片一致；seg10 / seg19 无独白未动，节点 sha 仍等于本地未改的成片。
- workorder 的 `deliverables.openTvAssetId/openTvAssetRelativePath/openTvAssetSha256` 新增指向新 asset（只加这三个指针，`updatedAt` 与其它字段未动）；其它 deliverables 字段不变。
- 当前 canvasRevision：`411dd0649bb25c7cb9af3130531bd33a024b1691229f8fbd734bd0bbdb71f282`（旧 `85c04acfd4bbec7290938185aaf01b762d8425f413ffd6875315c6b04e8c09ec`；快照 `temp/xl-subtitle-parens/ch10/canvas-after.json`）。
- 画布回滚：`node temp/xl-subtitle-parens/ch10/sync_canvas.mjs --restore`（恢复 `s*-final.outputAssets` 与这份 workorder 的 deliverables 指针；本地成片回滚仍用 `resubtitle_inner_parens.py --chapter 10 --restore`）。旧画布快照：`data/xl/ch10/_backup_subtitle_v1/canvas-before.json`。

| 段 | 新 asset | relativePath | 字节 |
|---|---|---|---:|
| 01 | asset-1f16b327 | `assets/videos/ch10_seg01_15s-f8390a.mp4` | 1580495 |
| 02 | asset-a9d2ae47 | `assets/videos/ch10_seg02_15s-6b715d.mp4` | 1666740 |
| 03 | asset-a4474bf8 | `assets/videos/ch10_seg03_15s-b758b8.mp4` | 1664693 |
| 04 | asset-7cdfea66 | `assets/videos/ch10_seg04_15s-4af79c.mp4` | 1581914 |
| 05 | asset-8c1c1226 | `assets/videos/ch10_seg05_15s-aec593.mp4` | 1483349 |
| 06 | asset-49cbef22 | `assets/videos/ch10_seg06_15s-1b1e05.mp4` | 1355082 |
| 07 | asset-ad32c4de | `assets/videos/ch10_seg07_15s-30fa1c.mp4` | 1496941 |
| 08 | asset-06ba2172 | `assets/videos/ch10_seg08_15s-4a18c3.mp4` | 1488153 |
| 09 | asset-892db6ba | `assets/videos/ch10_seg09_15s-e5b16f.mp4` | 1551698 |
| 11 | asset-cad4caca | `assets/videos/ch10_seg11_15s-207b50.mp4` | 1483461 |
| 12 | asset-288b23b8 | `assets/videos/ch10_seg12_15s-ce8493.mp4` | 1472984 |
| 13 | asset-24187cd2 | `assets/videos/ch10_seg13_15s-c63e5c.mp4` | 1305464 |
| 14 | asset-37cddbf1 | `assets/videos/ch10_seg14_15s-96615e.mp4` | 1521993 |
| 15 | asset-3dbde7cc | `assets/videos/ch10_seg15_15s-bb7bdf.mp4` | 1619882 |
| 16 | asset-1409c94e | `assets/videos/ch10_seg16_15s-0fd765.mp4` | 1566258 |
| 17 | asset-7ca01957 | `assets/videos/ch10_seg17_15s-6c195d.mp4` | 1390370 |
| 18 | asset-6477d564 | `assets/videos/ch10_seg18_15s-47420b.mp4` | 1318757 |
| 20 | asset-b1f9c314 | `assets/videos/ch10_seg20_15s-113f4d.mp4` | 1364243 |
| 21 | asset-f9a4f383 | `assets/videos/ch10_seg21_15s-e9bc2e.mp4` | 1483365 |
| 22 | asset-91794cbe | `assets/videos/ch10_seg22_15s-a279ae.mp4` | 1248818 |
| 23 | asset-5465726e | `assets/videos/ch10_seg23_15s-9caaef.mp4` | 1768620 |
