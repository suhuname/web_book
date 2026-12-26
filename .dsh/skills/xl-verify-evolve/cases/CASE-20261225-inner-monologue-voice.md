# CASE-20261225 · 旁白改「有声音的内心独白」+ 提示词只写人物说话声 + 音效

## 触发

- 用户看完 ch9 后：「当前旁白太多了，后续可以改成用户内心的独白…主要是旁白是没有声音，好几分钟都是这样会很奇怪，视频和小说不一样。让角色用内心独白念出来会更合适」；补充「视频生成的提示词里面，只要音效 + 人物说话的声音。背景音乐可以不用」。
- 核实：ch9 105 units 里 64 个只有 `subtitle` 旁白、`dialogues=[]`（旁白约 1217 字，台词约 542 字）；`audioPolicy` 全 subtitle-only。
- 用户确认按此口径：内心独白 = 主视角角色（默认林晚）第一人称「我……」、该角色固定声线**画外念**、嘴唇闭合不对口型、字幕同步；旧 ch7–ch9 不回改。

## before → after

| 技能（旧→新） | before | after |
|---|---|---|
| xl-storyboard-beats 2→3 | 台词逐字 + 字幕文案（第三人称旁白可当字幕） | 非对白叙事改第一人称内心独白（有声音 / 画外音）；对白仍逐字 |
| xl-storyboard-prompts 3→4 | 台词表只放对白；默认画面 + 后期字幕 | 加 `林晚·内心独白` 行（第一人称、`画外音 + 后期字幕`）；15 秒提示词写人物说话声 + 音效；负向压背景音乐 / 配乐 / BGM |
| xl-unit-plan 5→6 | 默认不要求原声，不写声音 | `dialogues[].kind:"inner"`；prompt 必带人物说话声（对白 + 内心独白，固定声线 + 引号原文）+ 音效；内心独白写画外、嘴唇闭合、不对口型 |
| xl-dialogue-voice 4→5 | 「不造旁白 / 无台词人声 / 内心独白」 | 接受并验 `kind:"inner"`；cue 必含内心独白 + 画外 / 内心声 + 嘴唇闭合；negative 压背景音乐 / 配乐 / BGM，不压「旁白」 |
| xl-ambient-sound 3→4 | negative 必须压「旁白」 | 新段提示词都要有音效；negative 压背景音乐 / 配乐 / BGM（不再压内心独白） |
| xl-video-gate 5→6 / xl-happywan 4→5 | 默认 subtitle-only「不要求原声」/「画面 + 后期字幕」 | subtitle-only 也要 prompt 写声音（不设 generateAudio，原带音轨保留）；开闸核声音只写两类 + 压配乐 |
| xl-clip-review 4→5 | subtitle-only 不要求原声 | 新段也验声：对白 / 内心独白没人声、出现明显背景音乐 = 不判 pass；音效缺位 warn |
| xl-stitch 7→8 | 「u1、u2 各一条台词，u3 无台词就不放字」 | 按 `subtitle` / `subtitleTimings`；对白 + 内心独白都烧；内心独白入点对画外音起点 |
| xl-verify-evolve 4→5 | 不核内心独白 | `kind:"inner"` 必须第一人称、原文进 subtitle / prompt、prompt 含画外音 + 嘴唇闭合措辞 |
| xl-skill-compose 2→3 | 默认不加音频技能 = 没声音 | 新段 subtitle-only 的 prompt 本身要写声音；两个音频技能只服务 native-* 独立设计 / 验声 |

共享契约：`_shared/workorder.md`、`workorder.schema.json` 加 `dialogues[].kind`（`spoken` 默认 / `inner`）；`data/xl/voice-cast.md` 说明内心独白同样逐字复用固定声线。

## 回归（不花钱）

- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs` → 通过（46 技能、主文件 ≤4096 bytes、AGENTS / STATUS 对账）。
- 77 个现有 `data/workorders/ch*.json`：validate 全过；check-prompts 全过；抽样 `ch9_seg33` / `ch9_seg02` verify 通过（旧字幕旁白不受新规影响）。
- `temp/xl-pilot/inner-monologue/test-inner-prompts.mjs`：新格式正例 pass；缺音效 / 负向缺配乐 / 内心独白写成第三人称 / 呈现没写画外音 4 反例被拦。
- `temp/xl-pilot/inner-monologue/test-inner-voice.mjs`：`kind:"inner"` 正例 pass；cue 写「开口说」/ `kind` 非法 2 反例被拦。
- 原有 `temp/xl-pilot/audio-check/test-check-voice.mjs`、`test-ambient-bridge.mjs` 仍通过。

## 未做 / 下一步

- 不重新生成、不花钱、不改旧片与正文；旧 ch7–ch9 不回改。
- 本机 OpenTV descriptor 仍 `supportsAudioOutput:false`（原生开关路线未变，native-* 未实测）；默认 subtitle-only 的「prompt 声音 → 实际人声 / 音效」也尚未实拍验证。
- 首条新段出片后：抽听确认内心独白是画外内心声、嘴唇不动、音色为本人；音效在、无背景音乐。缺人声 / 出现明显 BGM → clip-review 不判通过（归因 prompt 回 xl-unit-plan，同档 ≤2 次重试）。
