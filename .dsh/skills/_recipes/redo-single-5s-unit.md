# Recipe · 只重做某一条 5 秒单元

## 场景
已有一条 15 秒成片，验收只打回第 K 条 5 秒单元（人物/动作/穿帮问题），其余两条可继续用。

## 调用顺序
`xl-firstframe → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`

1. 读 `data/workorders/ch{N}_seg{SS}.json`，确认 `units[K-1].status=reject` 且 `attemptCount < 3`。
2. 只改该 unit：重读 `units[K-1].prompt` / `action`，必要时在 `xl-firstframe` 里生成新的 `u{K}_f.v{n}.png` 并更新 `framePath`，`status=frame_ready`。
3. `xl-video-gate` 只核这一条 + 剩余预算；通过才 `xl-happywan` 只跑这一条（`$0.0095`）。
4. `xl-clip-review` 只判这一条；通过后 `xl-stitch` 用 3 条重拼并重烧字幕 → `xl-production-log` → `xl-verify-evolve`。

## 输入输出
- 输入：工作单、`units[K-1].framePath` 的旧首帧（只读）、其余两条已通过的 `clipPath`、`units[].subtitle`
- 输出：新 `frames[]` / `clips[]` / `attempts[]` 条目；覆盖 `assets/keyframes/ch{N}/seg{SS}/u{K}_f.png` 前先把旧图改名为 `u{K}_f.v{n}.png` 留存；最终新的同名 15 秒成片

## 验收
- 旧 clip 仍在（文件名带 `v{n}` 或保留在 `raw/u{K}.v{n}.mp4`），新 clip `status=pass`
- 成片 15.000s、480P、字幕仍对、其余两条没有重新生成
- `attemptCount` 没超过 3（首次 + 最多 2 次重试）；`costUsd` 只增加 `$0.0095`（+ 首帧费用）
