# CASE-20261226 · 字幕括号（）+ 手机消息必须念出来（v2）

## 触发

- 用户：「后续要注意人物内心独白需要用（）框起来和人物实际说话在字幕上要区分开来，同时角色发的手机消息不会读出来，需要改成和台词一样让人物读出来，因为有时候会不知道这个消息是谁发的」。
- 性质：用户指出的字幕 / 声音偏差 → 提示词规则 + 静态检查项修订；低风险措辞 / 检查项改动，直接落；不花钱、不重生成、不改旧段。
- 范围：2026-12-26 起的新段（新工作单 `params.subtitleConvention="v2"`）；已出成片、旧工作单（ch7–ch11）一律不回改。

## before → after

- **内心独白字幕**：改前字幕与现场对白同形（纯文字，只能靠内容分辨）。改后 `kind:"inner"` 的 `subtitle` / `subtitleTimings[].text` / ASS 行用**全角圆括号**包住：`（我……）`；现场对白、手机消息字幕不加括号。括号只加在字幕显示层，`dialogues[].text` 与 prompt 引号原文仍是不带括号的原句。
- **手机消息**：改前 `speaker:"苏漫（消息）"`、`kind:"spoken"`，prompt 写「手机消息：X发来消息（后期字幕，无语音）」，只有字没有人声。改后 `dialogues[]` 新增 `kind:"message"`（`speaker`=发送者本人名、`text`=消息原文），**由发送者本人固定声线画外念出来**（和台词一样有人声）：
  `手机消息语音：顾深本人念出自己发出的消息（画外音，不是现场开口说话，画面中人物嘴唇闭合、不对口型）：“到了说一声。”`
  - 前面放该角色在 `data/xl/voice-cast.md` 的固定声线短语（**平时声线、干声、无回音**）；不套「内心独白声线」（不是更轻更内收 / 更重回音）。
  - 收信人 / 画面里人物不做开口口型；发送者也不要求现场对口型，因为是消息画外音。
  - 不再写「后期字幕，无语音」「消息字幕（无语音）」「消息字幕 + 后期字幕」。
- **新单标记**：`xl-workorder-init` 默认写 `params.subtitleConvention:"v2"`；验证器只对 v2 新单强检，旧单（无此字段）保持旧规、不误报。

## 技能差异表

| 技能 | 改前 | 改后 |
|---|---|---|
| xl-workorder-init 2→3 | 新单 params 无字幕约定字段 | 默认写 `subtitleConvention:"v2"` |
| xl-storyboard-beats 4→5 | 只标对白 / 内心独白字幕 | v2 独白字幕用全角括号（），手机消息标 `X·消息` 并注明发送者本音画外念出 |
| xl-storyboard-prompts 6→7 | 台词 = 字幕；消息行「消息字幕 + 后期字幕」 | 独白 `字幕文案` = `（台词）`（台词列仍原文）；消息说话人 `X·消息`、呈现 `发送者本音念出（画外音） + 后期字幕`；check-prompts 加 v2 断言 + 手机消息 prompt 断言，旧单跳过 |
| xl-unit-plan 8→9 | dialogues 只有 spoken / inner；subtitle 是原文 | 加 `kind:"message"`；subtitle/timings 独白行带（）；消息 prompt 用「手机消息语音 … 本人念出 … 画外音」并禁止「无语音」 |
| xl-dialogue-voice 7→8 | 只接受 spoken / inner；消息无 cue | 接受 `message`；cue 写发送者平时声线 +「手机消息语音 … 本人念出 … 画外音」+ 原文，干声无回音；check-voice 增消息断言 |
| xl-ambient-sound 5→6 | 措辞「有对白 / 内心独白时加额外人声」 | 改为「对白 / 内心独白 / 手机消息语音」，验声也核消息声 |
| xl-video-gate 8→9 | 过闸核独白声线 | 加：独白字幕带（）；`kind:"message"` 必须发送者本音画外念出，prompt 含原文 + 发送者 + 手机消息 + 画外音 + 念出，禁止无语音 |
| xl-clip-review 7→8 | 只验现场对白 + 内心独白人声 | 加：`kind:"message"` 要听到发送者本人平时音色逐字念出、干声无回音；没声 / 错人声 = 不判 pass |
| xl-stitch 10→11 | 独白与外文字幕同形 | 独白行原样带全角括号（不 strip）；对白 / 消息不加括号；消息入点对发送者画外音起点；ASS 缺括号 verify fail |
| xl-verify-evolve 7→8 | verify-workorder 只核 inner prompt / 声音词 | 对 `subtitleConvention==="v2"` 强检 subtitle / timings / ASS 括号 + message prompt 断言 + 消息误标 spoken 检测；旧单不误报 |
| xl-narration-to-inner 1→2 | 新做的旧段 v2 独白字幕不带括号 | 以后新做的 v2 返工 `subtitle` / `subtitleTimings[].text` 带（）；旧 ch8 / ch9 v2 不回改 |

共享契约：`_shared/workorder.md`、`workorder.schema.json`（`dialogues[].kind` 加 `message`；`params.subtitleConvention`；`subtitleTimings`）、`AGENTS.md` 铁律、`data/xl/voice-cast.md`（手机消息语音段）同步；STATUS 版本表更新。

## 回归

- `node temp/xl-v2-regression/test.mjs`：把 ch11_seg22 按 v2 规则改写出的正例 → verify-workorder / check-prompts 都通过；6 个反例全被拦：独白 subtitle 缺括号、subtitleTimings 缺括号、手机消息仍写「无语音」、message 误标 spoken、prompt 没写「念出」、ASS 独白缺括号。旧单 ch11_seg22 / ch7_seg02 verify 仍通过（不误报）。
- `node .dsh/skills/xl-verify-evolve/scripts/check-skills.mjs`：通过（48 个 / STATUS 版本对账）。
- `new-workorder.mjs --out temp/...` 实测：新单 `params.subtitleConvention="v2"`，`validate-workorder` 通过。

## 未做 / 待实拍

- 没花钱、没重生成、没改任何旧成片 / 旧工作单 / 正文 / 分镜：旧 ch10 / ch11 的独白字幕（无括号）与消息（`spoken` + 无语音写法）按旧规保留。
- 新规则靠 HappyWan Lite 自带人声（`subtitle-only` 不设 `generateAudio`）落实；下一条含手机消息 / 独白的新段出片后按 `xl-clip-review` 听校：独白字幕带（），消息要听到发送者本人平时声线逐字念出（干声无回音），不是内心独白回声，也不是只上文字。

## 追加：ch9 回改（2026-12-26 凌晨）

- 用户之后点名第九章：「这些都是第九章的内容，你需要改的也是第九章的内容」——ch9 全章 86 条内心独白字幕（76 条配音 `speaker:"林晚·内心独白"` + 10 条未配音 `speaker:"字幕"` 第一人称独白）按新规加全角括号，同时对 14 条音色偏离的独白重录 TTS（CAM++ 择优）。见 `xl-narration-to-inner` §9。
- **教训**：旧章回改只加括号，**不要补 `params.subtitleConvention="v2"`** —— ch9 有手机消息字幕（speaker `林晚（消息）`/`顾深（消息）`）但 dialogues 里没有 `kind:"message"`，v2 强检会把这 2 段（seg30 u2、seg31 u1）判 fail。该字段只给 2026-12-26 起新建的新单用。
