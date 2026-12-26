# 工作单契约（xl-* 小技能的唯一总线）

> 真源：本文件 + [`workorder.schema.json`](workorder.schema.json)。所有 `xl-*` 技能只靠这份契约和文件衔接，不互相抄大段说明。

## 路径（全部相对项目根 `E:\Project\web_book_new`）

| 东西 | 路径 |
|---|---|
| 工作单 | `data/workorders/ch{N}_seg{SS}.json`（例：`data/workorders/ch7_seg02.json`） |
| 片段工作目录 | `data/xl/ch{N}/seg{SS}/`（beats.md / prompts.md / voice.md / ambience.md / bridges.md / compose.md / review.md / gate.md） |
| 首帧 | `assets/keyframes/ch{N}/seg{SS}/u{K}_f.png` |
| 视频原始片段 | `assets/renders/ch{N}/seg{SS}/raw/u{K}.mp4` |
| 15 秒成片 | `assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4`（字幕同名 `.ass`，预览同名 `_preview.png`） |
| 台账 | `data/xl/ledger.csv` + `data/xl/PROGRESS.md` |
| 演化状态 | `.dsh/skills/_evolution/STATUS.md` |

## 顶层字段

| 字段 | 谁写 | 说明 |
|---|---|---|
| `schemaVersion` | xl-workorder-init | 固定 `1` |
| `id` / `chapter` / `segment` / `title` | xl-workorder-init | `ch7_seg02` / `7` / `2` / `你怎么知道我的口味` |
| `stage` | 每一步 | 最近完成阶段：`init → beats → prompts → units → voice / ambience（可选，要人物原声 / 环境音时） → bridges（可选，接缝设计） → frames → gate → clips → review → stitched → logged → verified`；卡住写 `blocked` |
| `next` | xl-skill-compose（有 route 时）/ 各技能默认（无 route 时） | 下一步要加载的技能名数组；`route` 非空时必须等于 `[route[0]]`；`blocked` 时 `[]` |
| `route` | `xl-skill-compose` | 可选：从当前状态起的剩余有序技能队列；允许同一技能出现两次（如声音设计 + 验声）；`next` 指向队首 |
| `source` | 上游技能 | `chapterFile` / `beatsFile` / `promptsFile` / `storyboardRef`；可选 `voiceFile` / `ambienceFile` / `bridgesFile` / `composeFile` |
| `params` | xl-workorder-init 建默认 + `xl-unit-plan` 锁定 | `videoModel=opendesign:happywan-lite`、`resolution=480p`、`durationSec=5`、`aspectRatio`、`audioPolicy=subtitle-only`（默认：只加后期字幕，**保留原带音轨**，不另配乐，≠静音；**2026-12-25 起 prompt 照样写人物说话声 + 音效**，不设 `generateAudio`；要 native 开关 `native-dialogue`；环境音 `native-soundscape`；两者同时 `native-audio`）、`frameModel`、`maxRetriesPerUnit=2` |
| `budgetUsd` / `hardCapUsd` | xl-workorder-init 先置 0，`xl-unit-plan` 填（人可改） | 计划预算 / 绝不超过的上限；美元。默认 视频 `units × 0.0095` + 首帧预算 |
| `costUsd` | 每一步 | **已实际花费累计**（含首帧、重试）；只增不减 |
| `units[]` | `xl-unit-plan` 写，其余只更新状态 | 见下 |
| `frames[]` | `xl-firstframe` 追加 | `{unit, path, model, costUsd, jobId, status}`；重做追加，不删旧 |
| `clips[]` | `xl-happywan` 追加，`xl-clip-review` 改 status | `{unit, path, width, height, durationSec, costUsd, jobId, status}` |
| `attempts[]` | 生成类技能追加，review 写 reason | `{id, kind, unit, attempt, model, jobId?, taskId?, status, costUsd, startedAt, finishedAt, durationMs?, reason?}` |
| `checks[]` | 校验类技能追加 | `{id, gate, at, status: pass\|fail\|warn, detail}` |
| `bridges[]` | `xl-clip-bridge` 写，验收时改 status/evidence | `{id, from, to, method, handoff, audioHandoff, fromEndState, toStartState, reason, status, evidence?}` |
| `blockedReason` | 任意技能 | `stage=blocked` 时必填：原因 + 已花费用 + 需要用户决定什么 |
| `deliverables` | `xl-stitch` | 成片三件：`{finalPath, subtitlePath, previewPath}`；路径相对项目根，默认 `assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4` / `.ass` / `_preview.png` |
| `costAudit` | `xl-verify-evolve` | 平台余额对账：`{balanceBeforeUsd, balanceAfterUsd, deltaUsd, attemptsSumUsd, matched, checkedAt, note}`；`matched = |deltaUsd - attemptsSumUsd| < 0.0005` |

