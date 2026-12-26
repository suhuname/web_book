---
name: xl-clip-review
description: 验收5秒片段，判通过或重做。
version: 3
---

# xl-clip-review

> 只判这一条 5 秒片段能不能用；不修图、不剪片。

## 接口卡
- **读**：`workorder.units[K]`（prompt / action / dialogues / subtitle / framePath / clipPath / shot）、`clips[]`、`frames[]`、定妆图
- **写**：该 `clips[].status`（pass / reject）、`checks[]`（gate=`xl-clip-review`）、`attempts[].reason`；全 pass → `stage="review"`，若有 `bridges[]` 且未全 pass 则 `next=["xl-clip-bridge"]`，否则 `next=["xl-stitch"]`；有 reject → `next=["xl-firstframe"]`（只该 unit）
- **不改**：视频内容、台词、验收标准。

## 判一条（硬项全过才 pass）
1. 文件可读；`durationSec >= 5.0`（5.04 左右正常）；480p；16:9（或当前画幅）；不是黑帧/花屏。
2. 人物：脸 = 定妆参考；服装 = 锁定版本（林晚 白 T + 米色亚麻衬衫低马尾；顾深 深蓝衬衫）；没有多手 / 畸形 / 变脸 / 多余人。
3. 动作：`action` 的主要动作做出来了；起止连续无突变；原节拍的动作用 `notes` 的映射核对，没漏关键情绪。
4. 画面：清晨冷白光对、构图与首帧接得上、无文字 / 水印 / 乱码。
5. 声音：默认 `subtitle-only` 不要求原声（底噪刺耳 / 怪声记 warn）。开原声时按策略看 pass：`native-dialogue` / `native-audio` → `xl-dialogue-voice` 的验声 pass（逐字原句 / 说话人音色对 / 无抢话）；`native-soundscape` / `native-audio` → `xl-ambient-sound` 的验声 pass（该镜 bed / 拟音对、无配乐旁白、不压对白）。缺了不能判 pass。字幕由 `xl-stitch` 后烧。
6. 时长 / 分辨率写进 checks；有疑点 = reject 写原因，不放行。

## 证据与输出
- 抽 3–5 张关键帧（起点 / 中段 / 结尾）到 `data/xl/ch{N}/seg{SS}/review/u{K}_*.jpg`，在 `review.md` 写结论 + 逐项 pass/fail。
- pass 保留 `clips[].path`；reject 的旧 clip 改名 `u{K}.v{attempt}.mp4` 留证。
- 同一条 reject 后 `attemptCount>=3` → `stage="blocked"`、`next=[]`、写 `blockedReason`（已花多少、卡在哪）。
- 详细打分表见 `references/review-checklist.md`。
