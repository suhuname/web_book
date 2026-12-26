# 人物台词与语音规范（xl-dialogue-voice）

> 依据：`temp/xl-pilot/audio-check/diagnosis.md`（2026-12-25）与其中官方链接。**尚未花钱实测**；现有 `ch7_seg02` 是 `subtitle-only`，不是原声样例。

## 1. 事实与断点

- 官方公开目录 schema：`happywan-lite.input_schema.properties.generate_audio` 是 boolean；官方帮助写 lite 支持 `generate_audio`；HappyWan Prompt 指南要求写原句与角色。公式：**说话人 + 情绪及强度 + 语气及意图 + 语速 + 音量 + 发声类型 + 引号台词**。
- 本机 OpenTV：`server/providers/opendesign.ts` 的 `NATIVE_AUDIO_VIDEO_MODELS` 漏了 `happywan-lite` → descriptor `supportsAudioOutput=false`、`paramSpecs` 无 `generateAudio`、payload 不带 `generate_audio`（行号见 diagnosis.md）。工作单 / 节点的开关与 prompt 原句也都没设。
- 实测教训：3 条 clip 有 48k 2ch AAC、均值 −32.5～−35.2dB、无静音段，但无成段语音共振峰 = 只有底噪，不能写 pass。
- 探测：`opentv model list --modality video --available-only --query happywan` 期望 lite `supportsAudioOutput:true` 且 `paramSpecs` 有 `generateAudio`；真跑前还需实际请求 `generate_audio:true` 的证据。仍 false → `stage="blocked"`、`next=[]`、写 `blockedReason`，不花钱。

## 2. audioPolicy 与字段

| audioPolicy | 用途 | 本技能 |
|---|---|---|
| `subtitle-only` | 默认字幕档（新段在 prompt 自己写人物说话声 + 音效，不设 generateAudio） | 不加载 |
| `native-dialogue` | 只要人物原声 | 单独加载；+ `xl-ambient-sound` 时改 `native-audio` |
| `native-soundscape` | 只要环境音 | 不加载（`xl-ambient-sound`） |
| `native-audio` | 对白 + 环境音 | 与 `xl-ambient-sound` 同时过闸，共用一个 `generateAudio=true`、一次生成 |

- `source.voiceFile = "data/xl/ch{N}/seg{SS}/voice.md"`
- `voiceCast[]`：`{speaker, voiceId, timbre, pitch, accent, baselinePace, baselineVolume}`。同角色全片一个 `voiceId`；不同角色不复用；不写演员名。
- `dialogues[].delivery`：`{voiceId, emotion, intensity, intent, pace, volume, vocalType, startSec, endSec, cue}`。时段相对本 unit 起点，0 ≤ start < end ≤ durationSec，同 unit 多条不重叠；`cue` 一句直接进 prompt，含说话人 + 全部表演项 + 引号逐字原句。示例：

```json
{
  "speaker": "林晚", "text": "你怎么知道我的口味？",
  "delivery": {
    "voiceId": "linwan-clear-01", "emotion": "犹豫又好奇", "intensity": "轻",
    "intent": "试探地发问", "pace": "偏慢", "volume": "偏小", "vocalType": "轻柔气声",
    "startSec": 1.2, "endSec": 4.2,
    "cue": "林晚轻声发问，语气犹豫又带着好奇，情绪强度轻，语速偏慢、音量偏小，用贴近麦克风的轻柔气声说：“你怎么知道我的口味？”"
  }
}
```

声线示范：`{"speaker":"顾深","voiceId":"gushen-low-01","timbre":"低沉克制的男声","pitch":"中低音","accent":"标准普通话","baselinePace":"中慢","baselineVolume":"中等"}`。只是格式例，不是已定声线。

## 3. prompt 写法

