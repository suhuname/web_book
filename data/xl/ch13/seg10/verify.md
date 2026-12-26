# ch13_seg10 《他怎么这么淡定》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T09:52:38.674Z
- 工作单：`data/workorders/ch13_seg10.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg10_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0325 = frame $0.004 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 8 条 | 3 frame success + 3 clip success；失败 attempts 2 条（$0.001 / $0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg10/review.md` |
| 声音 / 字幕 | PASS | 3 条字幕；v3：inner 全角圆括号（…）、narration 全角方头括号【…】、spoken / 手机消息不加括号（本批无手机消息）；独立旁白声线画外念出；STT 逐 unit 复听，15/15 无缺声；negative 含背景音乐、配乐、BGM，不压旁白 / 回音；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -16.7        -4.1；u2 clip              -22.1       -10.8；u3 clip              -19.3          -4；final 15s            -18.5          -4；⚠ 成片 integrated -18.5 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u1 → u2 响度差 5.4 LU > 3；结论：通过（警告 2 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s10-final；同章 70 nodes / 78 edges |

## 偏差 / 备注

- 失败 attempts：frame u3 attempt 1: 首帧 QC 不通过（归因 frame）：画面出现顾深蹲在桌旁的脸和上半身，不是「桌下只拍握杯底的那只手」；与 seg10 u1 坐姿不接、提前泄露表情。旧候选 temp/xl-ch13-rest/rejected/ch13_seg10_u3_frame_v1.jpg。；clip u3 attempt 1: content_policy_violation。
- **v3**：u1 旁白（顾深端水杯不急不慢喝了一口，林晚盯着他）→ u2 林晚内心独白「他怎么这么淡定？我心里满是疑惑。」（第一人称，字幕（））→ u3 旁白「然后，林晚看到了顾深放在桌下的那只手。」（第三人称，字幕【】）。
- **首帧返工**：u3 首帧 v1 生成成功但 QC 拒绝——画面出现顾深蹲在桌旁的脸和上半身，不是「桌下只拍握杯底的那只手」；记 frame attempt 1（$0.001 已计入）→ 改 framePrompt「只有手和袖口，不出现脸 / 头部 / 全身」→ 重出第 2 张 accepted（手部特写，无脸）。旧候选 `temp/xl-ch13-rest/rejected/ch13_seg10_u3_frame_v1.jpg`。
- **视频回炉**：u3 第 1 次 content_policy_violation（$0）→ 简化中性版 prompt → 第 2 次成功。u1/u2 首轮成功。
- STT 校时：u1 0.00–4.92；u2 5.60–9.36；u3 10.00–14.78（u3 开头重复「然后」属误识）。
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

- 用户反馈字幕过长超出屏幕 → 仅改 ASS 显示层：长行按标点 `\N` 换行（1 行），不改 dialogues.text / subtitleTimings.text；从既有 concat.mp4 + 旧成片音轨 `-c:a copy` 重烧，音频 MD5 不变、15.000s / 854×480 / 24fps；$0，不重生成视频。；重跑 verify-workorder：通过（`\N` 在比较时忽略）。
