# CASE-20261225 · 内心独白声线：更轻更内收 + 更重回音／混响

## 触发

- 用户听完内心独白后：「人物内心独白可以和人物的声音加上点区别，也可以写到声音描述里面。人物内心独白时候的声音的时候，回音的感觉可以更重些」。
- 性质：用户指出的听感问题 → 提示词规则 + 静态检查项修订；低风险措辞 / 检查项改动，直接落；不花钱、不重生成、不改旧段。

## before → after

- 改前：内心独白只用同角色固定声线短语 + 「画外内心独白，嘴唇闭合、不对口型」+ 引号原句。声音和现场对白几乎同一听感，回音没有要求。
- 改后：固定声线短语仍逐字在前，`kind:"inner"` 在其后接 `data/xl/voice-cast.md` 的「内心独白声线」原句：

  `内心独白声线：同一个人的音色底子，但比平时说话更轻、更内收、气声更多，语速更慢，音量更小；回音明显更重，带空灵的空间混响，尾音有清楚的余响，像从脑海深处传来。画外内心独白，不是开口说话；双唇从始至终紧合、牙齿不外露、不张嘴、不做任何说话口型、嘴唇静止、不对口型：`

  随后接引号里的第一人称独白原文。
- 现场对白保持干声、无回音。回音／混响属于人物说话声的声线描述，不是环境音效、不叠 BGM；`negativePrompt` 不要写「回音／混响／回声」。

## 技能差异表

| 技能 | 改前 | 改后 |
|---|---|---|
| xl-storyboard-prompts 5→6 | 15 秒提示词内心独白只写画外音、嘴唇闭合 | 接 voice-cast「内心独白声线」原句；15 秒提示词要含更重／回音混响 + 更轻／更内收／气声；check-prompts 拦截缺回音或没区别 |
| xl-unit-plan 7→8 | unit prompt 写固定声线 + 画外内心独白 | 加「内心独白声线」原句 + 对白干声无回音；unit-spec 模板同步 |
| xl-dialogue-voice 6→7 | inner cue 固定声线 + 画外内心独白 | cue 增「内心独白声线」原句 + 更重回音／混响；check-voice 两项断言；negative 别写回音词 |
| xl-video-gate 7→8 | 声音只写人物说话声 + 音效 | 过闸核 inner 的「内心独白声线」原句、更重回音／混响、对白无回音 |
| xl-clip-review 6→7 | 听内心独白是否为本角色音色 | 另听：更轻更内收、回音／混响比现场对白更重；听不出区别或回音偏轻记 warn（不单独 fail） |
| xl-verify-evolve 6→7 | inner prompt 只核原文 + 画外音 + 嘴唇闭合 | verify-workorder 增更重／回音混响 + 更轻／更内收／气声断言 |

共享契约：`_shared/workorder.md`、`AGENTS.md`、`data/xl/voice-cast.md` 同步；六个 `references/full-original.md` 同步。

## 回归

- `node temp/xl-pilot/inner-monologue/test-inner-prompts.mjs`：正例通过；6 个反例（新增 `prompts-inner-no-echo`、`prompts-inner-no-different-timbre`）全被拦。
- `node temp/xl-pilot/inner-monologue/test-inner-voice.mjs`：正例通过；4 个反例（新增 `voice-inner-no-echo`、`voice-inner-same-timbre`）全被拦。
- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`：通过（47 个 / STATUS 版本对账）。
- 旧版 SKILL 存 `xl-verify-evolve/archive/<skill>/v<旧版本>/SKILL.md`，还原后字节数与改前一致。

## 未做 / 待实拍

- 没花钱、没重生成、没改旧片（ch10_seg01/02、ch8_seg01 v2 等按旧规保留）；新规则只约束新段。
- 这是提示词软约束；下一条新段出片后按 `xl-clip-review` 听校：内心独白仍须像本角色、更轻更内收、回音／混响明显比现场对白重，且不盖住台词、不变成配乐。
