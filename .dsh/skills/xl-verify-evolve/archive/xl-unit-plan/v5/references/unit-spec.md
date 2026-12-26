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
  "dialogues": [{"speaker": "林晚", "text": "你怎么知道我的口味？"}],
  "subtitle": "你怎么知道我的口味？",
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
镜头：[缓推 / 横移 / 固定等]。环境声：[...]，无文字字幕。
```

要点：
- **必须写起点画面**：i2v 从首帧开始动，提示词负责「怎么动」。
- 不写「同上」「接上段」；每个 unit 独立可读。
- 默认不要求对白原声；`dialogues[]` + `subtitle` 留给后期字幕。要人物原声 → `xl-dialogue-voice`（加 delivery / cue / generateAudio，不改台词）。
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
  "subtitleBurn": true
}
```

- 视频：`3 × $0.0095 = $0.0285`
- 默认 `audioPolicy:"subtitle-only"`；要人物原声时由 `xl-dialogue-voice` 改 `native-dialogue`。
- 首帧：`3 × $0.001 = $0.003`
- `budgetUsd = 0.0315`；`hardCapUsd = 0.06`（首次 + 最多 2 次同档重试）
- 任何升档（H3 / 768p / 官方 MiniMax）→ 停手，先报预算等用户确认。

## 完成判定

- [ ] `units.length === 3`，每条 `durationSec === 5`，`startSec/endSec` 连续覆盖 0–15
- [ ] 全部 `dialogues[]` 有说话人 + 逐字台词；`subtitle` 填好（无台词写 `""`）
- [ ] 每条 `prompt` 非空、自包含、起点画面明确
- [ ] 参数锁死、预算填好、`costUsd` 还没变
- [ ] `stage="units"`、`next=["xl-firstframe"]`、`updatedAt`
