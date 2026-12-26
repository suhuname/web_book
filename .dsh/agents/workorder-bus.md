> 2026-12-26 token 优化：本条从 `AGENTS.md` 原样拆出（未删改）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 工作单是跨技能唯一总线

- 每段一张工作单：`data/workorders/ch{N}_seg{SS}.json`（例：`data/workorders/ch7_seg02.json`）。
- 字段约定 + 状态机：[`.dsh/skills/_shared/workorder.md`](.dsh/skills/_shared/workorder.md)；JSON Schema：[`workorder.schema.json`](.dsh/skills/_shared/workorder.schema.json)。
- 核心字段：`id / chapter / segment / stage / units[] / frames[] / clips[] / attempts[] / costUsd / checks[] / next[]`（另含 `params / budgetUsd / hardCapUsd / source / blockedReason`）。
- 技能之间只靠**文件契约**衔接（工作单、`data/xl/...`、首帧、MP4、台账），不互相复制大段说明。
- `stage` = 最近完成的阶段；`next` = 下一步要加载的技能数组。`route` 非空时它只能是 `[route[0]]`；`blocked` 时 `next=[]`，必须写 `blockedReason`。
- 新段先 `xl-workorder-init` 建空单；配了 `route` 就用 `xl-skill-compose/scripts/route-step.mjs` 推进（正常弹队首、偏离 `--next`、阻塞 `--stop`），别直接覆盖 `next`。
- 写工作单先重读磁盘当前版本，只改自己负责的字段；每次刷新 `updatedAt`。路径用相对项目根的 `/`。

```mermaid
flowchart LR
  T[章节正文] --> B[xl-storyboard-beats]
  B --> P[xl-storyboard-prompts]
  P --> U[xl-unit-plan]
  U -. 要人物原声 .-> DV[xl-dialogue-voice]
  DV -- 过闸 --> F
  U -. 要环境音 .-> AS[xl-ambient-sound]
  AS -- 过闸 --> F
  U -. 要接缝设计 .-> CB[xl-clip-bridge]
  CB -- 计划 --> F
  U --> F[xl-firstframe]
  F --> G{xl-video-gate}
  G -- 拒绝 --> F
  G -- 通过 --> H[xl-happywan 480P 5秒]
  H --> R{xl-clip-review}
  R -- 重做 ≤2次 --> F
  R -- 通过 --> S[xl-stitch 3×5秒 → 15秒 + 字幕]
  R -. 有 bridges[] .-> CB
  CB -. 全部 pass .-> S
  S --> L[xl-production-log]
  L -. 证据 .-> V[xl-verify-evolve]
  V -. 改技能 / 加 recipe / 加回归 .-> B
```
