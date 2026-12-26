# 第11章 · 内心独白字幕加全角括号（批量重烧）

- 执行时间：2026-12-26 05:42:04 +0800
- 触发：旧章内心独白字幕要和角色台词区分——内心独白字幕整行加全角圆括号，对白与手机消息不加括号。
- 做法：只认 `dialogues[].kind == "inner"`（常规：`subtitleTimings[].text` 的原文与它相等）；整行加全角括号，原标点/引号/破折号保留在括号内，例如 `（但我的心跳不听话。）`。一条独白被拆成多条时序字幕时，按「speaker 内心独白 + 按序拼接仍等于 inner 原文」校验，每个片段各自整行包括号，不改时序。已带括号的行原样跳过，不重复加。
- 只改字幕文本载体：`units[].subtitle`、`units[].subtitleTimings[].text`、`.ass`、重烧后的 15s 成片、预览。**没有改** `dialogues[].text`、`prompt`、首帧、clips、音频、`attempts[]`、`costUsd`、`stage`、`next`、`route`。
- 费用 **$0**：没有调用任何生成模型；`attempts[]` 不变。旧成片 AAC 音轨 `-c:a copy` 原样直拷，逐段 audio stream SHA-256 与旧成片一致。
- 画源：`data/xl/ch11/segNN/concat.mp4`（未烧字幕的三段拼接源）。
- 成片规格：15.000s / 854×480 / 24fps / h264 yuv420p + AAC 48kHz 2ch。
- 范围：第11章本次 **22** 段有改动；本批涉及内心独白字幕行 **57** 条（来自 **56** 条 kind:"inner" 独白原文），本次新加括号 **57** 条，原有括号（跳过）**0** 条。原 counts：对白 39 条、手机消息 17 条、旧「字幕」旁白 0 条。`subtitle` 多行 unit 只包内心独白行，其他行原样。
- 未改段：seg16 只有 7 条对白、无 `kind:"inner"`，不在本批 22 段 / 57 行内，不重烧、不备份、不写 check。
- 原 counts 的「手机消息 17 条」是 timing 总数：13 条渲染成消息卡（不加括号）+ 4 条 `render:false` 保留原画面气泡（不叠字幕、不参与 ASS 对比、不加括号）。
- 未改 `params.subtitleConvention`：本技能只按 `kind:"inner"` 补字幕括号，不把旧单整体升级 v2、不改手机消息 kind。

### 拆行独白（一条原文 → 多条字幕行，逐行各包一对全角括号）

- seg03 u3：1 条独白原文 → 2 条字幕行（「他的目光还落在我脸上，」、「像在等我再说点什么。」）

## 逐段核对

| 段 | 本次新加括号 | 原有括号 | 本段独白字幕行 | ASS 行数 | 时长 | 成片大小 旧→新 (B) | 音轨流 SHA-256(前12) | 重抽预览 |
|---|---:|---:|---:|---:|---:|---:|---|---|
| 01 | 3 | 0 | 3 | 3 | 15.000s | 1799381→1798063 | `e770f37c7d7e` | 4 张 |
| 02 | 1 | 0 | 1 | 6 | 15.000s | 1952388→1953852 | `6819645d54bf` | 7 张 |
| 03 | 3 | 0 | 3 | 5 | 15.000s | 1753211→1757801 | `d9d5ece34f94` | 6 张 |
| 04 | 2 | 0 | 2 | 10 | 15.000s | 1671838→1676898 | `c741bbaaeeca` | 11 张 |
| 05 | 3 | 0 | 3 | 6 | 15.000s | 1772481→1781696 | `241ec740ca51` | 7 张 |
| 06 | 1 | 0 | 1 | 4 | 15.000s | 2083977→2084896 | `cba6f985bac5` | 5 张 |
| 07 | 3 | 0 | 3 | 4 | 15.000s | 1855581→1859557 | `82c5908a73cc` | 5 张 |
| 08 | 3 | 0 | 3 | 4 | 15.000s | 1746252→1751591 | `603f5924637a` | 5 张 |
| 09 | 2 | 0 | 2 | 4 | 15.000s | 1931159→1934670 | `66c0bd84ed6f` | 5 张 |
| 10 | 4 | 0 | 4 | 4 | 15.000s | 1979117→2038763 | `959df588b6ca` | 5 张 |
| 11 | 5 | 0 | 5 | 5 | 15.000s | 1555140→1539931 | `3b88022667e0` | 6 张 |
| 12 | 3 | 0 | 3 | 5 | 15.000s | 1766999→1773079 | `188e3a3bda7f` | 6 张 |
| 13 | 1 | 0 | 1 | 4 | 15.000s | 1391033→1392059 | `2f4bb8b35c2a` | 5 张 |
| 14 | 3 | 0 | 3 | 4 | 15.000s | 2359897→2366829 | `8c97900d00c5` | 5 张 |
| 15 | 3 | 0 | 3 | 4 | 15.000s | 1872701→1874438 | `a50f4a9505fc` | 5 张 |
| 17 | 1 | 0 | 1 | 6 | 15.000s | 2328566→2331578 | `9eda78189229` | 7 张 |
| 18 | 1 | 0 | 1 | 6 | 15.000s | 2167317→2167287 | `c181838e180b` | 7 张 |
| 19 | 3 | 0 | 3 | 5 | 15.000s | 2345811→2348134 | `3a87153cc230` | 6 张 |
| 20 | 3 | 0 | 3 | 5 | 15.000s | 2004237→2009992 | `1557c5f975a7` | 6 张 |
| 21 | 3 | 0 | 3 | 5 | 15.000s | 2125387→2127045 | `7af937f918c2` | 6 张 |
| 22 | 3 | 0 | 3 | 6 | 15.000s | 1651849→1664507 | `fa252adf1341` | 7 张 |
| 23 | 3 | 0 | 3 | 4 | 15.000s | 1718023→1725550 | `d0ab70e03dd5` | 5 张 |
| **合计** | **57** | **0** | **57** | **109** | 22×15s | | | |

