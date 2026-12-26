---
name: xl-storyboard-prompts
description: 为每段写微镜头提示词和台词表。
version: 7
---

# xl-storyboard-prompts

> 只做一件事：在 beats 基础上补全该段 15 秒提示词+台词表，并过校验。

## 接口卡
- **读**：`workorder.source.beatsFile`、`data/chapters/ch{N}.json`、`data/storyboard_ch{N}.md`（只读参考）
- **写**：`data/xl/ch{N}/seg{SS}/prompts.md`；`workorder.source.promptsFile`、`stage="prompts"`、`next=["xl-unit-plan"]`
- **不做**：不拆 5 秒单元、不生成首帧、不改正文/旧分镜。

## 步骤
1. 读 beats 与工作单，确认图片编号（图片1 林晚/图片2 顾深/其余见 `assets/manifest.json`）。
2. 写「15 秒提示词」：`15秒都市电影实拍，… 0-3秒：… 3-6秒：… 6-9秒：… 9-12秒：… 12-15秒：… 音效：…`。五个时间码齐全，每段有景别/机位+动作+情绪；带图片编号与服装版本。**声音只写两类：人物说话声（现场对白+内心独白，引号原句前用 voice-cast 固定声线短语）+ 音效（环境底噪、动作拟音）；不写背景音乐／配乐／BGM。**内心独白在固定声线短语后接 voice-cast 的「内心独白声线」原句（更轻更内收、气声更多；回音／混响明显更重）；现场对白保持干声、无回音。
3. 写「台词表」：`时间 | 说话人 | 台词（逐字） | 字幕文案 | 呈现`。对白逐字照正文、呈现「后期字幕」；**第三人称旁白不再写**——非对白叙事改主视角角色（默认林晚）第一人称「我……」内心独白：说话人写 `林晚·内心独白`、呈现写 `画外音 + 后期字幕`。**v2（2026-12-26）：内心独白字幕文案用全角括号 `（…）` 包住（台词列仍写括号内原文）；手机消息行说话人写 `顾深·消息`、呈现写 `发送者本音念出（画外音） + 后期字幕`，提示词里由发送者本音念出（不再写「无语音」）。**默认 `subtitle-only` 在提示词里写声音，不加载音频技能
4. 写「参考图映射」：图片N → 角色 → 服装变体 → 实际路径；写本段负向词（**加「背景音乐、配乐、BGM」**）
5. 跑校验：`node .dsh/skills/xl-storyboard-prompts/scripts/check-prompts.mjs data/workorders/ch7_seg02.json`（五时间码、台词逐字、字幕表覆盖全部对白、总长 15、无「同上」）。不过不收工。
6. 更新工作单：`stage="prompts"`、`next=["xl-unit-plan"]`、`updatedAt`。

## 硬规则
- 对白与归属逐字不改；非对白叙事只做第一人称内心独白改写，事实/情绪不变；15 秒容量 40–70 字（对白+独白+消息），超了回 `xl-storyboard-beats` 重切。
- **手机消息（v2）必须念**：保留 `kind:"message"` 语义（说话人列写 `X·消息`）；提示词写 `手机消息语音：X本人念出自己发出的消息（画外音，不是现场开口说话，画面中人物嘴唇闭合、不对口型）：“原文”` + 该角色固定声线短语；不用内心独白声线（干声、无回音）。禁止「无语音 / 消息字幕」。
- 声音只有人物说话声+音效；negative 必压「背景音乐、配乐、BGM」。内心独白须写画外音、嘴唇闭合不对口型、用该角色固定声线念，并接 voice-cast「内心独白声线」原句（更轻、更内收、气声更多，回音／混响明显更重）；不能改成开口对白。negative 不压「回音／混响／回声」
- 画面里不写文字/字幕/杯套标签字号；一律后期贴。
- 本技能只出 15 秒提示词，不代替 `xl-unit-plan` 拆 5 秒。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-storyboard-prompts --next xl-unit-plan`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；为空才用默认 next。
- 模板与校验见 `references/prompt-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
