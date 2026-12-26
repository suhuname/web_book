# PROP-20261225-04 · 返工改词后同步 OpenTV canvas node（ch9 两次返工复盘）

- 触发：ch9 批（2026-12-25）两处返工。① seg09 u2 手部特写 3 次 `content_policy_violation`（未扣费）→ 回 `xl-unit-plan` 改「面部近景」新镜头；② seg23 u3 顾深穿深灰短袖（该 unit 只挂 `lin_cf` ref）→ clip-review reject → 补 `gu_office` ref + 深蓝长袖字眼重做。
- 共同偏差（≥2 次）：**只改 workorder 的 prompt / refs 没有效果** —— `run-frames` / `run-videos` 实际执行的是 OpenTV canvas 节点的 `data.prompt` / `negativePrompt`，参考图靠 canvas 边；不改 canvas 会用旧 prompt 生成（seg09 第 1 次重设因此废 1 张首帧 $0.001）。
- 建议 before→after（低风险，属 `xl-unit-plan` / `xl-firstframe` 的 mechanics）：
  - `xl-unit-plan` 步骤 7「回炉改词」加一句：改完 workorder 后，必须把 `units[k].prompt/negativePrompt`（改 refs 时 `refs[]`）同步到 canvas `frame-uN` 与 `video-uN` 的 node.data；改 refs 需同步重连 `ref_image` 边；同步后 `run` 前用 get_canvas 抽查 prompt 一致。
  - `xl-firstframe` 步骤 2「参考图生图」加一句：同框每个有锁定形象的人都写进 `refs` 且 framePrompt 用「参考图N的…」+ 服装字眼；否则易生成服装不符（seg23 u3 实锤）。
  - （可选）`xl-happywan` 失败分支：同一 prompt `content_policy_violation` 连续 2 次 → 不再原样第 3 次，而是回 xl-unit-plan 换镜头方案（本批第 3 次改措辞仍拒，改相机位/镜头后 1 次成功）。
- 本批已做的临时兜底（未改 active skill）：`temp/xl-batch/rework-ch9-seg09-2.mjs` + `ch9-seg09-fix-canvas-prompt.mjs` 负责同步 canvas 节点并计废片 $0.001；`rework-ch9-seg23-u3.mjs` 同步提示词并加 ref 边。
- 回归：本批返工后两条视频均 1 次成功；35 段 validate + verify PASS；check-skills 通过。未改任何 SKILL.md / 模型 / 价格。
- 状态：提案（未落）；等下次改技能时一起做 before→after 回归。
