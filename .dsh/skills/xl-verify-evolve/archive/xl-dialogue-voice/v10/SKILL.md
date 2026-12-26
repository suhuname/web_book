---
name: xl-dialogue-voice
description: 管人物台词原声：写声线、开音频、验人声。
version: 10
---

# xl-dialogue-voice

> 只做：把 `units[].dialogues[]` 的现场对白、`kind:"inner"` 内心独白、`kind:"narration"` 旁白做成原声。默认字幕档不加载；**v4 手机消息只上字幕 `发送者：原文`、不进本技能**。

## 接口卡
- **读**：`workorder.units[]`（`dialogues` / `prompt` / `negativePrompt`）、`params.audioPolicy`
- **写**：`voice.md`（`source.voiceFile`）、`voiceCast[]`、`dialogues[].delivery`、`generateAudio`、该 unit `prompt` / `negativePrompt`、`params.audioPolicy`、`checks[]`；`stage="voice"`、`next`、`updatedAt`
- **不做**：不改台词 / 说话人 / `subtitle` / 画面动作；不提交视频、不换模型；不配乐、不写环境音（`xl-ambient-sound`）。

## 步骤
1. **锁词**：照 `dialogues[]` 原句：对白逐字照正文；`inner` 第一人称（照 `text` 不改）；`narration` 旁白原文（speaker=`旁白`）。`message`（v4）跳过、不念。无台词不补；对不上 → 回 `xl-storyboard-prompts`。
2. **定声**：写 `voice.md` 声线卡 + `voiceCast[]`。同角色全片一个 `voiceId`；**旁白用独立 voiceCast 条目（speaker=`旁白`），不复用角色 voiceId**。
3. **定表演**：每条 dialogue 加 `delivery`（字段见 voice-spec）。时段相对 unit 起点、0–5 秒内不重叠；`cue` = 说话人 + 表演 + 引号原句。
4. **进 prompt**：`prompt` 末追加「对白」段（`cue` 原文），顺序 **主干 → 对白 → 环境声**；重跑换上次段，不改画面 / 环境段。各 kind 的 cue 原文模板（inner 固定声线+「内心独白声线」原句+画外闭唇；narration「旁白声线」原句+画外旁白、叙述者、不是任何角色、不对口型）见 voice-spec §3。**v4 手机消息不写 cue**。`negativePrompt` 加另一个人开口、字幕、屏幕文字；别写「旁白」「回音／混响」。
5. **开音频**：`audioPolicy="native-dialogue"`（有 `soundscape` → `native-audio`）；有台词 unit `generateAudio=true`，canvas 节点 `data.generateAudio` 同。无台词 unit 不强制。
6. **过闸**：`node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs data/workorders/<id>.json` 全过；核 descriptor `supportsAudioOutput===true` 且有 `generateAudio`。false → `stage="blocked"`、`next=[]`、写 `blockedReason`。静态过后 `stage="voice"`、`next=["xl-firstframe"]`。
7. **验声**：出片后逐条 ASR / 听校：原句逐字、音色说话人对、无抢话；证据写 `voice.md` + `checks[]`。不过 → 改 `cue` 重过闸，同条 ≤3 次；验声只追加，不改 `stage` / `next`。

## 硬规则
- 台词、归属、字幕逐字锁定；不造无关画外人声。**独白**同角色音色、第一人称、画外、嘴唇不动，更轻更内收、回音更重。**v4 手机消息只上字幕、不念**。**旁白**独立叙述者画外音（旁白声线、干声无回音、不对口型），不用角色声线。**未发生 / 预知 / 不知道 / 人物当前状态描述 → 只能旁白，不是内心独白**（`_shared/workorder.md`「旁白 vs 内心独白」）。
- 声音 = 人物说话声（对白 + 内心独白）+ 旁白 + 音效；不写配乐，negative 必压「背景音乐、配乐、BGM」。旧 v2/v3 单的 message 仍按旧规念出。
- 有音轨、响度不算验过；ASR / 听校逐字对上才写 pass。未过静态 + descriptor / 真实请求探测不花钱；descriptor false → blocked，不退回字幕档冒充原声。
- 默认仍 `subtitle-only`；不换档、不升价；音频另计费先问。prompt 主干归 `xl-unit-plan`；本技能只写「对白」段，不改画面 / 环境段。
- `route` 非空时过闸后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-dialogue-voice --next xl-firstframe`（阻塞加 `--stop "<原因>"`）；空时用默认 next。
- 细则见 `references/voice-spec.md`；原文见 `references/full-original.md`。
