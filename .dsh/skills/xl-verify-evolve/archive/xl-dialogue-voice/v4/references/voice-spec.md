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
| `subtitle-only` | 默认字幕档 | 不加载 |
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

在画面句后加 `cue` 原文；原来「像在轻声发问」改成确定「开口说」。多人写清先后 + 「只有 X 开口，其他人闭着嘴听」。negative 加「另一个人开口、旁白、字幕、屏幕文字」。只加声音句，不改画面 / 动作句。`xl-ambient-sound` 同时启用时，其 negative 用「额外人声、配乐」避免压掉台词。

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
### u3 — 无台词：不写 delivery、不补人声
```

## 5. 闸门与验声

- 静态：`node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs data/workorders/<id>.json` 全过。检查 audioPolicy / soundscape 冲突、voiceCast 一一对应、delivery 字段 + 时段、cue 引号原句与 prompt 原文、voice.md 覆盖。
- 不花钱探测：见 §1。descriptor + 实际请求都过才可 `stage="voice"`、`next=["xl-firstframe"]`；否则 blocked。
- 生成后每条有台词 unit：`ffprobe` 看音轨，`ffmpeg -y -i <clip> -vn -ac 1 -ar 16000 data/xl/ch{N}/seg{SS}/voice/u1.wav` 后 ASR / 人耳。三关：① 有可解码音频且有人声；② 转写与 `text` 逐字一致；③ 说话人 / 音色 / 情绪 / 不抢话对得上 delivery。只有 AAC 轨或响度不是 pass。证据写 `voice.md` + `checks[]`；验声只追加，不回退 stage / next。
- 不过：改 `cue` / negative / 声线（不改台词）→ 重跑 check-voice → 重过 `xl-video-gate` → `xl-happywan` 同档重试；同条 ≤3 次，超了 blocked。不换模型、不升档。

## 6. 边界

- 环境底噪 / 拟音归 `xl-ambient-sound`；同时启用 `audioPolicy="native-audio"`，`check-voice.mjs` + `check-ambient.mjs` 都过。
- 不做第三方 TTS / 混音；现有 ch7_seg02 不改。更多诊断证据见 diagnosis.md。
