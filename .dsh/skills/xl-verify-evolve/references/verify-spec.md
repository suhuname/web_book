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
   - **v2 / v3（`params.subtitleConvention === "v2"` 或 `"v3"`；v4/v5 继承括号与消息归属）**：`kind:"inner"` 的 `subtitle` / `subtitleTimings[].text` / `.ass` 字幕必须带全角括号 `（原文）`（括号只在字幕层，`dialogues[].text` / prompt 原文不带）；旧 v2/v3 的 `kind:"message"` 手机消息 `subtitle` 不加括号、必须由发送者本人固定声线画外念出——prompt 含发送者 + 消息原文 +「手机消息」+「画外音」+「念出」，且不得出现「无语音 / 消息字幕」；像消息但 `kind` 不是 `"message"` = fail。旧单（无此字段）按旧规、不按 v2 强检。
   - **v4（`params.subtitleConvention === "v4"`；v5 继承）**：继承 v2/v3（`inner` 用（）、`narration` 用【】）。**手机消息只上字幕、不念**：`subtitle` / `subtitleTimings[].displayText` / `.ass` 要含 `发送者：原文`（全角冒号，如 `顾深：到了说一声。`）；`subtitleTimings` 消息条要有 `kind:"message"`、`sender`、`text`=原文、`displayText`=`发送者：原文`；`dialogues[].speaker` 是发送者本人名（不带「·消息」/「（消息）」后缀）；`prompt` 不得含消息原文，也不得出现「手机消息语音 / 本人念出 / 念出自己发出的消息」；v4 message 不进 `delivery` / 不验声（`check-voice` 见 v4 message 带 delivery 判 fail）。旧 v2/v3 单的 message 仍按旧规念出；无字段旧单按旧规、不按 v4 强检。
   - **v3（`params.subtitleConvention === "v3"`；v4/v5 继承）**：在 v2 之上新增旁白 `kind:"narration"`——`speaker` 固定 `旁白`；`subtitle` / `subtitleTimings[].text` / `.ass` 字幕必须带全角方头括号 `【原文】`；`subtitleTimings[].speaker` 写 `旁白`。旧 v3/v4 单的 `prompt` 含旁白原文 +「旁白」+「画外」+「叙述者 / 不是任何角色」+「不对口型」；v5 起改为只上字幕（见下）。**v3 内心独白含疑似预叙 / 全知措辞**（如「那时的我」「还不知道」「多年后」「终将」）**或疑似人物当前状态 / 动作描写**（眼眶、颤抖、心跳、呼吸、眼泪……）→ **warn**，按 `_shared/workorder.md`「旁白 vs 内心独白」的归属四问人工复核：人物当前状态（神态、生理反应、动作）的客观描述、未发生或角色不知道的都应改 `kind:"narration"`；只有人物心里的话 / 念头且此刻已知才是 `inner`。v3 不要求旧单改回；旧 v2 / 无字段单不按 v3 强检。
   - **v5（`params.subtitleConvention === "v5"`，2026-12-26 起新单默认）**：继承 v4（`inner` 用（）、消息只上字幕 `发送者：原文`、`narration` 用【】）。**旁白也只上字幕、不念**：`subtitle` / `subtitleTimings[].text` / `.ass` 仍需全角方头括号 `【原文】`，`subtitleTimings[].speaker` 写 `旁白`；`prompt` 不得含旁白原文，也不得出现「旁白 / 叙述者」声线朗读句（旁白声线 / 画外旁白）；旁白不得有 `delivery`，`voiceCast` 不得含 `旁白`（verify-workorder fail）。旧 v3/v4 单的 narration 仍按旧规 prompt 含原文 + 旁白画外音读句并验声；旧 v2/v3 单的 message 仍按旧规念出；无字段旧单按旧规、不按 v5 强检。
   - **unit 级局部返工（v13）**：若用户只点名某条 5 秒 unit 按新约定重做（其余 unit 不回改），可在该 unit 写 `units[].subtitleConvention`（`v2`/`v3`/`v4`/`v5`）覆盖 `params.subtitleConvention`。verify-workorder 对每个 unit 的 prompt / subtitle / subtitleTimings 与 ASS 行按 `u.subtitleConvention || params.subtitleConvention` 判定；未写 = 继承 params。此时 `params.subtitleConvention` 保留旧值（如 v3），同段允许混用约定；review / checks 要写明哪条 unit 是新规、哪些仍旧规。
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

## ASS 显示层换行

长字幕按标点插 ASS 硬换行 `\N`（显示层，不动 `dialogues[].text` / `subtitleTimings[].text`）时，`verify-workorder` 的 `plainAss` 比对先 `.replace(/\\N/g, '')` 再找原文 / 括号（xl-verify-evolve v10）。别用这个容忍放过真正丢失的括号 / 原文。
