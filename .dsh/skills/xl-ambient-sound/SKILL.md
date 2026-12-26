---
name: xl-ambient-sound
description: 管视频环境音：写声景、开音频、验氛围。
version: 9
---

# xl-ambient-sound

> 只做一件事：给 5 秒 unit 写画面里本来就有的环境底噪 + 动作拟音，并验它对不对。台词归 `xl-dialogue-voice`；默认字幕档不加载。

## 接口卡
- **读**：`workorder.units[]`（`action`/`prompt`/`dialogues`/`durationSec`）、`params.audioPolicy`、场景/时间
- **写**：`ambience.md`（`source.ambienceFile`）、`units[].soundscape`、该 unit `prompt`/`negativePrompt`、`generateAudio`、`params.audioPolicy`、`checks[]`；`stage="ambience"`、`next`、`updatedAt`
- **不做**：不写台词/声线/内心独白/旁白（`xl-dialogue-voice`）；不配乐、不加无关画外人声；不改画面动作/镜头；不提交视频、不换模型。

## 步骤
1. **找声源**：逐 unit 按场景/时间/动作列真实声：房间底噪、场景环境、动作拟音。每个声须有来源；无源不硬塞。
2. **写声景**：写 `ambience.md` + `units[].soundscape = {bed, level, mix, events[]}`；event `{source, action, atSec, spanSec, distance, level, cue}`。`atSec`/`spanSec` 相对 unit 起点、落 0–5 秒；`cue` 写「声源 + 时机 + 远近 / 强弱」。
3. **进 prompt**：`prompt` 末尾追加「环境声」段（`bed`+各事件 `cue` 原文，排在对白段之后）；重跑换上次段，不改画面/对白段。`negativePrompt` 追加「背景音乐、配乐、BGM」；有对白 / 内心独白语音时加「额外人声」别压台词；无说话声的 unit 才加「人声台词」。手机消息（v4）与旁白（v5）只上字幕、不算说话声（旧 v3/v4 单的旁白仍要念）。
4. **开音频**：仅环境声 → `audioPolicy="native-soundscape"`；有对白 → `"native-audio"`（与 `xl-dialogue-voice` 共用 `generateAudio=true`、一次生成）。声景 unit `generateAudio=true`，节点同（`xl-canvas-edit`）。
5. **过闸（免费）**：`node .dsh/skills/xl-ambient-sound/scripts/check-ambient.mjs data/workorders/<id>.json` 全过 + descriptor `supportsAudioOutput===true`/有 `generateAudio`/实际请求带 `generate_audio:true`。false → `stage="blocked"`、`next=[]`、写 `blockedReason`，停手。
6. **验声**：出片后逐 unit 听 bed 与拟音在不在、时机对不对、有无背景音乐/无关画外人声/额外人声、有无压对白、内心独白（旧 v3/v4 单的旁白仍要听）；**v4 手机消息、v5 旁白只上字幕、不验人声**；证据写 `ambience.md` + `checks[]`。只追加，不回退 `stage`/`next`。

## 硬规则
- 环境音只取画面/场景有的声；不配乐、不加无关画外人声、不夹带台词。**所有新段都写音效**；声音 = 人物说话声（对白 + 内心独白）+ 音效；手机消息（v4）与旁白（v5）只上字幕、不算声音。
- 同场跨 unit 的 `bed` 同词同音量级；换场/换时间才换声景；拟音跟 `action` 时机走。
- 环境声让位对白：有台词时 bed 压到低位；无台词可保留完整环境。
- 有音轨/响度不算验过；要设计音效才用（默认 `subtitle-only` 也在 `xl-unit-plan` 的 prompt 写音效）；不换档、不升价。
- prompt 主干归 `xl-unit-plan`、对白段归 `xl-dialogue-voice`；本技能只写「环境声」段，不改前两段。
- `route` 非空时静态过闸后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-ambient-sound --next xl-firstframe`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；空时用默认 next。
- 细则见 `references/ambient-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
