---
name: xl-verify-evolve
description: 验产出、追偏差、改技能并留回归。
version: 12
---

# xl-verify-evolve

> 横向验证 + 自我演化：判「流程和技能本身」，不替 `xl-clip-review` 判单条片；不替代别的技能干活。

## 接口卡
- **读**：`workorder` 全部、`data/xl/...` 产物、各 `xl-*/SKILL.md`、`_evolution/STATUS.md`、案例库
- **写**：`data/xl/ch{N}/seg{SS}/verify.md`；`xl-verify-evolve/cases/CASE-*.md`；`_evolution/STATUS.md`；必要时 `proposals/PROP-*.md` + `_evolution/CHANGELOG.md` + `archive/...`；`workorder.costAudit`；`stage="verified"` 或 `blocked`
- **不写**：不生成片、不改正文/分镜、不悄悄改模型/价格策略。

## 步骤
1. `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/<id>.json`（schema + route/next）→ `node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/<id>.json`（通用：按该单 `params` 的画幅 / 音频策略判，不再只认 ch7_seg02）→ 肉眼复核关键产物（抽帧看字幕、时长）。
2. 对照契约：3 单元 × 5 秒 = 15s；首帧/片段存在；成片 15.000s / 480p；成本 ≤ 预算与硬顶；失败/重试有记录；字幕与台词表一致（`kind:"inner"` 的内心独白要有声音：prompt 含独白原文 + 画外音 + 嘴唇闭合措辞 + 更轻更内收 + 更重回音／混响声线）；**v2 起（v5 继承）：`subtitle` / `subtitleTimings[].text` / ASS 的独白行必须带全角括号（），消息字幕不加括号**；**v4（v5 继承）：手机消息 `kind:"message"` 只上字幕、不念——`subtitle` / `subtitleTimings[].displayText` / ASS 必须写 `发送者：原文`（全角冒号，例 `顾深：到了说一声。`），`subtitleTimings` 消息条 `kind:"message"` + `sender` + `displayText`；prompt 不得含消息原文，也不得写「手机消息语音 / 本人念出 / 画外音」；消息不进 delivery；`speaker` 不带「消息」后缀。旧 v2/v3 单的 message 仍按旧规「发送者本音画外念出」验**；**v3 起：旁白 `kind:"narration"` speaker 固定 `旁白`、第三人称，subtitle / timings / ASS 用全角方头括号 `【…】`。v5（新单默认）旁白只上字幕、不念：prompt 不得含旁白原文或「旁白 / 叙述者」声线句，旁白不进 delivery / voiceCast / 验声；旧 v3/v4 单的旁白 prompt 仍含原文 +「旁白」+「画外」+「叙述者」+「不对口型」并验声**；内心独白含疑似预叙 / 全知措辞或人物当前状态 / 动作描写只 warn，人工复核是否该改旁白；证据齐全。
3. 记 case 到 `xl-verify-evolve/cases/CASE-YYYYMMDD-<id>.md`：哪一步、偏差、证据、是否影响成片、是否触发进化。
4. 对账：用平台余额差写 `workorder.costAudit`（`balanceBeforeUsd / balanceAfterUsd / deltaUsd / attemptsSumUsd / matched`）；`matched = |delta − attemptsSum| < 0.0005`。
5. 更新 `_evolution/STATUS.md`（verified 段数 / 受阻 / 待提案）。
6. 触发进化：同类偏差 ≥2 次 / 出现没覆盖的新任务 / 用户指出问题 → 提案：定位具体技能段落，写 before→after（改哪句 / 加哪条检查 / 改哪个 reference）。
7. 改前回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`；用已有 case 回放 / dry-run。花钱测试先报预算。
8. 低风险（措辞、检查项、示例）回归通过后可自动落：版本 +1、CHANGELOG、旧版存 `xl-verify-evolve/archive/<skill>/v{n}/`。
9. 落点：`cases/` 案例、`proposals/` 提案、`archive/` 旧版；`.dsh/skills/_evolution/STATUS.md` 总览；`.dsh/skills/_evolution/CHANGELOG.md` 变更记录。详细规则见 `references/verify-spec.md`。

## 硬规则
- 改模型/价格策略、增加新技能、删硬规则、改正文或分镜 → **必须先问人**，提案只写不改。

压缩前全文见 `references/full-original.md`（细节以此为准）。
