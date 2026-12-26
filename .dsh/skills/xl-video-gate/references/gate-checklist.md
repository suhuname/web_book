# 花钱前闸门清单（xl-video-gate）

## 必核项（全部 pass 才能写 gate_pass）

| # | 项 | 通过标准 | 证据 |
|---|---|---|---|
| 1 | 价格档 | `videoModel == "opendesign:happywan-lite"`、`resolution == "480p"`、`durationSec == 5` | workorder.params + 模型查询 |
| 2 | 数量 / 时长 | 3 个 unit、各 5s、连续 0–15 | units[].startSec/endSec/durationSec |
| 3 | 首帧 | 每 unit `framePath` 存在；16:9 或当前画幅；≥854×480；无字/水印 | frames[] accepted + 抽帧看过 |
| 4 | 素材锁 | 角色 / 服装 = manifest 的定妆图版本；frames/notes 记了文件名 | 参考图映射 |
| 5 | 提示词 + 声音 | prompt 非空、自包含、起点画面明确、没要文字。声音 = 人物说话声（对白 + `kind:"inner"` 内心独白）+ 音效；不写背景音乐／配乐／BGM，negative 含「背景音乐、配乐、BGM」，不压「回音／混响／回声」。**内心独白**：固定声线 + voice-cast「内心独白声线」原句（更轻、更内收、气声更多；回音／混响明显更重），画外、嘴唇闭合不对口型；现场对白干声无回音。**v2/v4**：`subtitle` 内心独白行用全角括号（）包住（对白、消息不加）。**v4 手机消息只上字幕、不念**：`kind:"message"` 的 `subtitle` / `displayText` 写 `发送者：原文`（如 `顾深：到了说一声。`，全角冒号、不加括号），`speaker`=发送者本人名；prompt 不含消息原文、不写「手机消息语音 / 本人念出 / 画外音」；消息不进 delivery / 验声。旧 v2/v3 单的消息仍按旧规「发送者本音画外念出」验。**v3 旁白 vs 内心独白**：内心独白只写该角色此刻知道的**心里话 / 念头**（归属四问见 `_shared/workorder.md`）；未发生 / 预知 / 不知道 / 不在场、**人物当前状态（神态、生理反应、动作）的客观描述** → `kind:"narration"`（即使写「我眼眶红了」也算旁白）。旁白 speaker=`旁白`、第三人称、`subtitle` / timings 用 `【…】`。**v5 旁白只上字幕、不念**：prompt 不含旁白原文或「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句，旁白不进 delivery / voiceCast / 验声（字幕由 `xl-stitch` 后期烧）。旧 v3/v4 单的旁白仍按旧规：prompt 含原文 +「旁白」+「画外」+「叙述者」+「不对口型」+ voice-cast「旁白声线」原句（不是任何角色、不套内心独白声线、干声无回音）、照旧验声。默认 `subtitle-only` 不设 `generateAudio`；走 `native-*` 时另要 `xl-dialogue-voice` 静态 pass（逐字原句 + 声线进 prompt）/ `xl-ambient-sound` 静态 pass（bed + 拟音进 prompt）+ `generateAudio=true` | units[].prompt / negativePrompt / checks[] / subtitle |
| 6 | 预算 | `costUsd + 0.0095 <= hardCapUsd`；首次不超 `budgetUsd`；重试（attemptCount 1–2，同档）可超 budget 但不超 hardCap；`attemptCount < 3` | 数字写进 detail |
| 7 | 状态 | unit == `frame_ready`；无未解决 blocked | units[].status / blockedReason |
| 8 | 范围 | 只做 HappyWan Lite 480P 5s；没夹带换档 | 无 |

## 价目表（USD）

| 项 | 单价 | 3 条合计 |
|---|---|---|
| HappyWan Lite 视频 | $0.0019/秒 × 5 秒 = **$0.0095**/条 | **$0.0285** |
| Nano Banana 3 Lite 首帧 | **$0.001**/张 | $0.003 |
| 试点总计划 | — | **$0.0315** |
| 硬顶（含最多 2 次/条同档重试） | — | $0.06 |

**两个预算数的分工（v2，2026-12-25 试点后明确）**

- `budgetUsd` = 首次通过的基础计划（3 首帧 + 3 视频 = $0.0315）；不是绝对上限。
- `hardCapUsd` = 含同档重试的绝对上限（$0.06）。重试（`attemptCount` 1–2）可以在 `hardCapUsd` 余量内超 `budgetUsd`，但档位必须不变。
- 每次提交前都算 `costUsd + 0.0095 <= hardCapUsd`；换档 / 超硬顶 → reject。

## 拒绝话术（`checks[].detail`）

- `换档未确认：params.videoModel=<x> 不是 HappyWan Lite 480P；请先报预算等用户确认。`
- `预算不足：costUsd=<x> + 0.0095 > hardCapUsd=<y>，停手报告。`
- `重试预算：u2 attemptCount=1，costUsd + 0.0095 = $0.042 <= hardCapUsd $0.06（超 budgetUsd $0.0315 部分为同档重试，允许）。`
- `首帧缺失/不合格：u2 framePath 不存在，回 xl-firstframe。`
- `重试耗尽：u3 attemptCount=3 仍 reject，停手报告。`

## 写回

- pass：`checks[] += {id:"gate-...", gate:"xl-video-gate", at, status:"pass", detail:"3 units / 480p / 5s / costUsd x / 预估 +0.0285 / hardCap y"}`；每个 unit `status="gate_pass"`；`stage="gate"`、`next=["xl-happywan"]`。
- reject：`checks[] += {... status:"fail", detail:"原因 + 归因: prompt | frame | audio | other"}`；`stage` 保持 `frames`；`next` 按缺项回 owner：首帧 / 素材 → `["xl-firstframe"]`、提示词 → `["xl-unit-plan"]`、语音 cue → `["xl-dialogue-voice"]`、环境音 → `["xl-ambient-sound"]`。
