# CASE-20261226 · 旁白 vs 内心独白（v3：归属四问 + 当前状态描述归旁白）

## 触发

2026-12-26 用户指出技能里两者混了：

> 旁白和人物内心独白需要分清楚，调整下技能。人物内心独白只知道当前发生的和已经发生的事情，如果独白说了未发生的事情就会比较奇怪，未发生的事情应该是旁白，不需要人物内心独白。同样人物不知道的事情也不能用内心独白，需要区分好这两者之间的关系，现在会有些混乱。

随后补一张成片字幕截图「（我的眼眶红了，声音颤抖得厉害。）」并说：

> 补充像这种人物当前状态的描述，也属于旁白，不用人物用内心独白念出来。

## 定位

- 2026-12-25 晚起技能写着「**旁白已废**」「非对白叙事改主视角角色第一人称内心独白」——把所有非对白叙述都塞进 `kind:"inner"`，只看人称、不看**这是不是人物心里的话**、**人物此刻是否知道 / 是否已发生**。
- 现有工作单里已有混类样本，例如 ch10_seg01 u3 `inner`「可那时的我还不知道，真相远比我想象的更复杂。」——预知 / 全知回顾，不是内心独白。
- 状态描写（神态、生理反应、动作）即使写成第一人称「我眼眶红了」，也是叙述者在描述人物当前状态，不是人物心里的话；旧规把它当内心独白，用户截图点名。

## before → after（v3，新段起；旧段不回改）

| 边界 | before（旧规 / 旧单） | after（v3） |
|---|---|---|
| 未发生 / 预知 / 剧透 | 写 `inner` 第一人称「我……」 | 写 `kind:"narration"` 旁白（第三人称） |
| 角色不知道 / 不在场 / 别人的内心 | 写 `inner` | 写 `narration` |
| **人物当前状态 / 神态 / 表情 / 生理反应 / 动作 / 处境描述** | 写 `inner`（如「（我的眼眶红了，声音颤抖得厉害。）」） | **写 `narration` 旁白**（第三人称，如「林晚的眼眶红了，声音颤抖得厉害。」/ 字幕 `【…】`）；即使写成第一人称、角色本人知道也算旁白 |
| 角色此刻知道的**心里话 / 念头** | `inner` | `inner`（不变）：第一人称、画外内心声、更轻更内收 + 更重回音 |
| 手机消息 | `message` 发送者本音画外 | 不变（v2 继承） |

**归属四问**（`_shared/workorder.md`「旁白 vs 内心独白」）：

1. 是人物**心里的话 / 念头**吗？
2. 谁的视角（只能本人）？
3. 这个角色**此刻**知道吗（只限亲历 / 感知 / 已发生 / 已知，含此刻记忆、情绪、猜测、愿望）？
4. 是已发生 / 正在发生，还是未发生 / 全知？

四问全过才是 `inner`；角色说出口的 → `spoken`（逐字正文）；其余 → **`kind:"narration"` 旁白**（第三人称叙述者口吻）。**不得硬转**：全知旁白 / 状态描写不硬改成「我」的内心；角色内心也不改第三人称旁白。

## v3 旁白怎么落

- `dialogues[]` 新增 `{speaker:"旁白", text:"…", kind:"narration"}`；第四类 dialogue，不是旧 `speaker:"字幕"` 无声旁白。
- **旁白也要念出来**：独立「旁白声线」（`data/xl/voice-cast.md` 新增）——`旁白，沉稳清晰的叙述声，音高中等，标准普通话，语速平稳，音量中等。画外旁白，叙述者声音，不是任何角色；画面中人物嘴唇闭合、不对口型：“原文”`；不贴任何角色声线、不套内心独白声线、干声无回音。
- 字幕：`inner` 用全角圆括号 `（…）`；**`narration` 用全角方头括号 `【…】`**；对白 / `message` 不加括号。括号只进 `subtitle` / `subtitleTimings[].text` / ASS，不进 `dialogues[].text` 与 prompt 引号原文。
- 声音 = 人物说话声（对白 + 内心独白 + 手机消息）+ 旁白 + 音效；仍不写背景音乐／配乐／BGM；`negativePrompt` 不压「旁白」「回音／混响／回声」。
- 新单 `params.subtitleConvention:"v3"`；v3 继承 v2（独白括号、消息必须念）；旧 v2 / 无字段旧单不按 v3 强检、不回改。

## 改动落点

- 契约：`_shared/workorder.md`「旁白 vs 内心独白」大节；`workorder.schema.json`（`dialogues[].kind` 加 `narration`；`subtitleConvention` 加 `v3`）；`data/xl/voice-cast.md`「旁白声线」。
- 技能（13 个 version +1）：workorder-init 3→4、storyboard-beats 5→6、storyboard-prompts 7→8、unit-plan 9→10、dialogue-voice 8→9、ambient-sound 6→7、video-gate 9→10、happywan 7→8、clip-review 8→9、stitch 11→12、verify-evolve 8→9、narration-to-inner 3→4、skill-compose 4→5。
- 校验：`check-prompts.mjs` 增旁白行 / 【】 / 旁白画外音断言；`verify-workorder.mjs` 增 v3 narration prompt / subtitle / timings / ASS 检查与 speaker 检查；`check-voice.mjs` 增 narration delivery / cue 断言（旁白声线、不是角色声线）。
- **告警**：`check-prompts` / `verify-workorder` 对 v3 `inner` 里疑似预叙 / 全知措辞（「那时的我」「还不知道」「多年后」「终将」……）**和疑似人物当前状态 / 动作描写**（眼眶、颤抖、心跳、呼吸、眼泪……）打 **warn**，人工按四问复核——只 warn 不直接 fail，因为语义要人判，regex 只做提示。
- `AGENTS.md` 铁律、`verify-spec.md`、相关的 SKILL / references / checklist 全部同步。

## 回归证据

- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过（49 个）。
- `node temp/xl-v3-narration-20261226/regression/test.mjs` → 全部通过：
  - 正例：以已验收 ch13_seg02 (v2) 改造成 v3 旁白样例（u1 原 inner → narration，字幕【】、独立旁白声线），validate + verify + check-prompts 全过；台词 59 字。
  - 反例：旁白字幕缺【】、旁白 cue 缺「叙述者 / 不是任何角色」、v2 单里出现 narration → verify + check-prompts 分别拒绝。
  - 警告例：inner 写「可那时的我还不知道……」→ verify / check-prompts 都给 ⚠；inner 写用户原例「我的眼眶红了，声音颤抖得厉害。」→ verify / check-prompts 都给 ⚠「当前状态 / 动作描写」。
  - `check-voice`：narration 正例通过；cue 缺「叙述者 / 不是任何角色」、旁白套内心独白声线 → 拒绝。
  - 旧单 ch13_seg02 / ch12_seg01 / ch7_seg02 verify 仍通过（未误报）。
- `node temp/xl-v2-regression/test.mjs` → 通过（6 反例 + 旧单）；顺手修了 ch11 ASS 后来补过括号导致旧 fixture `makeAss` 叠成双层括号的陈旧问题（非 v3 引入）。
- 全部 217 张工作单 `validate-workorder.mjs` 通过（schema 向后兼容）。
- 未改任何旧工作单、未重生成、未花钱。

## 未做

- 不批量回改旧段 / 旧 `kind:"inner"`（含 ch10_seg01 u3 与用户截图那句）；要旧章回改另点。
- `xl-narration-to-inner` 仍只做「用户点名的旧段」；但新增归属四问闸：未发生 / 角色不知道 / 当前状态描述保留旁白、不许硬转内心独白。