## `units[]` 字段

```json
{
  "id": "u1", "index": 1, "startSec": 0, "endSec": 5, "durationSec": 5,
  "shot": "中近景", "camera": "缓慢推近",
  "action": "她捧着杯子犹豫片刻，抬眼看向画面右侧轻声开口。",
  "dialogues": [{"speaker": "林晚", "text": "你怎么知道我的口味？"}],
  "subtitle": "你怎么知道我的口味？",
  "prompt": "本单元 5 秒图生视频提示词（自包含）",
  "negativePrompt": "字幕，文字，水印……",
  "framePath": "assets/keyframes/ch7/seg02/u1_f.png",
  "clipPath": "assets/renders/ch7/seg02/raw/u1.mp4",
  "status": "planned",
  "attemptCount": 0,
  "videoCostUsd": 0.0095
}
```

### 旁白 vs 内心独白（2026-12-26 v3 新规，新段起；旧段不回改）

**先判归属，再写句子**。每句非对白叙事都要过四问：

1. **是人物心里的话（念头）吗？** 内心独白只能是角色心里真正说出的那句话 / 念头、情绪、判断、疑问、愿望、回忆。
2. **谁的视角？** 内心独白只能是该角色本人的念头，不能写别人的内心。
3. **这个角色此刻知道吗？** 只能写此刻亲历 / 感知的、已经发生的、本人已知的事（含此刻的记忆、情绪、猜测、愿望）。
4. **是已发生 / 正在发生，还是未发生 / 全知？** 未发生的预告、结局剧透、角色不知道 / 不在场的事、别人的内心 → 不能写内心独白。

- **人物当前状态的描述 = 旁白，不是内心独白**：外貌、神态、表情、生理反应、动作、处境、客观现状——例：「我的眼眶红了，声音颤抖得厉害。」「她的眼眶红了，声音颤抖得厉害。」「他站在门口，手指攥紧了文件袋。」→ `kind:"narration"`。**即使角色本人知道、即使原文写成第一人称「我眼眶红了」也一样**；问的是「这是人物心里说出的话，还是叙述者在描述这个人此刻的样子 / 状态？」状态描述一律旁白，旁白用第三人称（把「我眼眶红了」改为「林晚的眼眶红了」）。
- 四问任一不过 → **不是 `inner`**：角色说出口的 → 现场对白 `spoken`（逐字照正文）；其余 → **旁白 `kind:"narration"`**（第三人称叙述者口吻）。
- 反例（现在是错法）：「可那时的我还不知道，真相远比我想象的更复杂。」→ 旁白；「我的眼眶红了，声音颤抖得厉害。」→ 旁白（状态描述）。正例（心里的话 / 念头）：「我怎么会问出这种话……」「他心里到底在想什么？」才可能是内心独白，且还要过第 3、4 问。
- 人物对未来的**希望 / 担心**只能写成当下念头（「希望明天还能见到他」「他明天会来吗」），不能把未发生的事当成事实陈述；事实性的未来预述 / 全知总结 → 旁白。
- **不得硬转**：不能把全知旁白硬改成第一人称内心，也不能把角色内心硬改成第三人称旁白。旧 ch7–ch9 等已出片不回改。

`dialogues[]` 四类（`kind` 缺省 = `spoken`）：

| kind | speaker | text | 字幕 | 声音 |
|---|---|---|---|---|
| `spoken` | 说话角色 | 逐字照正文 | 原文，不加括号 | 现场开口、干声无回音 |
| `inner` | 该角色本人 | 第一人称「我……」；**只写此刻已知、且是人物心里的话 / 念头**（不写状态描写） | `（原文）` 全角圆括号 | 该角色固定声线 + voice-cast「内心独白声线」原句；画外、嘴唇闭合不对口型；更轻更内收、回音／混响明显更重 |
| `message` | 发送者本人名 | 消息原文 | `发送者：原文`（全角冒号，不加括号） | **只上字幕、不念**（v4；prompt 不写消息原文 / 朗读句）。旧 v2/v3 单仍按旧规：发送者本音画外念出 |
| `narration` | 固定 `旁白` | 叙述者旁白原文（第三人称；**含未发生 / 未知 / 人物当前状态描述**） | `【原文】` 全角方头括号 | **v5：只上字幕、不念**（prompt 不写原文 / 旁白声线 / 朗读句，不进 delivery；`xl-stitch` 后期烧【】字幕）。旧 v3/v4 单仍按旧规：独立「旁白声线」画外念出 |

