---
name: xl-ambient-sound
description: 管视频环境音：写声景、开音频、验氛围。
version: 4
---

# xl-ambient-sound

> 只做一件事：给 5 秒 unit 写画面里本来就有的环境底噪 + 动作拟音，并验它对不对。台词归 `xl-dialogue-voice`；默认字幕档不加载。

## 接口卡
- **读**：`workorder.units[]`（`action` / `prompt` / `dialogues` / `durationSec`）、`params.audioPolicy`、场景 / 时间
- **写**：`ambience.md`（`source.ambienceFile`）、`units[].soundscape`、该 unit `prompt` / `negativePrompt`、`generateAudio`、`params.audioPolicy`、`checks[]`；`stage="ambience"`、`next`、`updatedAt`
- **不做**：不写台词 / 声线 / 内心独白（`xl-dialogue-voice`）；不配乐、不加画外陌生人声；不改画面动作 / 镜头；不提交视频、不换模型。

## 步骤
1. **找声源**：逐 unit 从场景 / 时间 / 动作列真实会发出的声：房间底噪、场景环境、动作拟音。每个声要有来源；无来源不硬塞。
2. **写声景**：写 `ambience.md` + `units[].soundscape = {bed, level, mix, events[]}`；event 每条 `{source, action, atSec, spanSec, distance, level, cue}`。`atSec` / `spanSec` 相对 unit 起点、落 0–5 秒；`cue` 写「声源 + 时机 + 远近 / 强弱」。
3. **进 prompt**：在 `prompt` 末尾追加「环境声」段（`bed` + 各事件 `cue` 原文，排在对白段之后）；重跑先替换自己上次那段（幂等），不改画面 / 对白段。`negativePrompt` 追加「背景音乐、配乐、BGM」；有对白 / 内心独白时加「额外人声」别压掉台词，**不要写「旁白」**（会压掉内心独白）；无人物说话声的 unit 才加「人声台词」。
4. **开音频**：仅环境声 → `audioPolicy="native-soundscape"`；有对白 → `"native-audio"`（与 `xl-dialogue-voice` 共用 `generateAudio=true`、一次生成）。每条声景 unit `generateAudio=true`，节点同（`xl-canvas-edit`）。
5. **过闸（不花钱）**：`node .dsh/skills/xl-ambient-sound/scripts/check-ambient.mjs data/workorders/<id>.json` 全过 + descriptor `supportsAudioOutput===true` / 有 `generateAudio` / 实际请求带 `generate_audio:true`。false → `stage="blocked"`、`next=[]`、写 `blockedReason`，停手。
6. **验声**：出片后逐 unit 听 bed 与拟音在不在、时机对不对、有没有背景音乐 / 无关画外旁白 / 额外人声、有没有压对白或内心独白；证据写 `ambience.md` + `checks[]`。只追加，不回退 `stage` / `next`。

## 硬规则
- 环境音只写画面 / 场景里有的声；不配乐、不加无关画外旁白、不夹带台词。**2026-12-25 起所有新段提示词都要写音效**（声音只允许人物说话声 + 音效），不写配乐。
- 同场跨 unit 的 `bed` 同词同音量级；只在换场 / 换时间时换声景；拟音跟 `action` 时机走。
- 环境声让位对白：有台词时 bed 压到低位；无台词 unit 可保留完整环境。
- 有音轨 / 响度不算验过；要设计音效才用本技能（默认 `subtitle-only` 也在 `xl-unit-plan` 的 prompt 里写音效）；不换档、不升价。
- prompt 主干归 `xl-unit-plan`、对白段归 `xl-dialogue-voice`；本技能只写「环境声」段，别改写前两段。
- 路由：`route` 非空时静态过闸后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-ambient-sound --next xl-firstframe`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
- 详细字段、例子、失败对照见 `references/ambient-spec.md`。
