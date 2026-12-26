# 花钱前闸门清单（xl-video-gate）

## 必核项（全部 pass 才能写 gate_pass）

| # | 项 | 通过标准 | 证据 |
|---|---|---|---|
| 1 | 价格档 | `videoModel == "opendesign:happywan-lite"`、`resolution == "480p"`、`durationSec == 5` | workorder.params + 模型查询 |
| 2 | 数量 / 时长 | 3 个 unit、各 5s、连续 0–15 | units[].startSec/endSec/durationSec |
| 3 | 首帧 | 每 unit `framePath` 存在；16:9 或当前画幅；≥854×480；无字/水印 | frames[] accepted + 抽帧看过 |
| 4 | 素材锁 | 角色 / 服装 = manifest 的定妆图版本；frames/notes 记了文件名 | 参考图映射 |
| 5 | 提示词 | prompt 非空、自包含、起点画面明确、没要文字/没要原声 | units[].prompt |
| 6 | 预算 | `costUsd + 0.0095 <= hardCapUsd`；未超 `budgetUsd`；`attemptCount < 3` | 数字写进 detail |
| 7 | 状态 | unit == `frame_ready`；无未解决 blocked | units[].status / blockedReason |
| 8 | 范围 | 只做 HappyWan Lite 480P 5s；没夹带换档 | 无 |

## 价目表（USD）

| 项 | 单价 | 3 条合计 |
|---|---|---|
| HappyWan Lite 视频 | $0.0019/秒 × 5 秒 = **$0.0095**/条 | **$0.0285** |
| Nano Banana 3 Lite 首帧 | **$0.001**/张 | $0.003 |
| 试点总计划 | — | **$0.0315** |
| 硬顶（含最多 2 次/条同档重试） | — | $0.06 |

## 拒绝话术（`checks[].detail`）

- `换档未确认：params.videoModel=<x> 不是 HappyWan Lite 480P；请先报预算等用户确认。`
- `预算不足：costUsd=<x> + 0.0095 > hardCapUsd=<y>，停手报告。`
- `首帧缺失/不合格：u2 framePath 不存在，回 xl-firstframe。`
- `重试耗尽：u3 attemptCount=3 仍 reject，停手报告。`

## 写回

- pass：`checks[] += {id:"gate-...", gate:"xl-video-gate", at, status:"pass", detail:"3 units / 480p / 5s / costUsd x / 预估 +0.0285 / hardCap y"}`；每个 unit `status="gate_pass"`；`stage="gate"`、`next=["xl-happywan"]`。
- reject：`checks[] += {... status:"fail", detail:"原因"}`；`stage` 保持 `frames`；`next=["xl-firstframe"]`。
