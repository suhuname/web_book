# 5 秒片段验收表（xl-clip-review）

## 硬项（全过才 pass）

| 项 | 通过标准 | 怎么查 |
|---|---|---|
| 文件 | 可读、非 0 字节、非黑帧/花屏 | ffprobe + 抽帧 |
| 时长 | ≥ 5.0s（一般 5.04s；拼接时裁到 5.000） | ffprobe `format.duration` |
| 分辨率 | 480p 档、16:9（如 854×480） | ffprobe streams |
| 人物 | 脸 = 定妆参考；无变脸 | 抽帧对比 `assets/role/` |
| 服装 | 林晚 白 T + 米色亚麻衬衫（低马尾）；顾深 深蓝衬衫 | 抽帧看 |
| 动作 | `action` 主动作做了，起止连贯 | 抽 3–5 帧对照 `units[K].action` |
| 画面 | 清晨冷白光对、构图接首帧、无文字 / 水印 | 看关键帧 |
| 内容 | 没有多手/多余人/畸形等硬伤 | 看关键帧 |
| 声音（所有新段） | 人物说话声（现场对白 + `kind:"inner"` 内心独白：画外内心声、嘴唇不动、音色是本角色 + `kind:"message"` 手机消息：发送者本音画外念出）+ `kind:"narration"` 旁白（含未发生 / 未知 / 人物当前状态描述；独立旁白声线、叙述者画外）+ 音效（环境底噪 / 拟音）。该有的对白 / 内心独白 / 手机消息 / 旁白没人声、出现明显背景音乐 → 不判 pass（归因 prompt） | 听校 / 转写 + `checks[]` |
| 旁白语音（2026-12-26 v3） | 每条 `kind:"narration"` 都听到**独立旁白声线**的叙述者画外音逐字念出；不是任何角色声线、不是内心独白声线、无回音；没声或混成角色声线 = 不判 pass | 听校 / ASR + `checks[]` |
| 手机消息语音（2026-12-26 v2） | 每条 `kind:"message"` 都听到**发送者本人**的平时声线逐字念出消息原文，干声无回音；没有声、用了收信人/别人的声音 = 不判 pass；不是内心独白声线（不要更轻、更重回声） | 听校 / ASR + `checks[]` |
| 对白 + 内心独白原声（`native-dialogue` / `native-audio`） | `xl-dialogue-voice` 验声 pass：原句逐字、说话人 / 音色相符、无第二人声抢话；`kind:"inner"` 还要听到画外音、嘴唇不动；只有音轨 / 底噪不算 | `voice.md` + `checks[]` + 听校 / ASR |
| 环境音（`native-soundscape` / `native-audio`） | `xl-ambient-sound` 验声 pass：该镜 bed / 拟音听得到、无配乐 / 无关画外人声 / 额外人声；有对白或内心独白时不压声 | `ambience.md` + `checks[]` + 听校 |

## 软项（记 warn，不单独 reject）

- 音效缺位 / 底噪层次不够（对白或内心独白没人声不算软项，直接不判 pass）
- 内心独白回音／混响偏轻，或和现场对白听不出区别（记 warn；下次同档重试改词补 voice-cast「内心独白声线」原句）
- 轻微磨皮 / 轻微抖动 / 手指细节不够好看
- 情绪不错但不算惊艳

## 证据抽取

```bash
ffmpeg -y -ss 0.2 -i clips/u1.mp4 -frames:v 1 data/xl/ch7/seg02/review/u1_1.jpg
ffmpeg -y -ss 2.5 -i clips/u1.mp4 -frames:v 1 data/xl/ch7/seg02/review/u1_2.jpg
ffmpeg -y -ss 4.8 -i clips/u1.mp4 -frames:v 1 data/xl/ch7/seg02/review/u1_3.jpg
```

也可用 `ffmpeg -y -i u1.mp4 -vf "fps=1,scale=426:-1,tile=5x1" -frames:v 1 u1_sheet.jpg` 一张五格表看全程。

## review.md 模板

```markdown
# ch7_seg02 片段验收

## u1 — PASS
- 文件：assets/renders/ch7/seg02/raw/u1.mp4
- 时长/分辨率：5.04s / 854×480 / 24fps
- 人物：脸、服装对（白 T + 米色亚麻衬衫）
- 动作：捧杯、犹豫、抬眼开口；起点接首帧
- 画面：冷白晨光，无字；底噪低
- 结论：PASS

## u2 — REJECT
- 原因：顾深转头看镜头（应与首帧一致背对）；动作只有站立
- 证据：data/xl/ch7/seg02/review/u2_2.jpg
- 下一步：回 xl-firstframe 重做首帧 + 视频（attemptCount 2/3）
```

## 写回

- `clips[].status = "pass" | "reject"`；`checks[]` 追加一条 `gate:"xl-clip-review"` 的 pass/fail，detail 写每条结论。
- `attempts[]` 最近一条 reason 写 reject 原因。
- 全 pass：`stage="review"`；有 `bridges[]` 且未全 pass → `next=["xl-clip-bridge"]`，否则 `next=["xl-stitch"]`
- 有 reject：`stage` 保持 `clips`，`next=["xl-firstframe"]`；若该 unit `attemptCount >= 3` → `stage="blocked"`、`next=[]`、`blockedReason`。
- 开原声：按 `audioPolicy` 必须同时有 `xl-dialogue-voice`（对白）/ `xl-ambient-sound`（环境音）/ 两者（`native-audio`）的验声 pass；缺了不能写 pass。
