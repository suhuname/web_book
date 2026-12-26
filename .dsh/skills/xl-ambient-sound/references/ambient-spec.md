# 视频环境音规范（xl-ambient-sound）

> 依据：`temp/xl-pilot/audio-check/diagnosis.md` + 阿里云 HappyWan Prompt 指南「音效交代来源和出现时机」。**v1 未花钱实测**；与对白共用 `generate_audio` 链路和同一个 OpenTV 断点（见 `.dsh/skills/xl-dialogue-voice/references/voice-spec.md` §1）。

## 1. 管什么

- **bed**：房间底噪（空调低鸣、远处键盘、冰箱嗡鸣、窗外雨）。
- **场景环境**：车流、咖啡厅杯碟、山野风声。
- **动作拟音 foley**：脚步、键盘、杯子放下、翻纸、椅子、衣料、门。
- **不管**：台词 / 内心独白 / 旁白 / 声线（`xl-dialogue-voice`）、配乐 BGM、无关画外人声。
- **2026-12-25 起**：每个新段 unit 的 prompt 都要写音效（环境底噪 + 动作拟音）；视频生成提示词的声音 = 人物说话声（对白 + 内心独白）+ 音效，不写背景音乐（v4 手机消息 / v5 旁白只上字幕、不算声音）。本技能负责把音效做细。

## 2. 字段（units[].soundscape）

```json
{
  "bed": "清晨办公室的空调低鸣和远处零星键盘声",
  "level": "低",
  "mix": "底噪铺底，拟音略高于底噪、明显低于对白",
  "events": [{
    "source": "皮鞋脚步声", "action": "顾深走回办公室",
    "atSec": 2.8, "spanSec": 1.5, "distance": "由近到远", "level": "轻",
    "cue": "2.8–4.3秒，顾深的皮鞋脚步声踩在地毯上，由近到远，两三声轻响"
  }]
}
```

- 必填：`bed / level / mix`；events 可空，每条 `source / action / atSec / spanSec / distance / level / cue` 全填。
- `atSec` / `spanSec` 相对 unit 起点，0 ≤ atSec、spanSec > 0、atSec+spanSec ≤ 5；`cue` 要含 `source` 原词 + 时机 + 远近 / 强弱。
- `params.audioPolicy`：`subtitle-only` 默认不动；`native-soundscape` 仅环境音；`native-audio` 对白 + 环境音（与 `xl-dialogue-voice` 共用 `generateAudio=true`、一次生成）；`native-dialogue` 只有台词，不用环境音。
- `source.ambienceFile = "data/xl/ch{N}/seg{SS}/ambience.md"`；每个有 `soundscape` 的 unit `generateAudio=true`。

## 3. prompt 与连续性

- 画面句后加：`环境声：<bed>，持续。<cue1>。<cue2>。` 例：`环境声：清晨办公室的空调低鸣和远处零星键盘声，持续。2.8–4.3秒，顾深的皮鞋脚步声踩在地毯上，由近到远，两三声轻响。`
- `negativePrompt` 加「背景音乐、配乐、BGM」；有对白 / 内心独白语音时加「额外人声」，不压台词；无说话声的 unit 才加「人声台词」。旧 v3/v4 单的旁白仍要念：negative 不要写「旁白」（会压掉真旁白与内心独白）、旁白语音也要留出空间。
- 同场跨 unit 复用同一句 `bed` 与同一音量级，只让 events 随 action 变。换场 / 换时间才换 bed。有对白时 `level:"低"`、`mix` 写低于对白。
- `ambience.md` 模板：`# ch{N}_seg{SS} 环境声景`；表列 unit / bed / events；加验声表：unit、bed 听到?、拟音时机对?、无背景音乐 / 无关画外人声 / 额外人声?、结论 pending|pass|fail。

## 4. 闸门与验声

- 静态：`node .dsh/skills/xl-ambient-sound/scripts/check-ambient.mjs data/workorders/<id>.json` 全过。检查 policy 合法；有 soundscape 时全 unit 都有；有对白必须 `native-audio`；`generateAudio=true`；prompt 含 bed 与 cue 原文；events 字段 / 窗口 / 来源；negative 压背景音乐 / 配乐（不压内心独白）；ambience.md 覆盖。
- 不花钱探测：descriptor `supportsAudioOutput===true` + `paramSpecs` 有 `generateAudio` + 实际请求带 `generate_audio:true`；false → `stage="blocked"`、`next=[]`、写 `blockedReason`，停手。
- 生成后逐 unit 听：① 有可解码音轨；② 该镜该有 bed / 拟音听得到；③ 无背景音乐 / 无关画外人声 / 额外人声；④ 有对白或内心独白时不压字（旧 v3/v4 单的旁白同样要听、不压）。v5 旁白与 v4 手机消息只上字幕、不验人声。证据写 `ambience.md` + `checks[]`；`ffprobe` / 响度 / 没静音不等于过（ch7_seg02 就是全程底噪无人声反例）。
- 不过：改 `bed` / `atSec` / `cue` / negative 重试；同条 ≤3 次、同档；环境盖住对白回 `xl-dialogue-voice` 压低 bed 重验。

## 5. 边界

- 不做配乐、混音、第三方音效库、后期配音；要这些另报方案。
- 旧段 ch7_seg02 / ch7–ch9 不动；audio 未实测前不声称质量已通过。