- **旁白只上字幕（v5，新单起）**：`kind:"narration"` 仍进 `dialogues[]`（speaker:`旁白`、第三人称原文），也进 `subtitle`、`subtitleTimings`（`speaker:"旁白"`、text `【原文】`）与 ASS（`xl-stitch` 后期烧）；**不念**——15 秒 / 5 秒 prompt 不写旁白原文，也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」这类朗读句；旁白不进 `delivery` / `voiceCast`，`xl-dialogue-voice` 不写 cue、不验声，`xl-clip-review` 不验旁白人声。入点按字幕显示时段（`subtitleTimings.start/end`）走，不对「旁白实际出声起点」。旧 v3/v4 单的旁白仍按旧规画外念出、仍验声，不回改。
- **内心独白声线（沿用 2026-12-25 晚）**：固定声线短语后接 `data/xl/voice-cast.md`「内心独白声线」原句，回音／混响明显更重；现场对白干声无回音。回音是人物声线描述，不是环境音效；`negativePrompt` 不压「回音／混响／回声」。
- **声音**：人物说话声（对白 + 内心独白）+ 音效（环境底噪 / 动作拟音）；**不写背景音乐／配乐／BGM**，`negativePrompt` 加「背景音乐、配乐、BGM」。手机消息（v4）与旁白（v5）只上字幕、不算声音。旧 v3/v4 单的 negative 不压「旁白」「回音／混响／回声」。
- 新段默认 `audioPolicy:"subtitle-only"`（不设 `generateAudio`，prompt 照样写声音）。要走 `native-*` 独立设计 / 验声时，`xl-dialogue-voice` 只给对白 + 内心独白写 delivery / cue 并验声；v5 旁白只字幕、不验声（旧 v3/v4 单的旁白仍按旧规写 delivery 并验声）。
- 新单默认 `params.subtitleConvention:"v5"`（`xl-workorder-init`）：v5 继承 v4（inner 用（）、message 只上字幕 `发送者：原文`、narration 用【】），并把旁白也改为只上字幕、不念。旧 v2 / v3 / v4 / 无字段旧单仍按各自旧规验（v2/v3 的 message 照旧要念；v3/v4 的 narration 照旧要念）、不误报、不回改。
- **点名局部返工（unit 级覆盖，2026-12-26 起，xl-verify-evolve v13）**：用户只点名某条 5 秒 unit 按新规重做、其余 unit 不回改时，不改 `params.subtitleConvention`；只在该 unit 写 `units[].subtitleConvention`（`"v2"`/`"v3"`/`"v4"`/`"v5"`）覆盖缺省，未写 = 继承 params。`verify-workorder` 对该 unit 的 prompt / subtitle / subtitleTimings / ASS 按覆盖值强检、其余 unit 按 params。同段允许并存旧规 unit 与新规 unit；`checks[]` 与 `review.md` 要写明范围。

### 字幕约定（v2 → v5，2026-12-26；新段起，旧段不回改）