在画面句后加 `cue` 原文；原来「像在轻声发问」改成确定「开口说」。多人写清先后 + 「只有 X 开口，其他人闭着嘴听」。**内心独白 `kind:"inner"` 也要有声音**（2026-12-25 用户决定）：用该角色固定声线短语，cue 写「画外内心独白，嘴唇闭合、不对口型」+ 引号原句，不能写「开口说」。**2026-12-25 晚追加**：内心独白在固定声线短语后接 `data/xl/voice-cast.md` 的「内心独白声线」原句——同一个人的音色底子，更轻、更内收、气声更多、更慢更小，**回音／混响明显更重**；现场对白保持干声、无回音。回音是人物声线描述，不是环境音效。negative 加「另一个人开口、字幕、屏幕文字、背景音乐、配乐、BGM」；也不要写「回音／混响／回声」；旧 v3/v4 单的 negative 不要加「旁白」（会压掉旁白 / 内心独白）。只加声音句，不改画面 / 动作句。`xl-ambient-sound` 同时启用时，其 negative 用「额外人声、环境音效、背景音乐、配乐、BGM」避免压掉台词。

### 手机消息 `kind:"message"` 不再念（2026-12-26 用户新规，v4）

**v4 新单的手机消息只上字幕、不念**：`kind:"message"` 不进 `voiceCast`，不写 `delivery` / `cue`，不进 prompt 的人物说话声，也不做 ASR / 听校验声；`check-voice.mjs` 见 v4 message 带 `delivery` 会 fail。字幕显示 `发送者：原文`（`displayText`，例 `顾深：到了说一声。`）；`dialogues[].text` 只写原文、不加前缀、不加括号。旧 v2 / v3 单（如 ch14_seg01、ch14_seg14）仍按旧规「发送者本人平时声线画外念出」验，不改写。

### 旁白 `kind:"narration"`（v5：只上字幕、不念；旧 v3/v4 单仍要念）

**v5 新单的旁白只上字幕、不念**：`kind:"narration"` 不进 `voiceCast`、不写 `delivery` / `cue`、不进 prompt 的人物说话声，也不做 ASR / 听校验声；`check-voice.mjs` 见 v5 narration 带 `delivery`、或 `voiceCast` 里有旁白会 fail。字幕仍按 `【原文】` 由 `xl-stitch` 后期烧（`subtitle` / `subtitleTimings[].text` / ASS），字幕时段按 `subtitleTimings` 的显示时段，不对旁白出声起点。

**旧 v3/v4 单的旁白仍要念**：`speaker` 固定写 `旁白`，`text` 是第三人称叙述者旁白原文（不改成「我」）；`voiceCast` 单独一条 `speaker:"旁白"`、`voiceId` 独立，不复用任何角色 voiceId。cue 用 `data/xl/voice-cast.md` 的「旁白声线」原句：

```text
旁白，沉稳清晰的叙述声，音高中等，标准普通话，语速平稳，音量中等。画外旁白，叙述者声音，不是任何角色；画面中人物嘴唇闭合、不对口型：“那时的她还不知道，真相远比她想象的更复杂。”
```

旧 v3/v4 单：旁白 = 独立叙述者画外音、干声无回音、不贴任何角色声线、不套「内心独白声线」原句；`subtitle` / `subtitleTimings[].text` 写 `【原文】`（全角方头括号），`subtitleTimings[].speaker` 写 `旁白`；`time` 对旁白实际出声起点。**未发生 / 预知 / 角色不知道 / 不在场 → 旁白，不是内心独白**（`_shared/workorder.md`「旁白 vs 内心独白」）。

**人物当前状态（神态 / 表情 / 生理反应 / 动作 / 处境）的客观描述也属旁白**，不是内心独白——哪怕写成第一人称「我的眼眶红了，声音颤抖得厉害。」也一样。只有人物心里真正说出的那句话 / 念头（且是此刻已知）才用 `inner`；拿不准先过 `_shared/workorder.md` 的归属四问。

## 4. voice.md 模板

