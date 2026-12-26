---
name: xl-unit-plan
description: 把15秒分镜拆成3条5秒单元。
version: 12
---

# xl-unit-plan

> 把 15 秒分镜拆成 3 条 5 秒单元，写清镜头、动作、台词、预算。

## 接口卡
- **读**：`workorder.source.beatsFile`、`workorder.source.promptsFile`、`workorder.params.aspectRatio`
- **写**：`workorder.units[]`、`workorder.params`、`budgetUsd` / `hardCapUsd`、`stage="units"`、`next=["xl-firstframe"]`
- **不做**：不写 15 秒总提示词、不做首帧、不改台词。

## 步骤
1. 读 5 个 3 秒节拍 + 台词表，重排为 3×5 秒：`u1 [0,5]`、`u2 [5,10]`、`u3 [10,15]`。
2. 每个 unit 写：`id`（u1..u3）、`index`、`startSec`、`endSec`、`durationSec`、`shot`、`camera`、`action`、`dialogues[]`、`subtitle`、`prompt`、`negativePrompt`、`status:"planned"`、`attemptCount:0`、`videoCostUsd:0.0095`。`dialogues[]` 四类：对白（spoken）/ 内心独白（`kind:"inner"`）/ 手机消息（`kind:"message"`）/ 旁白（`kind:"narration"`，speaker=`旁白`，第三人称）；字段见 unit-spec。`subtitle` 要烧的字幕：**v5 内心独白 `（…）`、旁白 `【…】`、手机消息 `发送者：原文`；对白不加括号。括号只在字幕层，不进 `text` 或 prompt**。
3. `prompt` 须自包含：风格+场景/时间/光+外形与服装+**起点画面**+主要动作+镜头运动+情绪；`notes` 写「3 秒节拍 → unit」。**必带声音：人物说话声（对白 / 内心独白）+ 音效；不写配乐 BGM**；**v5 旁白只上字幕、不写进 prompt**。`negativePrompt` 加「背景音乐、配乐、BGM」。声线与模板见 `references/unit-spec.md`。
4. `params` 锁定：`videoModel="opendesign:happywan-lite"`、`resolution="480p"`、`durationSec=5`、`audioPolicy="subtitle-only"`、`maxRetriesPerUnit=2`、`frameModel="opendesign:nano-banana-3-lite"`、`frameResolution="1K"`、`subtitleBurn=true`、`subtitleConvention="v5"`。
5. 预算：`budgetUsd = 3×0.0095 + 3×0.001 = 0.0315`；`hardCapUsd = 0.06`；`costUsd` 不动。
6. 完成判定：恰 3 条、每条 5 秒、起止连续、台词无遗漏、状态合法。
7. **回炉改词**：reject 且归因 `prompt` → 只改该 unit 的 `prompt` / `negativePrompt` / 必要时 `action`，`notes.rework` 写原因；不动台词、结构、预算；改完回 `xl-firstframe`。

## 硬规则
- 只允许 HappyWan Lite / 480P / 5 秒；同一条最多重试 2 次；不静默升级档位。
- 一个 5 秒 unit 必须是**一个首帧能起的连续镜头**；不跨场景、不写切镜。
- `dialogues[]` + `subtitle` 必须保留；`subtitle-only` 也写声音、保留原带音轨。默认不加载音频技能；`native-*` 才用 `xl-dialogue-voice` / `xl-ambient-sound`；接缝 → `xl-clip-bridge`。
- **旁白 vs 内心独白（v3）**：先过归属四问（`_shared/workorder.md`）。内心独白只写该角色**此刻知道**的**心里话 / 念头**（第一人称、画外、闭唇、声线原句）；**未发生 / 预知 / 不知道 / 不在场、人物当前状态（神态、生理反应、动作）描述 → `kind:"narration"` 旁白**（speaker `旁白`、第三人称、字幕 `【…】`），不得硬改成内心独白。**v5 旁白只上字幕、不念（不写进 prompt、不进 delivery）**。
- **手机消息（v4）只上字幕、不念**：`kind:"message"` 的 `subtitle` / `displayText` 写 `发送者：原文`；prompt 不写消息原文 / 朗读句，不进 `delivery`。旁白（v5）同上只上字幕。细则见 `references/unit-spec.md`。旧单照旧念。
- `prompt` 主干与 `negativePrompt` 基础归本技能；顺序 **主干 → 对白 → 环境声**，别重排音频技能的段。
- 关键「不做」动作写成正面约束。
- `route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-unit-plan --next xl-firstframe`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；空时用默认 next。
- 细则见 `references/unit-spec.md`。

原文见 `references/full-original.md`。
