---
name: xl-happywan
description: HappyWan Lite 480P 生5秒片段。
version: 6
---

# xl-happywan

> 唯一的视频提交入口：只对 `gate_pass` 的 unit 调 HappyWan Lite（image-to-video，5 秒，480p）。

## 接口卡
- **读**：`workorder.units[]`（prompt / negativePrompt / framePath / status / attemptCount）、`params`、`checks[]`、`costUsd`、`hardCapUsd`
- **写**：`clips[]`、`attempts[]`、`units[].{clipPath,status,attemptCount}`、`costUsd`、`stage="clips"`、`next=["xl-clip-review"]`
- **不做**：不写提示词、不做首帧、不拼接；不跑未过闸的 unit。

## 步骤
1. 前置：最近一条 `xl-video-gate` 是 pass；`costUsd + 0.0095 <= hardCapUsd`。否则停。
2. 节点（机械操作交 `xl-canvas-*`）：用同章**章节画布**（`data/xl/ch{N}/canvas.json`；不按片段新建 project），video 节点 id `s{SS}-video-u{K}`；`model="opendesign:happywan-lite"`、`providerId="opendesign-account"`、`mode="image-to-video"`、`resolution="480p"`、`durationSec=5`、`aspectRatio="16:9"`；`audioPolicy` 非 `subtitle-only`（`native-dialogue` / `native-soundscape` / `native-audio`）时按 `workorder.units[k].generateAudio=true` 写入节点（对应技能已过闸，同一 audio unit 只生成一次）；首帧图片节点用 `targetHandle="first_frame"` 的边接进去（1 张图上限，正好用首帧）。建 / 改节点 → `xl-canvas-create` / `xl-canvas-edit`；连线 → `xl-canvas-wire`。
3. 跑：交 `xl-canvas-run`（单节点、已授权）；把 jobId / taskId / 耗时 / 结果 / costUsd 写 `attempts[]`，`attemptCount += 1`。
4. 成功：把成片下载到 `assets/renders/ch7/seg02/raw/u1.mp4`（源片名保留）；`clips[]` 追加；`units[].clipPath`、`status="generated"`；`costUsd += costUsd`。
5. 失败：`attempts[]` 写 `failed` + reason + 实际费用；`attemptCount<3` → 回 `xl-video-gate` 再核（或同档重试）；达 3 次 → `stage="blocked"`、`next=[]`、写 `blockedReason`。
6. 三条都 `generated` → `stage="clips"`、`next=["xl-clip-review"]`。

## 花钱铁律
- `$0.0019/秒` × 5 秒 = **`$0.0095`/条**；15 秒 = 3 条 = **`$0.0285`**（不含首帧、重试）。
- 默认且只用最低价档：HappyWan Lite / 480P / 5 秒。**不静默升** H3、768p、官方 MiniMax。
- 同一条最多重试 2 次（总尝试 ≤3）；失败停手报告，不硬刷。
- 默认 `subtitle-only`：不设 `generateAudio`，但提示词已按新规写人物说话声（对白 + 内心独白）+ 音效、无背景音乐（归 `xl-storyboard-prompts` / `xl-unit-plan`）；原带音轨保留。要走 `native-*` 独立设计 / 验声时由 `xl-dialogue-voice` / `xl-ambient-sound` 写声线 / `cue` / `generateAudio`，本技能只按已过闸的开关提交，不在这里加台词或改声线。

## 备注
- 能力边界：只支持 text-to-video / image-to-video；480P；5 秒；最多 1 张图。
- `references/happywan-sop.md` 保留模型参数、节点数据与 HTTP 兜底路径；机械步骤统一走 `xl-canvas-*`。
- 费用以 OpenTV take 的 costUsd 为准，并用余额差复核（不一致以实际扣费为准）。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-happywan --next xl-clip-review`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