- **新单标记**：`params.subtitleConvention="v5"`（`xl-workorder-init` 当前默认）。旧 v2 / v3 / v4 单与无字段旧单保持原样；`xl-storyboard-prompts`、`xl-unit-plan`、`xl-verify-evolve` 的检查只对带标记的新单强检。
- **内心独白字幕带（）**：`units[].subtitle` 与 `subtitleTimings[].text` 里 `kind:"inner"` 的每一行必须写成 `（原文）`（全角圆括号）；现场对白、手机消息字幕**不加**括号。括号只加在字幕显示层，`dialogues[].text` 与 prompt 引号里的原文不带括号。
- **旁白字幕带【】、只上字幕（v5）**：`kind:"narration"` 的行写成 `【原文】`（全角方头括号），speaker 固定 `旁白`、第三人称；**不念**，subtitle / subtitleTimings / ASS 照常显示（旧 v3/v4 单仍按旧规独立旁白声线画外念出）。
- **手机消息只上字幕（v4）**：`kind:"message"` 的每一条**不再念出来**，只做后期字幕，字幕前加发送者名：`发送者：原文`（全角冒号），例 `顾深：到了说一声。`。用户 2026-12-26 定：让模型读消息太复杂，去掉「手机消息要念」，以后消息只显示字幕 + 角色名前缀。
  - `dialogues[]` 仍写 `{speaker:"顾深", text:"到了说一声。", kind:"message"}`——`speaker` 是发送者本人名（不带「·消息」后缀），`text` 只放原文（不带前缀、不加括号）。
  - `units[].subtitle` 的消息行写带前缀的整行 `顾深：到了说一声。`；`subtitleTimings[]` 的消息条写 `kind:"message"`、`sender:"顾深"`、`text:"到了说一声。"`、`displayText:"顾深：到了说一声。"`、`render:true`，可沿用 ch11 的 `style:"Message"` + `displayStart/displayEnd`（ASS 名字加粗：`{\b1}顾深：{\b0}到了说一声。`）。入点跟画面里手机亮起 / 消息出现走，不对画外音。
  - **不念**：15 秒提示词不写「手机消息语音」「本人念出」「画外音」这类朗读句，**也不把消息原文写进 15 秒提示词**（模型看到就会读）；画面只写手机亮屏 / 低头看手机，屏幕不写可读文字。手机消息不进 `delivery` / `voiceCast`，`xl-dialogue-voice` 不为它写 cue，`xl-clip-review` 不验它的人声。
  - 承接：`xl-storyboard-beats` 台词表消息行仍标发送者 `顾深·消息`；`xl-storyboard-prompts` 台词表 `台词` = 原文、`字幕文案` = `顾深：原文`、`呈现` = `后期字幕（角色名：原文）`（不写画外音 / 念出）；`xl-unit-plan` 写 `kind:"message"` + 带前缀字幕；`xl-stitch` 烧 `displayText` / 带前缀字幕；`xl-verify-evolve` 核前缀。
  - 旧 v2 / v3 单：`kind:"message"` 仍按「发送者本音画外念出」验，不按 v4 判、不回改。

`units[].status` 状态机（只能往前或按标注回退）：

```
planned → frame_ready → gate_pass → generated → pass
                 ↑                        ↓
                 └──────── reject ←───────┘（重做：回到 frame_ready）
```

- `xl-firstframe`：写 `framePath`，`status=frame_ready`。
- `xl-video-gate`：通过时 `status=gate_pass`；拒绝不退状态，只写 `checks[]` + `next=['xl-firstframe']`。
- `xl-happywan`：只对 `gate_pass` 的 unit 提交；成功后写 `clipPath`、`status=generated`、`attemptCount+1`。
- `xl-clip-review`：每条写 `pass` 或 `reject`。
- `reject` 且 `attemptCount < 3`（首次 + 最多 2 次重试）：`next=['xl-firstframe']` 只重做该条。
- `reject` 且 `attemptCount >= 3`：`stage=blocked`、`next=[]`、写 `blockedReason`，停手报告。

## 章节画布（2026-12-25 起，新章必用）

- **一章一画布**：同一章只用一个 OpenTV project + 一张 canvas，登记在 `data/xl/ch{N}/canvas.json`：
  `{schemaVersion, chapter, title, openTvProjectId, openTvCanvasId, canvasName, nodeIdRule, createdAt}`。
  入口先读它；没有就由新章第一段建一次（project 名 `星落之城 第{N}章 · 章节画布`；canvas 名 `第{N}章 · 全章`）。**不再按片段新建 project/canvas**。
- **节点 id 全章唯一**：参考图全章共用 `ref-{key}`；新段首帧 `s{SS}-frame-u{K}`、5 秒视频 `s{SS}-video-u{K}`、15 秒成片 `s{SS}-final`；边 id 也带段前缀。`ch10_seg01` 旧脚本已建好的 `frame-u{K}` / `video-u{K}` 保留不改。
- **记录**：`frames[]` / `clips[]` 都写 `openTvProjectId`、`openTvCanvasId`、`openTvNodeId`（同章都等于 registry 里的 project/canvas id）。
- **布局**：每段一块，`y0 = 80 + (seg-1)*1100`，三段内行 `y = y0 + [0, 341, 682]`；x 参考图 80 / 首帧 676 / 视频 1292（ch10_seg01 试点块）。新段接在旧段下面，不重排 / 不覆盖旧段。
- **旧料已并入（2026-12-25 晚）**：ch7–ch9 的旧分段项目与 `proj-722ea1b9` 旧主画布已合并进各自章节画布并删除（离线备份 `temp/xl-canvas-migration-20261225/backup/`）。合并后种子段保留旧 id、其他段 `s{SS}-`、成片 `s{SS}-final`；ch7 旧试片 `s01-trial-shot1` / `s01-trial-h3`。

