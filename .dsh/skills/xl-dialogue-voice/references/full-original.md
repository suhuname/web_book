---
name: xl-dialogue-voice
description: 管人物台词原声：写声线、开音频、验人声。
version: 5
---

# xl-dialogue-voice

> 只做一件事：把 `units[].dialogues[]` 的逐字台词 + 内心独白（`kind:"inner"`）做成人物原声。默认字幕档不加载。

## 接口卡
- **读**：`workorder.units[]`（`dialogues` / `prompt` / `negativePrompt`）、`params.audioPolicy`
- **写**：`voice.md`（`source.voiceFile`）、`voiceCast[]`、`dialogues[].delivery`、`generateAudio`、该 unit 的 `prompt` / `negativePrompt`、`params.audioPolicy`、`checks[]`；`stage="voice"`、`next`、`updatedAt`
- **不做**：不改台词 / 说话人 / `subtitle` / 画面动作；不提交视频、不换模型；不配乐、不写环境音（`xl-ambient-sound`）。

## 步骤
1. **锁词**：对白按 unit 抄 `dialogues[]` 原句、逐字照正文；`kind:"inner"` 的内心独白照 `text` 一字不改（第一人称改写句，不用正文第三人称替代）。无台词不补；对不上 → 回 `xl-storyboard-prompts`。
2. **定声**：写 `voice.md` 声线卡 + `voiceCast[]`（`speaker / voiceId / timbre / pitch / accent / baselinePace / baselineVolume`）。同角色全片一个 `voiceId`，不同角色不复用。
3. **定表演**：每条 dialogue 加 `delivery`（`voiceId`、`emotion`、`intensity`、`intent`、`pace`、`volume`、`vocalType`、`startSec`、`endSec`、`cue`）。时段相对 unit 起点、在 0–5 秒内且不重叠；`cue` 写「说话人 + 表演 + 引号原句」。
4. **进 prompt**：在 `prompt` 末尾追加「对白」段（`cue` 原文；多人写清先后 + 「只有 X 开口，其他人闭着嘴听」）；顺序固定 主干 → 对白 → 环境声，重跑先替换自己上次那段（幂等），不改画面 / 环境段。**内心独白（`kind:"inner"`）照样要有声音**：cue 写该角色固定声线 + voice-cast「内心独白声线」原句（更轻更内收、气声更多；回音／混响明显更重）+ 「画外内心独白，嘴唇闭合、不对口型」+ 引号原句，不能写成「开口说」。`negativePrompt` 追加：另一个人开口、字幕、屏幕文字、**背景音乐、配乐、BGM**（不要写「旁白」，会压掉内心独白；也不要写「回音／混响／回声」）。
5. **开音频**：`audioPolicy="native-dialogue"`（同段有 `soundscape` 时用 `native-audio`）；有台词 unit `generateAudio=true`，节点 `data.generateAudio` 同（`xl-canvas-edit`）。无台词 unit 不强制。
6. **过闸（不花钱）**：`node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs data/workorders/<id>.json` 全过；再核 descriptor `supportsAudioOutput===true` 且有 `generateAudio`。false → `stage="blocked"`、`next=[]`、写 `blockedReason`，停手。静态过后 `stage="voice"`、`next=["xl-firstframe"]`。
7. **验声**：出片后逐条有台词 unit 做 ASR / 听校：原句逐字对上 + 音色说话人对 + 无抢话；证据写 `voice.md` + `checks[]`。不过 → 改 `cue` 重过闸，同条 ≤3 次；验声只追加，不改 `stage` / `next`。

## 硬规则
- 台词、归属、字幕逐字锁定；不造无关画外旁白 / 无台词人声。**内心独白是允许且必须念的**：同一角色音色底子、第一人称、画外音、嘴唇不动，更轻更内收、回音／混响明显更重（对白干声无回音），不是开口对白。
- 提示词的声音只有人物说话声（对白 + 内心独白）+ 音效；不写配乐，negative 必压「背景音乐、配乐、BGM」。
- 有音轨、有响度不算验过；ASR / 听校逐字对上才写 pass。
- 未过静态 + descriptor / 真实请求探测不花钱；descriptor false → blocked，不退回字幕档冒充原声。
- 默认仍 `subtitle-only`；不换档、不升价；音频若另计费先问。
- prompt 主干归 `xl-unit-plan`；本技能只写「对白」段，别改写画面与环境声段。
- 路由：`route` 非空时静态过闸后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-dialogue-voice --next xl-firstframe`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
- 字段、官方依据、验声表见 `references/voice-spec.md`。
