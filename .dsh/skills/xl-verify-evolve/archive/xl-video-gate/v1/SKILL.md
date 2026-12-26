---
name: xl-video-gate
description: 花钱前核首帧、素材和预算。
version: 1
---

# xl-video-gate

> 花钱前最后一道闸门：只判 pass / reject 并留理由，不生成、不花钱。

## 接口卡
- **读**：`workorder.units[]`、`frames[]`、`attempts[]`、`costUsd`、`budgetUsd`、`hardCapUsd`、`checks[]`、首帧文件
- **写**：`checks[]` 追加 `gate="xl-video-gate"`；pass → 该 unit `status="gate_pass"`、`stage="gate"`、`next=["xl-happywan"]`；reject → `next=["xl-firstframe"]`（或 blocked）
- **不写**：不生成、不改提示词/首帧、不给已 reject 的条放行。

## 检查清单（每条都要证据）
- [ ] **价格档**：`params.videoModel==="opendesign:happywan-lite"`、`resolution==="480p"`、`durationSec===5`；换档 = 拒绝 + 请用户确认
- [ ] **数量与时长**：3 个 unit × 5 秒 = 15 秒，`startSec/endSec` 连续
- [ ] **首帧**：每个 unit 的 `framePath` 存在、16:9（或当前画幅）、≥854×480、无字/水印；`frames[]` 有 accepted 记录
- [ ] **素材锁**：每 unit 的人物服装对得上 manifest 的定妆图（frames 或 notes 有文件名）
- [ ] **提示词**：unit `prompt` 非空、自包含、没要求画面文字、没要求对白原声（默认字幕）
- [ ] **预算**：`costUsd + 0.0095 <= hardCapUsd` 且未超 `budgetUsd`；`attemptCount < 3`
- [ ] **状态**：unit 是 `frame_ready` 才能放行
- [ ] 没有未解决的 blocked / 待用户确认事项

## 输出
- **pass**：`checks[]` 写 `pass` + detail（核过的数字）；units 标 `gate_pass`；`stage="gate"`、`next=["xl-happywan"]`。
- **reject**：`checks[]` 写 `fail` + 缺什么；`stage` 保持 `frames`；`next=["xl-firstframe"]`。
- 只说「花钱前核」时可只出报告、不动状态。
- 详细清单 / 拒绝话术见 `references/gate-checklist.md`。