## 人物原声字段（可选，`xl-dialogue-voice` 写）

只在人物原声时启用（`params.audioPolicy` 为 `native-dialogue` 或 `native-audio`）；默认仍 `subtitle-only`，不动这些字段。

- `voiceCast[]`：`{speaker, voiceId, timbre, pitch, accent, baselinePace, baselineVolume}`，同一角色全片一个 `voiceId`，不同角色不复用。
- `units[].dialogues[].delivery`：`{voiceId, emotion, intensity, intent, pace, volume, vocalType, startSec, endSec, cue}`。`startSec`/`endSec` 相对本 unit 起点；`cue` 含说话人、表演提示与引号逐字原句，必须原样进 `units[].prompt`。
- `units[].generateAudio`（boolean）：有台词的 unit 必须 `true`，并与 OpenTV video 节点 `data.generateAudio` 一致。
- 过闸：`node .dsh/skills/xl-dialogue-voice/scripts/check-voice.mjs <workorder>`；静态通过后还要核 OpenTV descriptor `supportsAudioOutput=true` 且有 `generateAudio`，否则 `blocked`。依据、模板与验声见 `.dsh/skills/xl-dialogue-voice/references/voice-spec.md`。

## 环境音字段（可选，`xl-ambient-sound` 写）

只在 `params.audioPolicy` 为 `native-soundscape`（仅环境音）或 `native-audio`（对白 + 环境音）时启用；默认不动。有对白的环境音必须用 `native-audio`，并同时过 `xl-dialogue-voice` 的闸。

- `units[].soundscape`：`{bed, level, mix, events[]}`。`bed` 是这一镜从头到尾的环境底噪；`events[]` 是可空的拟音列表，每条 `{source, action, atSec, spanSec, distance, level, cue}`，`atSec` / `spanSec` 相对本 unit 起点、落 0–5 秒。
- `cue` 写「声源 + 时机 + 远近 / 强弱」，必须原样进 `units[].prompt`；`bed` 同样原样进 prompt；`negativePrompt` 要压背景音乐 / 配乐 / BGM（不要压内心独白）。
- 有 `soundscape` 的 unit `generateAudio=true`（与画布节点 `data.generateAudio` 一致）；`xl-dialogue-voice` 与 `xl-ambient-sound` 共用同一个开关、一次生成。
- 过闸：`node .dsh/skills/xl-ambient-sound/scripts/check-ambient.mjs <workorder>`；细则见 `.dsh/skills/xl-ambient-sound/references/ambient-spec.md`。

## 接缝字段（可选，`xl-clip-bridge` 写）

`workorder.bridges[]` 按顺序覆盖相邻 unit（3 个 unit → 2 条：u1→u2、u2→u3），默认字幕档不需要。

- `{id, from, to, method, handoff, audioHandoff, fromEndState, toStartState, reason, status:"planned"|"pass"|"reject", evidence?}`。
- `method`：`continuous-handoff` / `cut-on-action` / `shot-reverse-shot` / `match-cut` / `time-jump-cut`；`handoff`：`continuous-handoff` 才用 `tail_to_firstframe`，其他 `none`；`audioHandoff`：`continuous-bed` / `cut`。
- `continuous-handoff` 时后一 unit 首帧从上一 clip 尾帧抽（`frames[].model="tail_from_clip"`, `costUsd=0`），按 `bridges.md` 串行生成；不额外加转场帧、不改 15.000s。
- 出片后验收：`node .dsh/skills/xl-clip-bridge/scripts/seam-sheet.mjs <workorder>` 抽尾 / 头接触表；`check-bridges.mjs <workorder> [--final]` 静态校验。全部 `status="pass"` 后 `xl-stitch` 才拼。细则见 `.dsh/skills/xl-clip-bridge/references/bridge-spec.md`。

## 路由（route / next）