```markdown
# ch{N}_seg{SS} 台词与声线
## 声线卡
| speaker | voiceId | 音色 | 音高 | 口音 | 基准语速 | 基准音量 |
|---|---|---|---|---|---|---|
| 林晚 | linwan-clear-01 | 清透偏轻女声 | 中高音 | 标准普通话 | 中慢 | 偏小 |
## 逐 unit
### u1 — 林晚
- 台词：「你怎么知道我的口味？」；voiceId / 1.2–4.2s；generateAudio:true
- cue：<原句>
- 验声：pending（ASR / 听校转写、是否逐字对上、音色说话人对不对）
### u2 — 林晚 · 内心独白（kind:"inner"）
- 独白：「我怎么会问出这种话……」（第一人称）；voiceId 同林晚；x.x–x.x s；cue 用固定声线 + voice-cast「内心独白声线」原句（更轻更内收、气声更多、更慢；回音／混响明显更重）+「画外内心独白，嘴唇闭合、不对口型」；同样要验声：真的念出来、音色是本人（更轻更内收）、回音比对白更重
### u2b — 顾深 · 手机消息（kind:"message"）— v4 不写
- 只上字幕：`顾深：到了说一声。`（displayText）；不写 voiceId / delivery / cue，不验声。旧 v2/v3 单才按旧规念出。
### u2c — 旁白（kind:"narration"）— v5 不写
- 只上字幕：`【那时的她还不知道……】`（【原文】）；不写 voiceId / delivery / cue，不验声。旧 v3/v4 单才按旧规：voiceCast speaker=旁白、独立 voiceId；cue 用「旁白声线」原句 + 画外旁白；验声：叙述者音色逐字念出，不是角色声线、无回音
### u3 — 无台词：不写 delivery、不补人声
```

## 5. 闸门与验声

- 静态：`node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs data/workorders/<id>.json` 全过。检查 audioPolicy / soundscape 冲突、voiceCast 一一对应、delivery 字段 + 时段、cue 引号原句与 prompt 原文、voice.md 覆盖。
- 不花钱探测：见 §1。descriptor + 实际请求都过才可 `stage="voice"`、`next=["xl-firstframe"]`；否则 blocked。
- 生成后每条有台词 / 内心独白 unit：`ffprobe` 看音轨，`ffmpeg -y -i <clip> -vn -ac 1 -ar 16000 data/xl/ch{N}/seg{SS}/voice/u1.wav` 后 ASR / 人耳。三关：① 有可解码音频且有人声；② 转写与 `text` 逐字一致；③ 说话人 / 音色 / 情绪 / 不抢话对得上 delivery；`kind:"inner"` 要听到画外内心声且画面嘴唇不动，并听出更轻更内收的内心声线和比对白更重的回音／混响（听不出区别或回音偏轻记 warn，不单独 fail）。只有 AAC 轨或响度不是 pass。证据写 `voice.md` + `checks[]`；验声只追加，不回退 stage / next。
- 不过：改 `cue` / negative / 声线（不改台词）→ 重跑 check-voice → 重过 `xl-video-gate` → `xl-happywan` 同档重试；同条 ≤3 次，超了 blocked。不换模型、不升档。

### 验声补充（v4 / v5）

- v4：`kind:"message"` 手机消息只上字幕，不要求人声、不写 delivery、不做 ASR 验声（v4 的 message 带 delivery → `check-voice` fail）。旧 v2/v3 单仍按旧规「发送者本人平时音色逐字念出、干声无回音」验。内心独白仍按上面的更轻更内收 + 更重回音判。
- v5：只验现场对白 / 内心独白的人声；`kind:"message"` 与 `kind:"narration"` 都只上字幕，不写 delivery、不进 voiceCast、不做 ASR 验声（带 delivery 或 voiceCast 写旁白 → `check-voice` / `verify-workorder` fail）。
- 旧 v3/v4 单的 `kind:"narration"`：要听到**独立旁白声线**的叙述者画外音逐字念出，不是任何角色的声线、不是内心独白声线、无回音；没声或混成角色音色 = fail。旁白不用验嘴唇口型（画外叙述者），但画面中人物不得随旁白对口型。

## 6. 边界

- 环境底噪 / 拟音归 `xl-ambient-sound`；同时启用 `audioPolicy="native-audio"`，`check-voice.mjs` + `check-ambient.mjs` 都过。
- 不做第三方 TTS / 混音；现有 ch7_seg02 不改。更多诊断证据见 diagnosis.md。
