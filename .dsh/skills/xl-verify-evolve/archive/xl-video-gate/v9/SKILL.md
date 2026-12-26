---
name: xl-video-gate
description: 花钱前核首帧、素材和预算。
version: 9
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
- [ ] **提示词+声音**：`prompt` 非空、自包含、没要求画面文字；**声音只写两类：人物说话声（对白+`kind:"inner"` 内心独白+`kind:"message"` 手机消息；画外音、嘴唇闭合不对口型、固定声线+引号原文）+ 音效（环境底噪/拟音），不写背景音乐／配乐／BGM**；`negativePrompt` 含「背景音乐、配乐、BGM」，内心独白时负向禁用「旁白」。默认 `subtitle-only` 不设 `generateAudio`；`native-*` 时要 `xl-dialogue-voice`/`xl-ambient-sound` 静态 pass+对应 `generateAudio=true`。**内心独白**还要在固定声线后接 voice-cast「内心独白声线」原句（更轻更内收、气声更多；回音／混响明显更重）；现场对白干声无回音；negative 不压「回音／混响／回声」。**v2：`subtitle` 里内心独白行带全角括号（）；手机消息必须由发送者本人平时声线画外念出（prompt 含消息原文+发送者+「手机消息」+「画外音」+「念出」，无「无语音／消息字幕」），不用内心独白声线。**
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
