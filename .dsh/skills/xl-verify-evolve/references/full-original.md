---
name: xl-verify-evolve
description: 验产出、追偏差、改技能并留回归。
version: 5
---

# xl-verify-evolve

> 横向验证 + 自我演化：判「流程和技能本身」，不替 `xl-clip-review` 判单条片；不替代别的技能干活。

## 接口卡
- **读**：`workorder` 全部、`data/xl/...` 产物、各 `xl-*/SKILL.md`、`_evolution/STATUS.md`、案例库
- **写**：`data/xl/ch{N}/seg{SS}/verify.md`；`xl-verify-evolve/cases/CASE-*.md`；`_evolution/STATUS.md`；必要时 `proposals/PROP-*.md` + `_evolution/CHANGELOG.md` + `archive/...`；`workorder.costAudit`（余额对账）；`stage="verified"` 或 `blocked`
- **不写**：不生成片、不改正文/分镜、不悄悄改模型/价格策略。

## 每次交付后的验证
1. 先跑 `node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/<id>.json`（schema + route/next 不变量）；再跑 `node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/<id>.json`（**通用**：按该单 `params` 的画幅 / 音频策略判，不再只认 ch7_seg02），并**肉眼复核**关键产物（抽帧看字幕、时长）。
2. 对照契约：3 单元 × 5 秒 = 15s；首帧/片段文件存在；成片 15.000s / 480p；成本 ≤ 预算与硬顶；失败/重试有记录；字幕与台词表一致（`kind:"inner"` 的内心独白要有声音：prompt 含独白原文 + 画外音 + 嘴唇闭合措辞 + 更轻更内收 + 更重回音／混响声线）；证据齐全。
3. 记 case 到 `xl-verify-evolve/cases/CASE-YYYYMMDD-<id>.md`：哪一步、偏差、证据、是否影响成片、是否触发进化。
4. 对账：用平台余额差写 `workorder.costAudit`（`balanceBeforeUsd / balanceAfterUsd / deltaUsd / attemptsSumUsd / matched`）；`matched = |delta − attemptsSum| < 0.0005`。
5. 更新 `_evolution/STATUS.md`（verified 段数 / 受阻 / 待提案）。

## 触发进化
- 同一类偏差 ≥2 次 / 出现没覆盖的新任务 / 用户指出问题 → 复盘提案：定位具体技能的具体段落，写 before→after（改哪句 / 加哪条检查 / 改哪个 reference）。
- 改前回归：`node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`（description 字数、接口卡、references、路径）＋ 用已有 case 回放 / dry-run。花钱测试先报预算。
- 低风险（措辞、检查项、示例）回归通过后可自动落：版本 +1、CHANGELOG、旧版存 `xl-verify-evolve/archive/<skill>/v{n}/`。
- 改模型/价格策略、增加新技能、删硬规则、改正文或分镜 → **必须先问人**，提案只写不改。

## 落点
`cases/` 案例、`proposals/` 提案、`archive/` 旧版；`.dsh/skills/_evolution/STATUS.md` 总览；`.dsh/skills/_evolution/CHANGELOG.md` 变更记录。详细规则见 `references/verify-spec.md`。
