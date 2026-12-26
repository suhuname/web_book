---
name: xl-storyboard-beats
description: 章节正文拆成15秒分镜总表。
version: 8
---

# xl-storyboard-beats

> 只做一件事：把本章正文拆成 15 秒片段总表 + 本章视觉基调。

## 接口卡
- **读**：`data/chapters/ch{N}.json`、`data/outline.md`、`data/workorders/ch{N}_seg{SS}.json`（chapter/segment）
- **写**：`data/xl/ch{N}/seg{SS}/beats.md`；`workorder.source.beatsFile`、`stage="beats"`、`next=["xl-storyboard-prompts"]`、`updatedAt`
- **不做**：不改正文；不写 15 秒提示词/5 秒单元；不做首帧。

## 步骤
1. 读工作单与章节 JSON，确认 `chapter`/`segment`；只读 `outline.md` 本章定位。
2. 粒度范本看 `data/storyboard_ch1.md`；若 `data/storyboard_ch{N}.md` 已存在，只读复用对应片段（已验收），抽成 `beats.md`，不要重写。
3. `beats.md` 须含：片段号/名/时间码（`(seg-1)*15 → seg*15`）、场景·时间·人物·服装版本（写 `assets/role/` 实际文件）、剧情节点一句、五个3秒节拍（`0-3秒`…`12-15秒`，每节拍有景别/机位+具体动作+情绪）、台词原文与归属（对白 / 内心独白 / 旁白 / 消息）、字幕文案、本章视觉基调、参考图映射。
4. 更新工作单：`source.chapterFile`、`source.beatsFile`、`stage="beats"`、`next=["xl-storyboard-prompts"]`、`updatedAt`。
5. 完成判定：五节拍齐全、总时长 15 秒、台词与正文逐字一致、服装版本与定妆图能对上。

## 硬规则
- 对白逐字照正文，不改写、不串人；`---` 是转场点。**v3（2026-12-26，新段起）：非对白叙事先过归属四问（`_shared/workorder.md`「旁白 vs 内心独白」）。只有「人物心里的话 / 念头」且此刻已知的 → 第一人称内心独白 `林晚·内心独白`（字幕 `（…）`，画外音）；未发生 / 预知 / 角色不知道 / 不在场，以及人物当前状态（神态、生理反应、动作）的客观描述 → 旁白 `旁白`（第三人称，字幕 `【…】`，**v5 只上字幕、不念，不写进提示词**）。不得把全知旁白或状态描写硬改成「我……」的内心独白。** 手机消息标发送者（`X·消息`），字幕文案写 `X：原文`；**v4 只上字幕、不念**。旧 v3/v4 单的旁白仍按旧规画外念出。
- 15秒=5个3秒节拍；一个节拍一个主动作；段尾落在钩子或情绪转折。
- 新流程产物只写 `data/xl/`；`data/storyboard_ch*.md` 只读。
- 拿不准的写进 `beats.md` 末尾「存疑」，不脑补。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-storyboard-beats --next xl-storyboard-prompts`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；空时用默认 next。
- 细规范见 `references/beats-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
