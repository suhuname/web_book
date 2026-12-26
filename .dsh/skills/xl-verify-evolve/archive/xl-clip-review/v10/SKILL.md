---
name: xl-clip-review
description: 验收5秒片段，判通过或重做。
version: 10
---

# xl-clip-review

> 只判这一条 5 秒片段能不能用；不修图、不剪片。

## 接口卡
- **读**：`workorder.units[K]`（prompt/action/dialogues/subtitle/framePath/clipPath/shot）、`clips[]`、`frames[]`、定妆图
- **写**：`clips[].status`（pass/reject）、`checks[]`（gate=`xl-clip-review`）、`attempts[].reason`、`review.md` 归因；全 pass → `stage="review"`；有 `bridges[]` 且未全 pass → `next=["xl-clip-bridge"]`，否则 `next=["xl-stitch"]`；有 reject → `prompt` 归因 `next=["xl-unit-plan"]`，`frame` 归因 `next=["xl-firstframe"]`（只该 unit）
- **不做**：不改视频内容、台词、验收标准。

## 步骤
### 判一条
1. 文件可读；`durationSec >= 5.0`（5.04 左右正常）；480p；16:9（或当前画幅）；非黑帧/花屏。
2. 人物：脸 = 定妆参考；服装 = 锁定版本（林晚 白 T+米色亚麻衬衫低马尾；顾深 深蓝衬衫）；无多手/畸形/变脸/多余人。
3. 动作：`action` 的主要动作做出；起止连续无突变；原节拍动作用 `notes` 映射核对，没漏关键情绪。
4. 画面：清晨冷白光对、构图与首帧接得上、无文字/水印/乱码。
5. 声音（`subtitle-only` 也按此判）：每段该有：人物说话声（现场对白+`kind:"inner"` 内心独白：画外内心声、嘴唇不动、音色是本角色）+ `kind:"narration"` 旁白（含未发生 / 未知 / 人物当前状态描述；独立旁白声线、叙述者画外、不是角色声线）+ 音效（环境底噪/动作拟音）。该有对白/内心独白/旁白没人声、或明显背景音乐／配乐 → 不判 pass（归因 prompt，回 `xl-unit-plan` 改词）；音效缺位记 warn。**内心独白还要听出和现场对白的区别**：同角色音色底子、更轻更内收、气声更多，回音／混响明显更重；对白干声无回音。听不出区别或回音偏轻记 warn。**手机消息（v4）只上字幕 `发送者：原文`、不验人声**（不要求念；也不为它写 delivery）；旧 v2/v3 单的 message 才要听到发送者本人平时音色逐字念出、干声无回音。**旁白（v3）要听到独立旁白声线逐字念出、不是任何角色声线、无回音；混成角色声线 = 不判 pass。** `native-*` 时另须验声 pass：`xl-dialogue-voice`（逐字原句/音色对/无抢话；v4 不含手机消息）/ `xl-ambient-sound`（bed/拟音对、无背景音乐/无关画外人声、不压对白或独白）。字幕由 `xl-stitch` 后烧。
6. 时长/分辨率写进 checks。

- 抽 3–5 张关键帧（起点/中段/结尾）到 `data/xl/ch{N}/seg{SS}/review/u{K}_*.jpg`，在 `review.md` 写结论+逐项 pass/fail。
- **归因**：reject 时在 `review.md` 与 `checks[].detail` 写 `归因: prompt | frame | model`+依据。`prompt` → 回 `xl-unit-plan` 改词；`frame` → `xl-firstframe`；`model`/其他 → 同档重试。口径见 `_shared/workorder.md`。
- pass 保留 `clips[].path`；reject 的旧 clip 改名 `u{K}.v{attempt}.mp4` 留证。

## 硬规则
- 硬项全过才 pass；有疑点 = reject 写原因，不放行。
- 同一条 reject 后 `attemptCount>=3` → `stage="blocked"`、`next=[]`、写 `blockedReason`（已花多少、卡在哪）。
- 详细打分表见 `references/review-checklist.md`
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-clip-review --next <pass: xl-stitch 或 xl-clip-bridge | reject: 归因 owner>`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；为空才用默认 next。

压缩前全文见 `references/full-original.md`（细节以此为准）。
