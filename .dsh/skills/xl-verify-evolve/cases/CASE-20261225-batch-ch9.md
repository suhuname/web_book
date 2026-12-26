# CASE-20261225：ch9 01–35 批量（35 段，105 units）

> 2026-12-25 音频纠偏：本文件记录的「subtitle-only 无音轨 / 静音」已被 `CASE-20261225-ch9-audio.md` 推翻——ch9 35 段已重拼，保留 HappyWan 原带 AAC 人声／环境声。

- 范围：35 段（105 units），新编分镜自 `data/chapters/ch_9.json`；全部 verified（35/35），每段 3/3 PASS。
- 验证：35× `validate-workorder.mjs` + `verify-workorder.mjs` 通过（15.000s / 854×480 / 24fps / h264 / subtitle-only 成片无音轨 / costUsd==attempts 合计 / ≥3 video success attempts）。证据：`data/xl/ch9/segNN/verify.md`、`data/xl/ch9/BATCH_REPORT.md`。
- 成本：workorder 合计 $1.115 + 程昱商务定妆 $0.001 = $1.116；余额 27.554 → 26.437（opentv doctor 实测）。滚动余额 27.553 → 26.438，较实测多 $0.001（3 位小数显示取整；逐段 attempts 各自对平）。1 条 fetch failed 首帧重试成功，未扣费。
- 首次执行 2026-12-25「subtitle-only 成片静音」：stitch.mjs 改 trim+成片 `-an`，35 条成片 ffprobe 无 audio stream；修完 record-review/record-verify 的 md 文案（原 h264+aac → h264 无音轨）。

## 偏差 / 返工

1. **ch9_seg09/u2 — content_policy_violation 3 次（均未扣费）**。原「手部特写交握/指节泛白/发抖」prompt 第 1 次被拒；原样重试第 2 次被拒；改安全措辞（交握、收紧、松开）第 3 次仍被拒。未再硬刷 → 回 `xl-unit-plan` 把 u2 重设为「近景面部 + 忍泪」（同 5s 槽位、同字幕/时长/预算），新首帧 + 新视频 1 次成功。旧首帧/结果留档 v1、3 条 failed clip attempts（$0）保留；成本 $0.0335（+$0.002）。**教训：同 prompt 被 content policy 连续拒 3 次就换镜头，不要第四次硬刷；不能只改 workorder prompt——必须同步 canvas `frame-uN` / `video-uN` 的 node.data.prompt，否则 run 节点仍用旧 prompt（本批因此多废 1 张首帧 $0.001）。**
2. **ch9_seg23/u3 — 服装不符（clip-review reject）**。u3 只带 `lin_cf` ref，未 include `gu_office`，生成顾深深灰短袖衬衫（锁定应为深蓝长袖）→ 判 reject、归因 frame/prompt。重设「顾深+林晚双人近景」，`refs=[gu_office, lin_cf]` 并写死深蓝长袖衬衫，canvas 补 `ref-gu_office → frame-u3` 边；新首帧+新视频 1 次成功。旧 clip 留档 `u3.v1.mp4` 且成本保留（$0.0095）；成本 $0.042。**教训：同框第二人的 ref 与服装字眼必须写全。**
3. 轻 warn 4 条（不重做）：seg19 u2 沈瑶由坐改站（衔接略跳）；seg34 u3 旧照以手持打印照呈现（非手机屏缩略图）；seg35 u1/u2 旧照的白裙变白色短袖/裙摆未入镜（与 ch7 白裙造型略出入）。

## 技能 / 回归状态

- 未改模型/价格；未改正文。新增 `assets/role/程昱_全身_商务.png`（3:4，864×1152）+ manifest locks「商务」+ `data/xl/roles/程昱_商务.md`；`data/xl/voice-cast.md` 加 程昱 声线短语（软约束）。
- 已改 temp 批处理脚本（非 active skill）：gate-all 支持 retryMode（返工复闸允许 costUsd>.003、额外首帧、projected ≤ hardCap）；stitch -an；record-log 章名 `九`；record-verify 文案静音；attach-final 章基准 base=42。
- **待提案（未落 skill）**：xl-unit-plan「回炉改词」/ xl-firstframe 可补一条：改 workorder prompt 后必须同步 OpenTV canvas node.data.prompt；增补/改 refs 时需同步连边。本批两次不同返工都踩到「workorder 与 canvas 不同步」，建议后续落脚本/检查。另一个观察：content_policy 连续 3 次同 prompt 被拒 → 改镜头方案而非第 4 次重试，可写进 xl-happywan 的失败分支。
