---
name: xl-storyboard-prompts
description: 为每段写微镜头提示词和台词表。
version: 10
---

# xl-storyboard-prompts

> 只做一件事：在 beats 基础上补全该段 15 秒提示词+台词表，并过校验。

## 接口卡
- **读**：`workorder.source.beatsFile`、`data/chapters/ch{N}.json`、`data/storyboard_ch{N}.md`（只读参考）
- **写**：`data/xl/ch{N}/seg{SS}/prompts.md`；`workorder.source.promptsFile`、`stage="prompts"`、`next=["xl-unit-plan"]`
- **不做**：不拆 5 秒单元、不生成首帧、不改正文/旧分镜。

## 步骤
1. 读 beats 与工作单，确认图片编号（图片1 林晚/图片2 顾深/其余见 `assets/manifest.json`）。
2. 写「15 秒提示词」：`15秒都市电影实拍，… 0-3秒：… 3-6秒：… 6-9秒：… 9-12秒：… 12-15秒：… 音效：…`。五个时间码齐全，每段有景别/机位+动作+情绪；带图片编号与服装版本。**声音写：人物说话声（对白 / 内心独白）+ 音效；不写背景音乐／配乐／BGM。** **旁白（v5）与手机消息（v4）只上字幕，不写进提示词（不写原文 / 声线 / 朗读句）；消息画面只写手机亮屏。** 声线见 `data/xl/voice-cast.md` 与 `references/prompt-spec.md`。
3. 写「台词表」：`时间 | 说话人 | 台词（逐字） | 字幕文案 | 呈现`。**v5：对白逐字照正文、`后期字幕`；内心独白行 `林晚·内心独白`、第一人称「我」、字幕 `（…）`、`画外音 + 后期字幕`；旁白行 `旁白`、第三人称、字幕 `【…】`；消息行 `顾深·消息`、字幕 `顾深：原文`（发送者名前缀、不加括号）；旁白与消息的呈现只写 `后期字幕`（消息：`后期字幕（角色名：原文）`），不写画外音/念出。** 台词列写括号内原文；括号只在字幕列。默认 `subtitle-only` 也写声音，不加载音频技能。
4. 写「参考图映射」：图片N → 角色 → 服装变体 → 实际路径；写本段负向词（**加「背景音乐、配乐、BGM」**）。
5. 跑校验：`node .dsh/skills/xl-storyboard-prompts/scripts/check-prompts.mjs data/workorders/ch7_seg02.json`。不过不收工。
6. 更新工作单：`stage="prompts"`、`next=["xl-unit-plan"]`、`updatedAt`。

## 硬规则
- 对白与归属逐字不改；15 秒容量 40–70 字（对白+独白+旁白+消息），超了回 `xl-storyboard-beats` 重切。
- **v3 归属四问**（`_shared/workorder.md`「旁白 vs 内心独白」）：内心独白只写该角色**此刻知道**的**心里话 / 念头**；**未发生 / 预知 / 角色不知道 / 不在场、以及人物当前状态（神态、生理反应、动作）的描述 → 旁白 `kind:"narration"`**，第三人称，**v5 只上字幕、不念（不写进提示词）**，不得硬改成「我」的内心独白；内心独白也不得改成第三人称旁白。
- **手机消息只上字幕（v4）**：`kind:"message"` 不念——字幕文案写 `发送者：原文`；15 秒提示词**不写消息原文、不写「手机消息语音 / 本人念出 / 画外音」朗读句**，只写手机亮屏 / 看手机等画面。旧 v2/v3 单仍按旧规念出。
- 内心独白须写画外音 + 嘴唇闭合不对口型 + 该角色固定声线 + voice-cast「内心独白声线」原句；**v5 旁白不写声线 / 画外朗读句**（旧 v3/v4 仍写 `画外旁白`、`叙述者`、`不是任何角色`、`不对口型`）。negative 必压「背景音乐、配乐、BGM」，不压「回音／混响／回声」。
- 画面里不写文字/字幕/杯套标签字号；一律后期贴。本技能只出 15 秒提示词，不代替 `xl-unit-plan` 拆 5 秒。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-storyboard-prompts --next xl-unit-plan`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；为空才用默认 next。
- 模板与校验见 `references/prompt-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
