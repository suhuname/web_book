---
name: xl-unit-plan
description: 把15秒分镜拆成3条5秒单元。
version: 6
---

# xl-unit-plan

> 只做一件事：把 15 秒分镜拆成 3 条 5 秒单元，写清镜头、动作、台词和预算。

## 接口卡
- **读**：`workorder.source.beatsFile`、`workorder.source.promptsFile`、`workorder.params.aspectRatio`
- **写**：`workorder.units[]`、`workorder.params`、`budgetUsd` / `hardCapUsd`、`stage="units"`、`next=["xl-firstframe"]`
- **不做**：不写 15 秒总提示词、不做首帧、不改台词。

## 步骤
1. 读 5 个 3 秒节拍 + 台词表，重排为 3×5 秒：`u1 [0,5]`、`u2 [5,10]`、`u3 [10,15]`（连续、不重叠、总长 15）。
2. 每个 unit 写：`id`（u1..u3）、`index`、`startSec`、`endSec`、`durationSec`、`shot`、`camera`、`action`、`dialogues[]`、`subtitle`、`prompt`、`negativePrompt`、`status:"planned"`、`attemptCount:0`、`videoCostUsd:0.0095`。`dialogues[]` 对白 `{speaker,text}`；内心独白 `{speaker,text,kind:"inner"}`（第一人称、要念出来）；`subtitle` 是要烧的那句原文。
3. `prompt` 必须自包含（禁止「同上 / 接上段」）：风格 + 场景/时间/光 + 角色外形与服装 + **起点画面** + 一个主要动作 + 镜头运动 + 情绪。可把相邻微节拍并进一个 5 秒镜头，在 `notes` 写清「3 秒节拍 → unit」映射，对白/动作/情绪一个不漏。**`prompt` 必带声音，只写两类：人物说话声（对白 / 内心独白）+ 音效；不写背景音乐／配乐／BGM**，`negativePrompt` 加「背景音乐、配乐、BGM」。内心独白另接 voice-cast「内心独白声线」原句（更轻更内收、气声更多、更慢，回音／混响明显更重）；现场对白干声无回音。写法见 unit-spec。
4. `params` 锁定：`videoModel="opendesign:happywan-lite"`、`resolution="480p"`、`durationSec=5`、`audioPolicy="subtitle-only"`、`maxRetriesPerUnit=2`、`frameModel="opendesign:nano-banana-3-lite"`、`frameResolution="1K"`、`subtitleBurn=true`。
5. 预算：`budgetUsd = 3×0.0095 + 3×0.001 = 0.0315`；`hardCapUsd = 0.06`（含同档重试上限）；`costUsd` 不动。
6. 完成判定：恰 3 条、每条 5 秒、起止连续、台词无遗漏、状态合法。
7. **回炉改词**：`xl-clip-review` / `xl-video-gate` reject 且归因 `prompt`（动作没做 / 转头 / 构图冲突）→ 只改该 unit 的 `prompt` / `negativePrompt` / 必要时 `action`，在 `notes.rework` 写原因；不动台词、单元结构、预算；改完回 `xl-firstframe`。

## 硬规则
- 只允许 HappyWan Lite / 480P / 5 秒；同一条最多重试 2 次；不静默升级档位。
- 一个 5 秒 unit 必须是**一个首帧能起的连续镜头**；不跨场景、不写切镜。
- `dialogues[]` + `subtitle` 必须保留；2026-12-25 起 `subtitle-only` 也在 prompt 写人物说话声 + 音效（无配乐），原带音轨保留。默认不加载音频技能；要走 `native-*` 独立设计 / 验声才用 `xl-dialogue-voice`（对白 + 内心独白）/ `xl-ambient-sound`。要接缝 → `xl-clip-bridge`。
- **旁白已废**：第三人称叙事改主视角角色（默认林晚）第一人称内心独白 `kind:"inner"`，要有声音：画外音、嘴唇闭合不对口型、用该角色固定声线念，并接 voice-cast「内心独白声线」原句（更轻更内收、气声更多、更慢，回音／混响明显更重）；现场对白干声无回音；不要写成开口对白或只当字幕。
- `prompt` 主干 + `negativePrompt` 基础归本技能；追加顺序固定 **主干 → 对白 → 环境声**，别重排 `xl-dialogue-voice` / `xl-ambient-sound` 写进去的段落。
- 关键「不做」的动作要写死成正面约束（例：`头也不回` → 「后脑勺始终正对镜头、头一动不动、绝不扭头也不露侧脸」，negative 加 转头/回头/侧脸/正脸）；只写否定句模型会转头（ch7_seg02 u2 实测）。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-unit-plan --next xl-firstframe`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
- 模板与示例见 `references/unit-spec.md`。
