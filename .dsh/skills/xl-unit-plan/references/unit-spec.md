# 5 秒单元规范（xl-unit-plan）

## 拆分

15 秒 → **恰好 3 条 5 秒**：`u1 [0,5]`、`u2 [5,10]`、`u3 [10,15]`。
把 beats 的 5 个 3 秒节拍重排进 3 个 5 秒镜头；允许把相邻节拍合并（在 `notes` 写明映射）：

```text
节拍 0-3（问）+ 3-6（答） → u1：她犹豫后开口问
节拍 3-6（答）+ 9-12（走） → u2：他头也不回地回答，随即稳步走回办公室
节拍 6-9（愣）+ 12-15（脸红） → u3：她愣住、指节收紧、耳尖泛红低头
```

原则：**一个 5 秒 unit = 一个首帧能起的连续镜头**；不跨场景、不写「切镜」「闪回」；所有对白 / 动作 / 情绪落在某个 unit 的 `action` / `dialogues` 里。

## 每条 unit 字段

```json
{
  "id": "u1", "index": 1, "startSec": 0, "endSec": 5, "durationSec": 5,
  "shot": "中近景", "camera": "缓慢推近",
  "action": "林晚捧着热拿铁犹豫片刻，抬眼看向画面右侧，轻声开口。",
  "dialogues": [
    {"speaker": "林晚", "text": "你怎么知道我的口味？"},
    {"speaker": "林晚", "text": "我怎么会问出这种话……", "kind": "inner"},
    {"speaker": "顾深", "text": "到了说一声。", "kind": "message"},
    {"speaker": "旁白", "text": "那时的她还不知道，真相远比她想象的更复杂。", "kind": "narration"}
  ],
  "subtitle": "你怎么知道我的口味？\n（我怎么会问出这种话……）\n顾深：到了说一声。\n【那时的她还不知道，真相远比她想象的更复杂。】",
  "prompt": "（自包含 5 秒 i2v 提示词，见下）",
  "negativePrompt": "多手指、畸形手、变脸、换装、文字、字幕、水印、logo、多余人物、镜头切换、过度磨皮、塑料感",
  "framePath": "assets/keyframes/ch7/seg02/u1_f.png",
  "clipPath": "assets/renders/ch7/seg02/raw/u1.mp4",
  "status": "planned", "attemptCount": 0, "videoCostUsd": 0.0095,
  "notes": "原节拍 0-3 → u1 的开口问"
}
```

## 5 秒提示词模板（HappyWan Lite image-to-video）

```text
[风格/画幅/质感/光色]，[场景·时间]。中近景：[角色 + 外形 + 服装] 在 [位置]，[起点画面：手里拿什么 / 看哪里 / 表情]。[一个主要动作，2–4 个连贯小动作]。
镜头：[缓推 / 横移 / 固定等]。
人物说话声：[固定声线短语]。[开口说：“[逐字原句]” / 内心独白：接 voice-cast「内心独白声线」原句（更轻更内收、气声更多 + 回音／混响明显更重），画外内心独白，嘴唇闭合不对口型：“[逐字原句]”]。手机消息（v4）不写进这里、不写原文，只在画面上写手机亮屏。v5 旁白只上字幕，不写进 prompt（不写原文 / 旁白声线 / 朗读句）。
音效：环境底噪 […]，动作拟音 […]（只写画面 / 场景里有的声）。
无背景音乐；无文字字幕。
```

