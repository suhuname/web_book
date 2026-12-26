# ch13_seg08 《明年再来》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T09:52:37.322Z
- 工作单：`data/workorders/ch13_seg08.json`
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过）

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | `assets/renders/ch13/ch13_seg08_15s.mp4`；原带音轨保留、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0315 = frame $0.003 + video $0.0285；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 8 条 | 3 frame success + 3 clip success；失败 attempts 2 条（$0 / $0） |
| 首帧 | PASS | 3 张 accepted，1344×756 16:9 |
| 片段 | PASS | 3/3 pass；每 unit 2fps 10 格接触表 + t0..t4 帧；`data/xl/ch13/seg08/review.md` |
| 声音 / 字幕 | PASS | 5 条字幕；v3：inner 全角圆括号（…）、narration 全角方头括号【…】、spoken / 手机消息不加括号（本批无手机消息）；独立旁白声线画外念出；STT 逐 unit 复听，15/15 无缺声；negative 含背景音乐、配乐、BGM，不压旁白 / 回音；原带 AAC |
| audio-qc | 见 checks | audio-qc：u1 clip              -21.8        -5.6；u2 clip              -19.4        -8.2；u3 clip              -19.1        -5.1；final 15s            -19.6        -5.2；⚠ 成片 integrated -19.6 LUFS 不在建议 -18 ~ -14（偏小）；结论：通过（警告 1 项）（warn 不 fail） |
| 章节画布 | PASS | proj-04fd4431 / canvas-1 / s08-final；同章 70 nodes / 78 edges |

## 偏差 / 备注

- 失败 attempts：clip u2 attempt 1: content_policy_violation；clip u2 attempt 2: content_policy_violation。
- **v3**：u1 沈瑶现场对白；u2 林晚内心独白「但我知道，这句话从沈瑶嘴里说出来，是一种难得的安慰。」（第一人称，字幕（））；u3 三行 = 林晚现场对白「谢谢。」+ 旁白「沈瑶没有再说话，嘴角却微微动了一下。」（第三人称，字幕【】）+ 林晚内心独白「我想，那大概是她所理解的「微笑」。」（字幕（））。
- **失败 / 回炉**：u2 第 1、2 次 content_policy（$0）→ 第 3 次前极简中性版 prompt → 第 3 次成功。u1/u3 首轮成功。
- STT 校时：u1 0.98–4.72；u2 5.00–9.86；u3 10.00–10.44 / 10.76–12.94 / 13.02–14.96。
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
