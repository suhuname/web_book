# ch13_seg09 《铜奖》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T09:52:37.998Z
- 工作单：`data/workorders/ch13_seg09.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg09_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 6 条 | 3 frame success + 3 clip success；失败 attempts 0 条（—） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg09/review.md` |
| 声音 / 字幕 | PASS | 3 条字幕；v3：inner 全角圆括号（…）、narration 全角方头括号【…】、spoken / 手机消息不加括号（本批无手机消息）；独立旁白声线画外念出；STT 逐 unit 复听，15/15 无缺声；negative 含背景音乐、配乐、BGM，不压旁白 / 回音；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -19.1        -6.7；u2 clip              -18.6        -4.8；u3 clip              -19.2        -8.3；final 15s            -19.1        -4.9；⚠ 成片 integrated -19.1 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s09-final；同章 70 nodes / 78 edges |

## 偏差 / 备注

- 失败 attempts：无失败尝试。
- **v3 全旁白**：u1/u2/u3 全部 narration（第三人称、独立旁白声线、字幕【】）——旧 v2 规划里的「林晚第一人称状态描写」按 v3 归属四问全部改为旁白；本段无内心独白、无对白。
- 3/3 首轮成功；STT 命中 3 条旁白（同音误识：铜奖→同奖、星澜→新兰、林晚→林婉、顾深→顾身、邻桌→临桌；u2 开头多识别一个「你」字，属误识）。
- STT 校时：u1 0.36–4.94；u2 5.00–9.86；u3 11.04–14.80。
- audio-qc：5/5 段 **通过（仅 warn）**：成片 integrated −19.7 / −19.6 / −19.1 / −18.5 / −18.4 LUFS 偏轻（个别段有 1 个邻接响度差 warn；seg10 u1→u2 5.4 LU）；真峰值 ≤ −4 dBFS；未做二次归一化、不升档。
- 核验方式：2fps 10 格接触表 + ffprobe + 静态 prompt 闸 + 本地 faster-whisper small 词级 STT。未逐条人工听校回音/混响听感；试听以用户为准。
- 成本审计：开工前余额 $23.6625 → 完成后 $23.504（差 $0.1585）；本批 workorder 合计 $0.1585（frame $0.016 + video $0.1425），完全一致；另新定妆沈瑶黑色西装裙 / 周明典礼西装各 $0.001（$0.002，由前序准备生成，已登记 manifest，未计入本批 workorder）。
- v3 归属：内心独白只写角色此刻知道的心里话 / 念头；人物当前状态 / 神态 / 生理反应 / 动作 / 处境的客观描述 → 旁白（第三人称、独立旁白声线、字幕【】）。各 unit 的 dialogues[].kind 为准。

## 自动检查

```

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```

## 字幕过长换行返工（2026-12-26T10:30:59.639Z）

- 用户反馈字幕过长超出屏幕 → 仅改 ASS 显示层：长行按标点 `\N` 换行（2 行），不改 dialogues.text / subtitleTimings.text；从既有 concat.mp4 + 旧成片音轨 `-c:a copy` 重烧，音频 MD5 不变、15.000s / 854×480 / 24fps；$0，不重生成视频。；重跑 verify-workorder：通过（`\N` 在比较时忽略）。
