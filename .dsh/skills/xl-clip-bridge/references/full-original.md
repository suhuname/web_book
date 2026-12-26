---
name: xl-clip-bridge
description: 设计相邻5秒片段的接缝与转场并验收。
version: 3
---

# xl-clip-bridge

> 只做一件事：设计并验收 `u1→u2→u3` 的接缝。默认硬切、同镜才尾帧交接；不加帧、不改 15.000 秒。

## 接口卡
- **读**：`workorder.units[]`（`shot` / `camera` / `action` / `notes`）、`clips[]`、`bridges[]` 已有状态
- **写**：`bridges.md`（`source.bridgesFile`）、`workorder.bridges[]`、`checks[]`（gate=`xl-clip-bridge`）、`stage="bridges"`、`next`、`updatedAt`；验收写 `bridges[].status` / `evidence`
- **不做**：不重生成、不改台词 / 画面 / 镜头；不加转场帧、不改时长；不替代 `xl-clip-review` / `xl-stitch`。

## 步骤
1. **定接缝**（`firstframe` 前）：逐对 `uK→u(K+1)`，按 `references/bridge-spec.md` 选 `method`，写 `bridges.md` + `bridges[]`：`{id, from, to, method, handoff, audioHandoff, fromEndState, toStartState, reason, status:"planned"}`。两 state 写可核的画面状态（姿势 / 视线 / 站位 / 道具 / 光色）。
2. **同镜连续**：`method:"continuous-handoff"` + `handoff:"tail_to_firstframe"`；先出上一 clip，抽最后帧当下一条首帧（`model:"tail_from_clip"`、`costUsd:0`、不调生图），按 `bridges.md` 串行。`xl-firstframe` 执行。
3. **其他接缝**：同场换机位 / 对白反打 → `cut-on-action` 或 `shot-reverse-shot`；时间地点跳 → `time-jump-cut` 或 `match-cut`；`handoff:"none"`、硬切。`audioHandoff`：同场 `continuous-bed`，换场 `cut`。不叠化。
4. **出片后验收**（clip-review 后、stitch 前）：`node .dsh/skills/xl-clip-bridge/scripts/seam-sheet.mjs data/workorders/<id>.json` → 看 `data/xl/ch{N}/seg{SS}/bridges/` 的尾 / 头 6 格与末 / 首帧。核动作、视线、道具、光色、衔接声音；`continuous-handoff` 核尾 = 首；`audioHandoff:"continuous-bed"` 的相邻 clip 响度差看 `xl-stitch/scripts/audio-qc.mjs`（>3 LU warn）。写 `bridges[].status/evidence` + `checks[]`。
5. **不过**：`reject` 注明重做哪条（通常回 `xl-firstframe`）或改 method；按 `xl-video-gate → xl-happywan` 原链重做该条（同档 ≤3 次），不偷偷加转场帧。
6. **交接**：全部 `status:"pass"` → `checks[]` pass、`next=["xl-stitch"]`；否则不拼。细节见 `references/bridge-spec.md`。

## 硬规则
- 默认硬切；独立 AI 片段不自动叠化 / xfade（鬼影、吃时长）。只有同镜连续才 `continuous-handoff`。
- `continuous-handoff` 必须 `handoff:"tail_to_firstframe"`，其他必须 `"none"`。
- 3×5.000s = 15.000s 硬约束不变；不加过渡帧、不拉长、不改字幕时点。
- 每道接缝必须有 `fromEndState` / `toStartState` / `reason` / `evidence`；无抽帧证据不写 pass。
- 只做接缝；不改台词、不替代单条验收。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-clip-bridge --next xl-stitch`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
