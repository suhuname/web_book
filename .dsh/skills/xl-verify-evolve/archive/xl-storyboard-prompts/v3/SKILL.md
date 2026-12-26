---
name: xl-storyboard-prompts
description: 为每段写微镜头提示词和台词表。
version: 3
---

# xl-storyboard-prompts

> 只做一件事：在 beats 基础上补全该段 15 秒提示词 + 台词表，并过校验。

## 接口卡
- **读**：`workorder.source.beatsFile`、`data/chapters/ch{N}.json`、`data/storyboard_ch{N}.md`（只读参考）
- **写**：`data/xl/ch{N}/seg{SS}/prompts.md`；`workorder.source.promptsFile`、`stage="prompts"`、`next=["xl-unit-plan"]`
- **不做**：不拆 5 秒单元、不生成首帧、不改正文/旧分镜。

## 步骤
1. 读 beats 与工作单，确认图片编号（图片1 林晚 / 图片2 顾深 / 其余见 `assets/manifest.json`）。
2. 写「15 秒提示词」：`15秒都市电影实拍，… 0-3秒：… 3-6秒：… 6-9秒：… 9-12秒：… 12-15秒：… 音效：…`。五个时间码齐全，每段有景别/机位 + 动作 + 情绪；带图片编号与服装版本。
3. 写「台词表」：`时间 | 说话人 | 台词（逐字） | 字幕文案 | 呈现`。默认**画面 + 后期字幕**，不要求模型出对白原声；要人物出声时交 `xl-dialogue-voice`（不改本台词表）。
4. 写「参考图映射」：图片N → 角色 → 服装变体 → 实际文件路径；并写本段负向词。
5. 跑校验：`node .dsh/skills/xl-storyboard-prompts/scripts/check-prompts.mjs data/workorders/ch7_seg02.json`（五时间码、台词逐字、字幕表覆盖全部对白、总长 15、无「同上」）。不过不收工。
6. 更新工作单：`stage="prompts"`、`next=["xl-unit-plan"]`、`updatedAt`。

## 硬规则
- 台词与归属不许改；15 秒容量 40–70 字，超了回 `xl-storyboard-beats` 重切，不自作主张改。
- 画面里不写文字 / 字幕 / 杯套标签字号；一律后期贴。
- 本技能只出 15 秒提示词，不代替 `xl-unit-plan` 拆 5 秒。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-storyboard-prompts --next xl-unit-plan`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
- 模板与校验项见 `references/prompt-spec.md`。