- `route[]` 是**唯一队列**：由 `xl-skill-compose` 按现状写出（从当前状态起的剩余有序 `xl-*` 技能名，允许重复）；`next` 必须 = `[route[0]]`（空队列则 `[]`）。
- **其他技能只推进队首**：完成本步后跑
  `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done <本技能> --next <本技能写的默认下一步>`
  - 正常（默认下一步 == 剩余队首）→ 只弹掉自己；队列其余不动。
  - 偏离（reject / 回炉改词等，默认下一步 != 剩余队首）→ `route` 改成该下一步，后续由 compose 再排。
  - 阻塞 → `--stop "<原因>"`：`route=[]`、`next=[]`、`stage="blocked"`、`blockedReason=<原因>`。
  - **不要直接覆盖 `next` 或整条 `route`**（`xl-skill-compose` 除外）。
- **没有 `route` 字段的旧工作单**：沿用各技能写的默认 `next`，不强制 compose（`ch7_seg02` 是这种）。
- `source.composeFile = "data/xl/ch{N}/seg{SS}/compose.md"`：目标、当前状态、队列、跳过原因、阻塞项。
- 排法 / 可选分支 / 例子见 `.dsh/skills/xl-skill-compose/references/compose-spec.md`。
- 不变量由 `xl-verify-evolve/scripts/validate-workorder.mjs` 检查：`route` 非空 ⇒ `next[0]===route[0]`。

## 重做归因（reject → 改谁）

`xl-clip-review` / `xl-video-gate` 写 reject 时，在 `review.md` / `gate.md` 和 `checks[].detail` 里写明 `归因: prompt | frame | model`：

- **prompt**（动作没做 / 转头 / 构图台词冲突 / 多出物件）→ `next=["xl-unit-plan"]`：只改该 unit 的 `prompt` / `negativePrompt` / 必要时 `action`（`notes.rework` 记原因），改完回 `xl-firstframe`。
- **frame**（首帧脸 / 服装 / 站位不对）→ `next=["xl-firstframe"]`：只重做该 unit 首帧。
- **model / 其他** → 同档重试；仍不过 → blocked。

`attempts[].reason` 仍写具体原因（如「u2 顾深转了正脸，动作没做」）。

## prompt 所有权与追加顺序

- `xl-unit-plan`：写 `units[].prompt` 主干（风格 + 场景 + 人物 + 起点一瞬 + 一个主要动作 + 镜头 + 情绪）与 `negativePrompt` 基础；**新段还写声音段**：人物说话声（对白 + 内心独白，固定声线 + 引号原文）+ 音效（环境底噪 + 动作拟音），并压「背景音乐、配乐、BGM」；v5 旁白不写进 prompt（只上字幕）。reject 归因 prompt 时也只有它改主干。
- `xl-dialogue-voice`（可选 native-* 路线）：只在主干后追加 / 细化「对白」段（cue 原文，只含 `spoken` 与 `kind:"inner"` 的内心独白；v5 不含 narration）；`xl-ambient-sound`：只在末尾追加 / 细化「环境声」段（bed + events cue）。
- 固定顺序：**主干 → 对白 → 环境声**；`negativePrompt` 也按 主干 → 对白负向 → 环境负向。
- 追加要幂等：重跑先替换自己上次写的那段，不重复、不改别人的段。

## 花钱铁律（所有技能遵守）

- 视频只允许 `opendesign:happywan-lite` / `480p` / `5` 秒 / `16:9`（或工作单明确的其他画幅）；单价 `$0.0019/秒` → **`$0.0095`/条**。
- 只有 `xl-video-gate` 最近一次检查 `pass` 且 `costUsd + 下一条 $0.0095 <= hardCapUsd`，`xl-happywan` 才能提交。
- 任何换模型 / 升分辨率 / 加时长 → 停手，先向用户报预算等确认；不得静默升级。
- 同一条最多重试 2 次；预算或重试耗尽 → `blocked`，报告已花费用和卡点，不硬刷。
- 不存在的失败不记账；失败/重做尝试也要进 `attempts[]` 与 `attemptCount`，费用以平台实际账单/余额变化为准。

## 写作规则

1. 写工作单前重读磁盘上的当前版本（别的技能可能刚改过）；只改自己负责的字段。
2. 每次写入刷新 `updatedAt`（ISO 8601）。
3. 路径统一用 `/` 相对项目根，不写绝对路径。
4. 所有时间为秒（可小数）、金额为 USD。
5. 大段提示词放 `units[].prompt`（单条 5 秒提示词）或 `data/xl/.../prompts.md`，不要把整章分镜贴进工作单。

## 最小示例

见 `data/workorders/ch7_seg02.json`（2026-12-25 首个 3×5 秒 HappyWan Lite 试点）。
