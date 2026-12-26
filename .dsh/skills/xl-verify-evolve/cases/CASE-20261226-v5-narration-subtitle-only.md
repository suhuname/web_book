# CASE-20261226 · v5 旁白只上字幕、不再念

## 触发

用户：「改下旁白也不用念出来，只需要字幕显示就好，这个也不用在视频生成的时候做，后期加字幕的时候会处理」。

## 结论（新单起；旧 v2/v3/v4 单与旧成片不回改）

- `kind:"narration"` 仍保留：`speaker:"旁白"`、第三人称原文；`subtitle` / `subtitleTimings[].text` / ASS 仍用全角方头括号 `【原文】`。
- **旁白只上字幕、不念**：15 秒 / 5 秒 prompt 不写旁白原文，也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句；旁白不进 `voiceCast` / `delivery`，`xl-dialogue-voice` 不写 cue、不验声，`xl-clip-review` 不验旁白人声。
- 后期字幕处理：`xl-stitch` 仍按 `subtitleTimings` 的显示时段把【原文】烧进 `.ass` / 成片；不再对「旁白实际出声起点」。
- 声音 = 人物说话声（对白 + 内心独白）+ 音效；手机消息（v4）与旁白（v5）都只上字幕、不算声音。
- 新单 `params.subtitleConvention:"v5"`（`xl-workorder-init` 默认）。旧 v3/v4 单的旁白仍按旧规画外念出并验声；旧 v2/v3 单的 message 仍按旧规念出；无字段旧单按旧规。ch13 / ch14 等现存工作单不回改。

## 改了哪里

12 个 xl-* version +1：xl-workorder-init 5→6、xl-storyboard-beats 7→8、xl-storyboard-prompts 9→10、xl-unit-plan 11→12、xl-dialogue-voice 10→11、xl-ambient-sound 8→9、xl-video-gate 11→12、xl-happywan 9→10、xl-clip-review 10→11、xl-stitch 14→15、xl-verify-evolve 11→12、xl-skill-compose 6→7。
共享契约 / 文档：`_shared/workorder.md`、`workorder.schema.json`（subtitleConvention 加 `v5`）、`AGENTS.md`、`data/xl/voice-cast.md`、相关 references / checklist、`_evolution/STATUS.md` / `CHANGELOG.md`。
脚本：`new-workorder.mjs` 默认 v5；`verify-workorder.mjs` v5 旁白只核 subtitle / timings / ASS【】、prompt 不得含旁白原文或「旁白 / 叙述者」声线句、旁白不得有 delivery / voiceCast；`check-prompts.mjs` v5 旁白行呈现=后期字幕、prompt 不得含旁白原文 / 朗读句；`check-voice.mjs` v5 narration 不进 voiceCast / delivery / 验声。

## 回归

- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过（49 个）。
- `node temp/xl-v5-narration-subtitle-only-20261226/regression/test.mjs` → 全部通过：
  - 正例：ch13_seg02 改 v5、u1 内心独白改为只上字幕的旁白 → validate + verify + check-prompts 通过。
  - 反例全被拦：prompt 仍写旁白原文 / 朗读句；narration 带 delivery；voiceCast 含旁白；字幕缺【】；呈现仍写画外音；ASS 缺【】。
  - 旧 v3 / v4 fixture、真实 ch13_seg06（v3 旁白仍念）、ch13_seg02（v2）的 verify / check-prompts 仍通过。
  - check-voice：v5 narration 无 delivery 通过；带 delivery fail；voiceCast 含旁白 fail。
  - new-workorder 默认 `subtitleConvention=v5`。
- v2 / v3 回归重跑通过；v4 回归把 new-workorder 默认断言更新为 v5 后重跑通过。
- $0，不调模型、不重生成、不改旧成片。
