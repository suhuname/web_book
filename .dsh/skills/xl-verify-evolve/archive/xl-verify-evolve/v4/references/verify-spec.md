# 验证与演化规范（xl-verify-evolve）

## 验证（每次 15 秒段交付后）

1. 结构：`node .dsh/skills/xl-verify-evolve/scripts/validate-workorder.mjs data/workorders/<id>.json`
   - 按 `_shared/workorder.schema.json` 校验（JSON Schema 子集，无依赖）；
   - 不变量：`route` 非空 ⇒ `next == [route[0]]`；`route` 为空 ⇒ `next == []`。
2. 全链：`node .dsh/skills/xl-verify-evolve/scripts/verify-workorder.mjs data/workorders/<id>.json`
   - **通用**：按该单自己的 `params` 判画幅 / 音频策略，不再只认 ch7_seg02（任何章、任何段、16:9 / 9:16 / 1:1）。
   - params 价格档：`opendesign:happywan-lite` / `480p` / `5` 秒
   - units：3 条、连续 0-15、各 5 秒；全部 pass
   - 画幅：16:9 = 854×480；9:16 = 480×854；1:1 = 480×480（首帧只核比例；clip 短边 480 + 比例；成片精确宽高）
   - `subtitle-only`（默认）：**保留原带音轨**——clip 有音轨 ⇒ 成片必须有 AAC，否则 fail（2026-12-25 纠偏：用户只要不加背景音乐，不要静音；v6 的 `-an` 静音已废止）；clip 无音轨才允许无音轨。`native-*`：要求对应 clip 有音轨、`generateAudio=true`、checks 有 `xl-dialogue-voice` / `xl-ambient-sound` 的 pass；有 `bridges[]` 必须全 pass 且有 `xl-clip-bridge` 的 pass
   - 文件存在：frames / clips / deliverables / .ass / preview
   - ffprobe 实测：成片 duration 15.000±0.05、宽高、fps 24
   - 成本：`costUsd <= hardCapUsd`，与 attempts 合计一致
   - checks 包含 xl-video-gate / xl-clip-review / xl-stitch 的 pass；xl-verify-evolve 的 pass 缺了只 warn
   - stage == stitched | logged | verified，next == []，route 空
3. 人工 / 代理肉眼：
   - 看 `assets/renders/ch{N}/ch{N}_seg{SS}_15s_preview.png`（字幕）
   - 抽 clip 关键帧，确认人物 / 服装 / 动作
   - 默认也要确认成片保留原带音轨（clip 有音轨而成片没音轨 = 丢音轨）；听感 / 电平看 `xl-stitch/scripts/audio-qc.mjs` 输出（LUFS / 相邻差 warn 只提示，原带模型音轨偏轻或跳属已知）；`native-*` 另有对应验声 gate
4. 余额对账 → 写 `workorder.costAudit = {balanceBeforeUsd, balanceAfterUsd, deltaUsd, attemptsSumUsd, matched, checkedAt, note}`；`matched = |deltaUsd − attemptsSumUsd| < 0.0005`。
5. 写 `data/xl/ch{N}/seg{SS}/verify.md`：通过 / 不通过项、证据、结论。
6. 写 case：`xl-verify-evolve/cases/CASE-YYYYMMDD-<id>.md`
7. 更新 `.dsh/skills/_evolution/STATUS.md`

## 自动检查（verify-workorder.mjs）

- 见上 2；结构校验先走 `validate-workorder.mjs`（verify 会 import 它）。
- 每次改技能管线后跑 `check-skills.mjs`：它现在还会对账 `AGENTS.md` 的技能总数 / 分组计数 / description，以及 `_evolution/STATUS.md` 的版本行与 frontmatter `version`。

## 演化

### 触发
- 同一类偏差 ≥2 次
- 出现没覆盖的新任务
- 用户指出问题

### 流程
1. 写 case（偏差 + 证据文件 + 影响）
2. `proposals/PROP-YYYYMMDD-NN.md`：
   - 目标技能 + 段落（引用 `SKILL.md:行号`）
   - before → after（逐句）
   - 为什么（证据）
   - 回归方案（`check-skills.mjs` + 已有 case 回放 / dry-run）
   - 风险等级（低 / 高）
3. 低风险（措辞、检查项、示例）：回归通过 → 落盘 → 版本 +1 → CHANGELOG → 旧版存 `archive/<skill>/v{n}/` → 修改 `SKILL.md` 的 `version:`（或新核对项）
4. 高风险（换模型/价格策略、增新技能、删硬规则、改正文/分镜）：**只提案，等用户确认**
5. 每次改动都要有回归证据：`proposals/` 里写命令与结果输出摘要；`CHANGELOG.md` 记录日期/技能/版本/改动

### 边界
- 验证技能只记录、验证、提案；不替代其他技能干活（不生成、不剪片）
- 任何花钱的回归测试先报预算再经确认
- 不改正文 / 分镜

## 文件

- `cases/CASE-YYYYMMDD-<id>.md`
- `proposals/PROP-YYYYMMDD-NN.md`
- `archive/<skill>/v{n}/`（旧版整个技能目录副本）
- `../../_evolution/STATUS.md`、`../../_evolution/CHANGELOG.md`