要点：
- **必须写起点画面**：i2v 从首帧开始动，提示词负责「怎么动」。
- 不写「同上」「接上段」；每个 unit 独立可读。
- **2026-12-25 起**：`subtitle-only` 也要在 prompt 写声音——人物说话声（对白 + 内心独白）+ 音效；**不写背景音乐 / 配乐 / BGM**，negativePrompt 加「背景音乐、配乐、BGM」。`dialogues[]` + `subtitle` 留给后期字幕；手机消息（v4）只上字幕；**v5 起旁白也只上字幕、不写进 prompt**。
- **内心独白有声音、和现场对白听感有区别**：`dialogues[]` 条目加 `"kind": "inner"`，`text` 是第一人称独白原文（和 `subtitle` 同句），不是正文逐字；用该角色的固定声线短语打底，后面紧接 `data/xl/voice-cast.md` 的「内心独白声线」原句——同一个人的音色底子，但更轻、更内收、气声更多、更慢更小，**回音／混响明显更重**；cue 必须写「画外内心独白、嘴唇闭合、不对口型」，不能写成「开口说」。对白仍是 `kind` 缺省 / `"spoken"`、逐字照正文；现场对白保持干声、无回音。回音是人物声线的描述，不是环境音效；`negativePrompt` 不要压「回音／混响／回声」。
- **v2 字幕括号（v5 继承；新段起；旧段不回改）**：新单 `params.subtitleConvention="v5"`。`units[].subtitle` 与 `subtitleTimings[].text` 里，`kind:"inner"` 的每一行必须写成 `（原文）`（全角圆括号）；对白、手机消息字幕不加括号。括号只在字幕显示层，**`dialogues[].text` 和 prompt 引号原文仍是不带括号的原句**。例：`subtitle: "你怎么知道我的口味？\n（我怎么会问出这种话……）\n顾深：到了说一声。"`。
- **手机消息只上字幕（2026-12-26 v4，不念）**：`dialogues[]` 加 `{"speaker":"顾深","text":"到了说一声。","kind":"message"}`——`speaker` 写发送者本人名（不带「·消息」后缀），`text` 只写原文。`subtitle` 写 `顾深：到了说一声。`（发送者名 + 全角冒号 + 原文，不加括号）；`subtitleTimings[]` 消息条写 `{"speaker":"顾深·消息","text":"到了说一声。","kind":"message","sender":"顾深","displayText":"顾深：到了说一声。","render":true,"style":"Message"}`（`text` 原文、`displayText` 带前缀烧字幕，可沿用 ch11 消息卡 + `displayStart/displayEnd`）。**15 秒 / 5 秒 prompt 都不写消息原文**，也不写「手机消息语音 / 本人念出 / 画外音」朗读句；画面只写手机亮屏、低头看手机。**手机消息不进 `delivery`、不写声线 / 内心独白声线、不验声**。旧 v2 / v3 单的 message 仍按旧规念出。
- **v5 旁白只上字幕、不念（v3 起有 `kind:"narration"`，新段起；旧段不回改）**：`dialogues[]` 加 `{"speaker":"旁白","text":"…","kind":"narration"}`——第三人称叙述者口吻；`subtitle` / `subtitleTimings[].text` 写 `【原文】`（全角方头括号），`subtitleTimings[].speaker` 写 `旁白`。**15 秒 / 5 秒 prompt 都不写旁白原文，也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句**；旁白不进 `delivery` / `voiceCast`、不验声，由 `xl-stitch` 按 `subtitleTimings` 的显示时段后期烧【】字幕。**未发生 / 预知 / 角色不知道 / 不在场，以及人物当前状态（神态、生理反应、动作）的客观描述 → 只能旁白，不是内心独白**（即使写成第一人称「我眼眶红了……」也算旁白）；归属四问见 `_shared/workorder.md`「旁白 vs 内心独白」。旧 v3/v4 单仍按旧规：prompt 里写 voice-cast「旁白声线」原句 + 画外旁白朗读句（独立叙述者画外音，不贴角色声线、不套内心独白声线、不回音）。
- 要 `native-*` 独立协议（`generateAudio=true` + delivery / cue / 验声）才用 `xl-dialogue-voice`；默认不在本技能改 `audioPolicy`。
- 不写画面内文字、不写「字幕：」。
- 动作要能在 5 秒内做完，不甩 10 个动作。
- **关键「不做」的动作，要写成可执行的正面约束**。ch7_seg02 u2 实测：只写「头也不回」，HappyWan Lite 在开口时仍把头转向一侧、露出侧脸。改成「后脑勺始终正对镜头、头一动不动、绝不扭头也不露侧脸」，negativePrompt 加「转头、回头、侧脸、正脸、面对面」，并重做首帧（严格正背面）后才过。
- 同理可写：「双手始终不离开杯子」「视线不离开她的背影」「嘴不张开」等，用画面能看到的描述收住。

## 锁定参数与预算

```json
{
  "videoModel": "opendesign:happywan-lite",
  "resolution": "480p",
  "durationSec": 5,
  "audioPolicy": "subtitle-only",
  "maxRetriesPerUnit": 2,
  "frameModel": "opendesign:nano-banana-3-lite",
  "frameResolution": "1K",
  "subtitleBurn": true,
  "subtitleConvention": "v5"
}
```

- 视频：`3 × $0.0095 = $0.0285`
- 默认 `audioPolicy:"subtitle-only"`（不设 `generateAudio`；prompt 照样写声音）；要走 native 音频开关时由 `xl-dialogue-voice` 改 `native-dialogue`。
- 首帧：`3 × $0.001 = $0.003`
- `budgetUsd = 0.0315`；`hardCapUsd = 0.06`（首次 + 最多 2 次同档重试）
- 任何升档（H3 / 768p / 官方 MiniMax）→ 停手，先报预算等用户确认。

## 完成判定

- [ ] `units.length === 3`，每条 `durationSec === 5`，`startSec/endSec` 连续覆盖 0–15
- [ ] 全部 `dialogues[]` 有说话人 + 逐字台词；内心独白 `kind:"inner"` 只写该角色此刻知道的（第一人称、画外、闭嘴、有「内心独白声线」原句）；旁白 `kind:"narration"`（speaker `旁白`、第三人称、字幕 `【…】`，v5 只上字幕、不写 delivery）；**未发生 / 预知 / 人物不知道的没有写成内心独白**；对白干声无回音；`subtitle` 填好（无台词写 `""`）
- [ ] v4：内心独白字幕行带全角括号（）；手机消息 `kind:"message"`（speaker=发送者本人名、text=原文）只上字幕——`subtitle` / `displayText` 写 `发送者：原文`，prompt **没有**消息原文和朗读句，没有 `delivery`
- [ ] 每条 `prompt` 非空、自包含、起点画面明确；有人物说话声（对白 + 内心独白）+ 音效，无配乐，negative 压「背景音乐、配乐、BGM」，不压「回音／混响」；**v5 旁白只上字幕，prompt 没有旁白原文 / 声线 / 朗读句**
- [ ] 参数锁死、预算填好、`costUsd` 还没变
- [ ] `stage="units"`、`next=["xl-firstframe"]`、`updatedAt`
