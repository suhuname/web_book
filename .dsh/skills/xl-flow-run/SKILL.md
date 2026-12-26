---
name: xl-flow-run
description: 用固定脚本跑一个影视阶段。
version: 3
---

# xl-flow-run

> 固定 CLI + 验收收口：常规一条 `flow finish` 到 `done:true`；只回一行 JSON 短回执。

## 接口卡
- **读**：workorder、canvas.json、OpenTV、`references/qc-spec.json`、`references/acceptance-rubric.json`
- **写**：workorder 阶段字段/checks/subtitleTimings/deliverables；`temp/xl-flow/<id>/`（qc.json、acceptance.json、sheets/、review-cache.json）、claims/；finalize 才写 ledger/PROGRESS/verify.md
- **不做**：不写正文/分镜；不换模型/不静默花钱；模型只判 4 类视觉硬失败

## 入口（单件=批量=1；选择器同 build-pack）
```
node .dsh/skills/xl-flow-run/scripts/flow.mjs finish --chapter 14 --segments 12-16
node .dsh/skills/xl-flow-run/scripts/flow.mjs finish --workorder <id> --verdicts '{"<id>/u1":"pass"}'
node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorder <id> --stage <阶段>
node .dsh/skills/xl-flow-run/scripts/flow.mjs status --qc --chapter 14 --from 07 --count 5
```
选择器：`--workorders a,b,c` / `--chapter --from --count` / `--segments` / `--pending`。

## `flow finish`（videos 之后只走它；验收=判决）
- 逐单串 `subtitles → audio-qc → report → 视觉判决 → review → stitch → audio-qc(final) → verify → finalize`。
- 回执三种：
  - `decision:"pending"`：只列 `pendingItems[]`（unit + 1 张 contact sheet，4 帧=左到右 1–4）。只 `read_image` 这些 sheet，再一次 `--verdicts '{"<wo>/u1":"pass","<wo>/u2":"key_action_missing@2"}'` 提交；没列出仍 pending。
  - `done:true`：**终点**，直接按回执答复（成片路径/costUsd/warningCount）；不再补记、改措辞、补经验、重验。
  - `blockers[]`：带 `action`（reject_unit / rerun_stage / stop_manual）。视觉拒绝→`flow reject --workorder <id> --unit uK --reason-code <code>`→`flow videos`→再 finish。`stop`/`locked`/`stateChangedByOther` 停手报告。
- 模型只判硬失败码：`character_mismatch` / `key_action_missing` / `ghosting` / `watermark_text`（`references/acceptance-rubric.json`）。其余疑点不拒绝、不写保留项。判决按 clipSha+rubric 缓存（`review-cache.json`）；成片后默认 0 次目视。
- 判决表 `temp/xl-flow/<id>/acceptance.json`（批量 `temp/xl-flow/acceptance/<batch>.json`）：`decision pass|pending|fail`、`counts{pass,warn,fail,pending}`、`items[]`（绑 sha256）、`blockers[]`、`pending[]`。`warn` 只记录不阻断、不进回执待办。
- 单一写者 claim：`temp/xl-flow/claims/<id>.json`（owner+lease）；被占回 `locked:true/lockedBy`（exit 3，不写）；批量全拿或全不拿；写前 `updatedAt/stage` 被改 → `stateChangedByOther`。

## 单步阶段（老入口也走同一验收引擎）
`gate → videos → subtitles → audio-qc → report → review → stitch → verify/finalize`；`reject` 定向退 unit；`migrate-v5` 先 `--dry-run`；`sync`；`status --qc`。各阶段语义/阈值见 `references/flow-spec.md`。
- `verify`/`finalize`：acceptance 必须 pass；validate+verify 通过才自动 finalize（verified/costAudit/verify.md/ledger/PROGRESS）→`done:true`。stitch 后不再指 xl-verify-evolve。
- `--dry-run` 只报计划不写盘不花钱；写前备份 `temp/xl-flow/<id>/backup/`；回执带 `budget`（`--session`/`DSH_SESSION_ID`），`stop:true` 停手。
- 阈值只改 `references/qc-spec.json`；硬失败码只改 `references/acceptance-rubric.json`（改 id 失效缓存）。