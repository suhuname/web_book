# 相邻 5 秒接缝规范（xl-clip-bridge）

> v1。只管同一 15 秒段内的 `u1→u2`、`u2→u3`；保持 3×5.000s=15.000s，默认硬切不叠化。未付费重生成；`seam-sheet.mjs` 已用 ch7_seg02 现有 clip 自测。

## 1. method 选择

| method | 用在哪 | handoff | 做法 / 核什么 |
|---|---|---|---|
| `continuous-handoff` | 同一连续镜头跨 5 秒 | `tail_to_firstframe` | 上一 clip 最后一帧当下一条首帧（不调生图模型，cost 0）；串行生成；核尾 = 首 |
| `cut-on-action` | 同场换景别 / 机位 / 主体 | `none` | 硬切在动作势能上；尾在动、头续同向同速 |
| `shot-reverse-shot` | 同场对白反打 | `none` | 硬切；视线方向、左右站位、180° 轴线对；说完 / 反应接上 |
| `match-cut` | 时间地点跳但有形状 / 动作 / 色彩呼应 | `none` | 硬切；构图 / 色彩 / 动作有可见对应物 |
| `time-jump-cut` | 明确时间 / 地点跳 | `none` | 硬切靠场景 / 光色 / 服装变化；不糊化 |

`audioHandoff`：同场连续 `continuous-bed`（底噪连续、无突然静音 / 爆音）；换场 `cut`。
不做叠化：独立 AI 片段 xfade 会重影；0.2s 叠化还会把 15.000s 变 14.6s。需叠化另报方案。

## 2. bridges[] 与 bridges.md

`source.bridgesFile="data/xl/ch{N}/seg{SS}/bridges.md"`；按顺序覆盖相邻 unit（3 unit → 2 条）。

```json
{
  "id": "b1", "from": "u1", "to": "u2", "method": "shot-reverse-shot", "handoff": "none",
  "audioHandoff": "continuous-bed",
  "fromEndState": "林晚捧杯抬眼看画面右侧，问句刚收尾",
  "toStartState": "顾深背对镜头站两步外，林晚在左侧工位抬头望他背影",
  "reason": "同场对白反打：视线向右、站位和晨光连续", "status": "planned"
}
```

- 必填 `id / from / to / method / handoff / audioHandoff / fromEndState / toStartState / reason / status`；`status`：planned|pass|reject；pass/reject 必须有 evidence。
- state 写可检查的画面状态（姿势、位置朝向、视线、道具、光色），不写「同上」。
- 示例计划（ch7_seg02 仅示范，不改现有）：b1 u1→u2 `shot-reverse-shot`；b2 u2→u3 `shot-reverse-shot`；handoff none，audio continuous-bed。实际以看图为准。

## 3. 连续交接执行

1. 先出 uK 的首帧、clip，过 `xl-clip-review`。
2. 抽尾帧：`ffmpeg -y -sseof -0.08 -i <uK clip> -frames:v 1 -q:v 2 assets/keyframes/ch{N}/seg{SS}/u{K+1}_f.png`。
3. `frames[] += {unit,path,model:"tail_from_clip",costUsd:0,sourceClip,status:"accepted"}`；`units[K+1].framePath=path`、`status="frame_ready"`。**不调生图模型、不记 $0.001**。
4. 顺序按 `bridges.md` 串行；上一条 clip 重做要重抽尾帧重做下一条。
5. 机械步骤归 `xl-firstframe` / `xl-video-gate` / `xl-happywan`。

## 4. 抽帧与验收

`node .dsh/skills/xl-clip-bridge/scripts/seam-sheet.mjs data/workorders/<id>.json [--out <dir>]`

- 默认输出 `data/xl/ch{N}/seg{SS}/bridges/`：`b{n}_{from}_{to}_tail_sheet.jpg` / `head_sheet.jpg`（最后 / 最前约 0.30s 的 3×2 格，24fps），`*_tail_last.png` / `*_head_first.png`。
- 看 6 格图，不只看静帧：动作方向 / 速度、视线、站位、道具、光色；`continuous-handoff` 核尾帧 = 首帧；同场 bed 连续、无突然静音 / 爆音；无黑帧 / 重复帧 / 鬼影。
- evidence 示例：`data/xl/ch7/seg02/bridges/b1_u1_u2_tail_sheet.jpg + ..._head_sheet.jpg；视线向右、站位和晨光连续，无黑帧 → pass`。
- 写回 `bridges[].status/evidence` + `checks[]={gate:"xl-clip-bridge",status:"pass",detail:"2/2 接缝…"}`；全 pass → `next=["xl-stitch"]`。reject → `next` 指回重做技能（通常 `xl-firstframe`），按原链同档 ≤3 次。

## 5. 失败对照

- 同镜接缝跳一下 / 姿势不接 → 改 `continuous-handoff` + `tail_to_firstframe` 重抽尾帧。
- 对白反打看反 / 穿帮 → 重做相关 firstframe / prompt（台词不动）。
- 动作断 / 停在半空 → `notes` 写清起止状态，重做该条。
- 声音突静 / 换空间 → 回 `xl-ambient-sound` 统一 bed，stitch 不 `-an`。
- 想叠化遮问题 → 不做，重做首尾状态或改 method；确需另报。

## 6. 静态校验 / 边界

- `node .dsh/skills/xl-clip-bridge/scripts/check-bridges.mjs data/workorders/<id>.json` 验计划：每对 unit 一条，method / handoff 合法，state / reason 非空，pass/reject 有 evidence。
- 加 `--final` 另要求全 `status="pass"` 且有 `gate:"xl-clip-bridge"` 的 checks pass；无 bridges[] 的旧工作单 exit 0 跳过。
- 不管 15 秒段之间的转场；不增加生成 / 预算。现成 ch7_seg02 不改。
