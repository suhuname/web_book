---
name: xl-video-gate
description: 花钱前核首帧、素材和预算。
version: 12
---

# xl-video-gate

> 花钱前最后一道闸门：只判 pass/reject 并留理由，不生成、不花钱。

## 接口卡
- **读**：`workorder.units[]`、`frames[]`、`attempts[]`、`costUsd`、`budgetUsd`、`hardCapUsd`、`checks[]`、首帧文件
- **写**：`checks[]` 追加 `gate="xl-video-gate"`；pass → 该 unit `status="gate_pass"`、`stage="gate"`、`next=["xl-happywan"]`；reject → 写明缺项并回对应 owner：首帧/素材 → `next=["xl-firstframe"]`；提示词 → `["xl-unit-plan"]`；语音 cue → `["xl-dialogue-voice"]`；环境音 → `["xl-ambient-sound"]`（或 blocked）
- **不写**：不生成、不改提示词/首帧、已 reject 不放行。

## 步骤
- [ ] **价格档**：`params.videoModel==="opendesign:happywan-lite"`、`resolution==="480p"`、`durationSec===5`；换档 = 拒绝+请用户确认
- [ ] **数量时长**：3 个 unit × 5 秒 = 15 秒，`startSec/endSec` 连续
- [ ] **首帧**：每 unit `framePath` 存在、16:9（或当前画幅）、≥854×480、无字/水印；`frames[]` 有 accepted 记录
- [ ] **素材锁**：每 unit 人物服装对得上 manifest 的定妆图（frames 或 notes 有文件名）
- [ ] **提示词+声音**：`prompt` 非空、自包含、没要求画面文字；声音 = 人物说话声（对白 / `kind:"inner"`）+ 音效（环境底噪 / 拟音）；不写背景音乐／配乐／BGM，`negativePrompt` 含「背景音乐、配乐、BGM」，不压「回音／混响／回声」。默认 `subtitle-only` 不设 `generateAudio`；`native-*` 要 `xl-dialogue-voice` / `xl-ambient-sound` 静态 pass + 对应 `generateAudio=true`。**v3**：内心独白只写角色此刻知道的**心里话 / 念头**（第一人称；固定声线 +「内心独白声线」原句；画外、闭唇不对口型；字幕 `（…）`）；**未发生 / 预知 / 不知道 / 人物当前状态（神态、生理反应、动作）描述 → `kind:"narration"` 旁白**（speaker `旁白`、第三人称、字幕 `【…】`）。**v5 旁白只上字幕、不念**：prompt 不得含旁白原文或「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句，旁白不进 delivery / voiceCast / 验声；旧 v3/v4 单的旁白仍按旧规独立「旁白声线」画外念出并验声。**v4 手机消息只上字幕、不念**：`kind:"message"` 的 `subtitle` / `displayText` 写 `发送者：原文`（全角冒号、不加括号）、`speaker`=发送者本人名；prompt **不得**含消息原文或「手机消息语音 / 本人念出 / 画外音」朗读句（手机只写亮屏），消息不进 delivery / 验声。旧 v2/v3 单的 message 仍按旧规「发送者本音画外念出」验。
- [ ] **预算**：`costUsd + 0.0095 <= hardCapUsd`；首次尝试不得超 `budgetUsd`；重试（`attemptCount` 1–2 同档）可在 `hardCapUsd` 内超 `budgetUsd`；`attemptCount < 3`
- [ ] **状态**：unit 是 `frame_ready` 才能放行
- [ ] 无未解决 blocked/待用户确认事项

- **pass**：`checks[]` 写 `pass`+detail（核过的数字）；units 标 `gate_pass`；`stage="gate"`、`next=["xl-happywan"]`。
- **reject**：`checks[]` 写 `fail`+缺什么+`归因: prompt | frame | audio | other`；`stage` 保持 `frames`；`next` 按缺项回 owner（默认首帧 `["xl-firstframe"]`）。
- 只说「花钱前核」时可只出报告、不动状态。

## 硬规则
- 检查均需证据。
- 预算两数分工：`budgetUsd` = 首次通过基础计划（3 首帧+3 视频）；`hardCapUsd` = 含同档重试绝对上限。重试只花 `hardCapUsd` 余量，绝不换档。
- 详细清单/拒绝话术见 `references/gate-checklist.md`。
- `route` 非空完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-video-gate --next <pass: xl-happywan | reject: 对应 owner>`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；否则用默认 next。

压缩前全文见 `references/full-original.md`（细节以此为准）。
