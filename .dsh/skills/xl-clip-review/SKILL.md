---
name: xl-clip-review
description: 验收5秒片段，判通过或重做。
version: 12
---

# xl-clip-review

> 验收只回答「能不能交付」：raw 5 秒只判 4 类硬失败；其余疑点一律不拒绝、不写保留项。

## 接口卡
- **读**：`workorder.units[K]`、`clips[]`、`temp/xl-flow/<id>/acceptance.json`、`temp/xl-flow/<id>/sheets/`、`.dsh/skills/xl-flow-run/references/acceptance-rubric.json`
- **写**：无手写稿；判决经 `flow finish --verdicts` 写 `temp/xl-flow/review-cache.json`（按 clipSha+rubric 缓存）；acceptance.json 由 flow 生成
- **不做**：不改视频内容/台词/验收标准；不写保留项；不逐张看 clip/成片

## 怎么判（1 张 contact sheet / unit）
1. `flow finish` 回 `decision:"pending"` 时只列缺判定的 unit 与 `pendingItems[].sheet`：1 张 4 帧，从左到右帧号 1–4。只 `read_image` 这些 sheet；不再 read_image 成片预览（默认 0 次）。
2. 只判 `acceptance-rubric.json` 的 4 个硬失败码：
   - `character_mismatch` 脸/发型/服装一眼明显不对
   - `key_action_missing` 该 unit 关键动作/核心节拍没发生
   - `ghosting` 明显叠影/穿帮
   - `watermark_text` 水印/乱码/错误烧字
3. 提交（与刚才 finish 同选择器，一次给齐）：
   `node .dsh/skills/xl-flow-run/scripts/flow.mjs finish --chapter 14 --segments 12-16 --verdicts '{"ch14_seg12/u1":"pass","ch14_seg12/u2":"key_action_missing@2"}'`
   —— `pass` 或 `<硬失败码>@<帧号>`；没列到的 unit 仍 pending。只有列明硬失败才 reject；不确定不拒绝。
4. 拒绝后按回执 `blockers[].action`：`flow reject --workorder <id> --unit uK --reason-code <code>` → `flow videos`（只跑该 unit）→ 再 `flow finish`。
5. 缓存：同 clipSha + 同 rubric 不重判；clip 重生成（哈希变了）才重新看；改 rubric id 才整体失效。听感/响度/段间差/频谱是机器 QC 的 warn，只记录、不阻断。

## 硬规则
- **旧口径作废**：「有疑点=reject」「硬项全过才 pass」「在 review.md 写逐项 pass/fail + 保留项」不再用。
- 只 4 类硬失败能 reject，必须带 code + 帧号（1–4）。其余疑点→放行，不写入待办。
- 同一条 reject 后 attemptCount≥3 → 停手报告（flow reject 会回 retry_exhausted）。
- 旧 verified 成片不回改、不重看。
- 旧版打分表仅备查：`references/review-checklist.md`（与本节冲突时以本节 + acceptance-rubric.json 为准）。