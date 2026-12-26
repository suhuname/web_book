# CASE-20261226 · v4 手机消息只上字幕（发送者：原文）、不再念

## 触发

用户：「之前说发的手机消息需要对应角色读出来，这条去掉，因为去当前模型还是有些太复杂，后续发消息只需要字幕显示，只需要在消息前面加上角色名」。
方案确认时用户选：「只改新单规则，ch14 两单不动」。

## 结论（新单起；旧 v2/v3 单与旧成片不回改）

- 手机消息 `kind:"message"` **只上字幕、不念**。
- 字幕显示 `发送者：原文`（全角冒号，例 `顾深：到了说一声。`，不加括号）；沿用 ch11 消息卡：`subtitleTimings[].displayText` 带前缀，可 `style:"Message"` + 名字加粗。
- `dialogues[]` 仍写 `speaker`=发送者本人名、`text`=原文（不带前缀）；`subtitleTimings` 消息条 `kind:"message"`, `sender`, `text`, `displayText`, `render:true`。
- 15 秒 / 5 秒 prompt 不写消息原文、不写「手机消息语音 / 本人念出 / 画外音」；画面只拍手机亮屏、屏幕不给可读文字。消息不进 `voiceCast` / `delivery`，`xl-dialogue-voice` 不写 cue，不验消息人声。
- 入点跟画面里手机亮屏 / 消息出现（没有发送者画外音起点可对）。
- 新单 `params.subtitleConvention:"v4"`（`xl-workorder-init` 默认）。`inner` 仍 `（…）`、`narration` 仍 `【…】` 且照旧念。
- 旧 v2/v3 单的 `kind:"message"` 仍按旧规「发送者本音画外念出」强检；无字段旧单按旧规。
- 用户明确不改 `ch14_seg01` / `ch14_seg14`（两单仍 v3，prompt 仍带手机消息朗读句）。

## 改了哪里

12 个 xl-* version +1：xl-workorder-init 4→5、xl-storyboard-beats 6→7、xl-storyboard-prompts 8→9、xl-unit-plan 10→11、xl-dialogue-voice 9→10、xl-ambient-sound 7→8、xl-video-gate 10→11、xl-happywan 8→9、xl-clip-review 9→10、xl-stitch 13→14、xl-verify-evolve 10→11、xl-skill-compose 5→6。
共享契约 / 文档：`_shared/workorder.md`、`workorder.schema.json`（加 v4 枚举、subtitleTimings 字段）、`AGENTS.md`、`data/xl/voice-cast.md`、相关 references / checklist、`_evolution/STATUS.md` / `CHANGELOG.md`。
脚本：`new-workorder.mjs` 默认 v4；`verify-workorder.mjs` v4 message 只核前缀（subtitle / displayText / ASS）+ prompt 无消息原文 / 朗读句；`check-prompts.mjs` v4 消息行 `字幕文案`=`X：原文`、`呈现`=后期字幕、prompt 无原文 / 朗读句；`check-voice.mjs` v4 message 不进 voiceCast / delivery / 验声。

## 回归

- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过（49 个）。
- `node temp/xl-v4-message-subtitle-20261226/regression/test.mjs` → 全部通过：
  - 正例：ch13_seg02 改 v4 + u2 加一条 `kind:"message"`、`顾深：嗯。` → validate + verify + check-prompts 通过。
  - 反例全被拦：subtitle 缺角色名前缀；timings 缺 displayText；prompt 仍写消息原文 / 朗读句；speaker 带「消息」后缀；像消息但 kind 不是 message；ASS 无「发送者：」前缀。
  - 旧 v2 / v3 fixture 与 ch13_seg02 / ch7_seg02 的 verify 仍通过。
  - check-voice：v4 message 无 delivery 通过、带 delivery fail。
  - new-workorder 默认 `subtitleConvention=v4`。
- `node temp/xl-v3-narration-20261226/regression/test.mjs`、`node temp/xl-v2-regression/test.mjs` 重跑通过。
- $0，不调模型、不重生成、不改旧成片。
