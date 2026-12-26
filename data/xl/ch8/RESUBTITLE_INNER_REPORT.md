# 第八章 · 内心独白字幕加全角括号（批量重烧）

- 执行时间：2026-12-26 03:02:25 +0800
- 用户要求：「第八章的字幕用脚本批量改下，角色内心独白要和角色台词区分开来，内心独白的字幕要加一个 （） 括起来。」
- 做法：按 `dialogues[].kind == "inner"`（即 `speaker == "林晚·内心独白"` 的 timings）给内心独白字幕整行加全角圆括号，原有标点/引号/破折号保留在括号内；例如 `（但我的心跳不听话。）`。对白、手机消息不加括号。
- 只改字幕文本载体：`units[].subtitle`、`units[].subtitleTimings[].text`、`.ass`、重烧后的 15s 成片、预览。**没有改** `dialogues[].text`、`prompt`、首帧、clips、音频、`attempts[]`、`costUsd`、`stage`、`next`、`route`。
- 费用 **$0**：没有调用任何生成模型；`attempts[]` 不变。旧成片 AAC 音轨 `-c:a copy` 原样直拷，逐段 audio stream SHA-256 与旧成片一致。
- 画源：`data/xl/ch8/segNN/concat.mp4`（未烧字幕的三段拼接源）。
- 成片规格：15.000s / 854×480 / 24fps / h264 yuv420p + AAC 48kHz 2ch。
- 范围：第八章 25/25 段；内心独白字幕 **56** 条全部加括号（已核 56 条）；同章对白 42 条、手机消息 3 条未加括号；`subtitle` 多行 unit 只包内心独白行，现场对白行原样。
- 未开始/未修改：未设置 `params.subtitleConvention="v2"`（本章旧单未登记 v2，手机消息 kind 仍是旧格式；本次只做用户点名的独白字幕括号）。

## 逐段核对

| 段 | 本段括号独白 | ASS 行数 | 时长 | 成片大小 旧→新 (B) | 音轨流 SHA-256(前12) | 重抽预览 |
|---|---:|---:|---:|---:|---|---|
| 01 | 4 | 5 | 15.000s | 1946219→1949732 | `5334575f7555` | 9 张 |
| 02 | 3 | 3 | 15.000s | 1901361→1905659 | `e89f03955163` | 4 张 |
| 03 | 3 | 3 | 15.000s | 1542977→1547048 | `cdbbf3308016` | 4 张 |
| 04 | 3 | 3 | 15.000s | 1482049→1485466 | `8b9754d75e37` | 4 张 |
| 05 | 1 | 4 | 15.000s | 1405104→1405499 | `0ce69d367810` | 4 张 |
| 06 | 1 | 4 | 15.000s | 1649898→1654280 | `03bfb19ad87a` | 4 张 |
| 07 | 3 | 3 | 15.000s | 1440198→1443274 | `1e5dd62f81f0` | 4 张 |
| 08 | 2 | 2 | 15.000s | 1498888→1501661 | `5071945e23b6` | 4 张 |
| 09 | 3 | 3 | 15.000s | 1353027→1357146 | `ecd0c4a74a30` | 4 张 |
| 10 | 3 | 3 | 15.000s | 1477119→1481736 | `225343e6c345` | 4 张 |
| 11 | 3 | 3 | 15.000s | 1490989→1497840 | `6478a02782ca` | 4 张 |
| 12 | 3 | 3 | 15.000s | 1465925→1467558 | `a2d1f778484a` | 4 张 |
| 13 | 3 | 3 | 15.000s | 1773735→1779873 | `bb92ccb651f4` | 4 张 |
| 14 | 1 | 7 | 15.000s | 1786808→1788864 | `28c7caaa6d5a` | 4 张 |
| 15 | 1 | 7 | 15.000s | 1551641→1553074 | `891c423462c3` | 4 张 |
| 16 | 3 | 4 | 15.000s | 1605539→1609186 | `fa8456506365` | 4 张 |
| 17 | 2 | 5 | 15.000s | 1733251→1736360 | `7ae492477ddd` | 4 张 |
| 18 | 1 | 4 | 15.000s | 2583280→2585898 | `ab0b37dbcea8` | 4 张 |
| 19 | 2 | 6 | 15.000s | 2300141→2301402 | `97f9c84e476a` | 4 张 |
| 20 | 1 | 7 | 15.000s | 2249802→2250623 | `34984d6bef3e` | 4 张 |
| 21 | 2 | 5 | 15.000s | 1887072→1888604 | `562068e8e5b9` | 4 张 |
| 22 | 1 | 5 | 15.000s | 1589029→1590387 | `cce2d1f61054` | 4 张 |
| 23 | 3 | 4 | 15.000s | 1869756→1870778 | `bae4db02d193` | 4 张 |
| 24 | 2 | 3 | 15.000s | 1342694→1345616 | `ea0508c091b4` | 4 张 |
| 25 | 2 | 3 | 15.000s | 1426906→1430355 | `f61b01a965f7` | 4 张 |
| **合计** | **56** | **102** | 25×15s | | | |

## 验证

- 逐段 `ffprobe`：时长/分辨率/帧率/编码/音轨全部符合上表。
- 逐段 `audio_stream_hash(candidate) == audio_stream_hash(old final)`：AAC 音轨逐包未变（-c:a copy）。
- 逐段解析 ASS：`Dialogue` 纯文本序列 == 更新后 `subtitleTimings[].text` 序列；ASS 括号行数 == workorder inner 行数。
- 逐段比对 workorder：除 `updatedAt`、新增 `checks[]` 记录、`subtitle`/`subtitleTimings[].text` 之外无任何差异；`dialogues` 原文、prompt、costUsd、attempts 全部未动。
- 重抽全部字幕中点 QA 帧并目视核对：括号为全角，最长 26 字独白加括号仍完整在 854×480 安全区内，无换行/裁切；预览见各段 `assets/renders/ch8/ch8_segNN_15s_preview*.png`，对照拼图见 `temp/ch8-resubtitle-inner/qa/`。
- `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs` 与 `verify-workorder.mjs`：25/25 通过（stage 保持 verified；摘要 `temp/ch8-resubtitle-inner/verify-node-summary.txt`）。

## 唯一例外（未动）

- **seg20 u2 的 `speaker:"字幕"` 旧旁白**「和那天晚上一样的对白。」不在 `dialogues[]`、不是 `kind:"inner"`，也没有配音（上一轮 v2 记录：原对白占满该段无空档补录，特意保留的 v1 纯字幕旁白）。本次只包角色内心独白，因此这 1 条保持原样、没有加括号。它不是角色台词，不属于本次『内心独白 vs 角色台词』的括号范围；若要把它改成林晚第一人称内心独白并补录，需另行确认文案与配音，不在本次 $0 只改字幕范围内。

## 留档 / 回滚

- 旧版按原相对路径备份在 `data/xl/ch8/_backup_subtitle_v1/`（25 段 mp4 / ass / preview / workorder；seg01 的 `subtitle-timings.json`）。
- 脚本：`temp/ch8-resubtitle-inner/resubtitle_ch8_inner.py`。
- 复用技能：这次批处理已泛化沉淀为 `.dsh/skills/xl-subtitle-parens/`（任意章 `--chapter N`，build/apply/check/restore；本次报告仍由当时的一次性脚本产出）。
- 回滚：`python -X utf8 temp/ch8-resubtitle-inner/resubtitle_ch8_inner.py --restore`（恢复备份并移除本次报告）。
- 中间候选与 QA：`temp/ch8-resubtitle-inner/build/`、`temp/ch8-resubtitle-inner/qa/`。