## 验证

- 逐段 `ffprobe`：时长/分辨率/帧率/编码/音轨全部符合上表。
- 逐段 `audio_stream_hash(candidate) == audio_stream_hash(old final)`：AAC 音轨逐包未变（-c:a copy）。
- 逐段解析 ASS：`Dialogue` 纯文本（去覆盖标签）序列 == 应渲染的 `subtitleTimings`（普通字幕取 `text`，消息卡取 `displayText`）；消息卡 `render:false` 的原画面气泡不叠字幕、不参与 ASS 对比，也不加括号；ASS 带括号行数 == workorder inner 行数。
- 逐段比对 workorder：除 `updatedAt`、新增 `checks[]` 记录、`subtitle`/`subtitleTimings[].text` 之外无内容差异；同批 Canvas 同步只更新了 `deliverables.openTvAssetId/RelativePath/Sha256` 三个画布资产指针（见下「OpenTV 章节画布同步」）；`dialogues` 原文、prompt、costUsd、attempts 全部未动。
- 重抽全部字幕中点 QA 帧：逐条看括号是否全角、是否在 854×480 安全区内、有无换行/裁切。各段交付预览在 `assets/renders/ch11/`；对照拼图在 `temp/xl-subtitle-parens/ch11/qa/`。
- 脚本内置 `--check` 已通过；再跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs` 与 `verify-workorder.mjs` 全段复核（摘要存 `temp/xl-subtitle-parens/ch11/verify-node-summary.txt` 可选）。

## 留档 / 回滚

- 旧版按原相对路径备份在 `data/xl/ch11/_backup_subtitle_parens_v1/`（mp4 / ass / preview / workorder；有 `subtitle-timings.json` 的段也备份）。
- 脚本：`.dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py`。
- 回滚：`python -X utf8 .dsh/skills/xl-subtitle-parens/scripts/resubtitle_inner_parens.py --chapter 11 --restore --backup-dir data/xl/ch11/_backup_subtitle_parens_v1`（恢复备份并移除本次报告）。**此命令必须带本批独立的 `--backup-dir`，不要省略**——默认 `_backup_subtitle_v1` 是前一批次（消息卡重烧）的备份，不是本批。
- 中间候选与 QA：`temp/xl-subtitle-parens/ch11/build/`、`temp/xl-subtitle-parens/ch11/qa/`。

## OpenTV 章节画布同步

- 同批 $0 用本机 OpenTV API 上传 22 段新成片 → 替换章节画布 `proj-e2eaf005 / canvas-1` 的 `s{SS}-final.outputAssets` → 逐段回读 sha256/size 与本地新成片一致；seg16 节点未动。
- workorder 的 `deliverables.openTvAssetId/openTvAssetRelativePath/openTvAssetSha256` 同步指向新 asset（只改这三个指针，`updatedAt` 与其它字段未动）。
- 当前 canvasRevision：`de4413054e675db457d09709f76c007797dad12e5360cba02acc4753dad541a2`（快照 `temp/xl-subtitle-parens/ch11/canvas-after.json`）。
- 画布回滚：`node temp/xl-subtitle-parens/ch11/sync_canvas.mjs --restore`（恢复 `s*-final.outputAssets` 与 deliverables 指针；本地成片回滚仍用上面的 `--restore --backup-dir …`）。旧画布快照：`data/xl/ch11/_backup_subtitle_parens_v1/canvas-before.json`。

| 段 | 新 asset | relativePath | 字节 |
|---|---|---|---:|
| 01 | asset-08ad89f8 | `assets/videos/ch11_seg01_15s-2ed7f9.mp4` | 1798063 |
| 02 | asset-54b053c9 | `assets/videos/ch11_seg02_15s-07dc17.mp4` | 1953852 |
| 03 | asset-58b7b2e0 | `assets/videos/ch11_seg03_15s-cc1192.mp4` | 1757801 |
| 04 | asset-48c3abe2 | `assets/videos/ch11_seg04_15s-113e6b.mp4` | 1676898 |
| 05 | asset-4f8a6b64 | `assets/videos/ch11_seg05_15s-b3f43c.mp4` | 1781696 |
| 06 | asset-0f30364f | `assets/videos/ch11_seg06_15s-22c0e9.mp4` | 2084896 |
| 07 | asset-0c650b94 | `assets/videos/ch11_seg07_15s-bdc946.mp4` | 1859557 |
| 08 | asset-3a41d0ef | `assets/videos/ch11_seg08_15s-18a5f2.mp4` | 1751591 |
| 09 | asset-2f2c93ba | `assets/videos/ch11_seg09_15s-7a3d6d.mp4` | 1934670 |
| 10 | asset-700fce67 | `assets/videos/ch11_seg10_15s-1045ed.mp4` | 2038763 |
| 11 | asset-3cb19454 | `assets/videos/ch11_seg11_15s-d25051.mp4` | 1539931 |
| 12 | asset-8cdf5c32 | `assets/videos/ch11_seg12_15s-35d2ea.mp4` | 1773079 |
| 13 | asset-58f77681 | `assets/videos/ch11_seg13_15s-ecb55b.mp4` | 1392059 |
| 14 | asset-ab2843bb | `assets/videos/ch11_seg14_15s-c3d2ab.mp4` | 2366829 |
| 15 | asset-96bab656 | `assets/videos/ch11_seg15_15s-3629d9.mp4` | 1874438 |
| 17 | asset-ba08ce0a | `assets/videos/ch11_seg17_15s-0e3bf6.mp4` | 2331578 |
| 18 | asset-7444129a | `assets/videos/ch11_seg18_15s-fbc96e.mp4` | 2167287 |
| 19 | asset-8c13ffde | `assets/videos/ch11_seg19_15s-23afee.mp4` | 2348134 |
| 20 | asset-9683a17f | `assets/videos/ch11_seg20_15s-d26cb2.mp4` | 2009992 |
| 21 | asset-420933eb | `assets/videos/ch11_seg21_15s-68d4f8.mp4` | 2127045 |
| 22 | asset-c7869b6c | `assets/videos/ch11_seg22_15s-250a39.mp4` | 1664507 |
| 23 | asset-35c6fe47 | `assets/videos/ch11_seg23_15s-68a7d3.mp4` | 1725550 |

## 已知遗留（非本批引入）

- **seg12 u2**：内心独白 6.82–9.69「我打了『好』，删掉；打了『不用了』，又删掉。」与 AI 原画面自带的白色手机气泡「快了。一起走？」重叠。上一批消息卡处理将该消息设为 `render:false`、保留原气泡；本批改前旧成片的 `_backup_subtitle_parens_v1/assets/renders/ch11/ch11_seg12_15s_preview_u4.png` 已能看到同一重叠（抽帧 `temp/xl-subtitle-parens/ch11/qa_preview/seg12_old_times/`）。
- 本批严格只补全角括号，不改 style / timing / 位置，因此未修此重叠；若要修是另一项布局返工（可参考 seg22 u1 的 `Elevated` 上移）。
