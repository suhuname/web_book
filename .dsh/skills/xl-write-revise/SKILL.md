---
name: xl-write-revise
description: 按用户反馈改已有章节正文。
version: 2
---

# xl-write-revise

> 只按用户这次反馈改已有章节文字；不顺手动设定、不动没让改的地方。

## 接口卡
- **读**：用户原话、`data/chapters/ch_{N}.json` 的 `content`、`data/outline.md`、`data/writing/ch{N}_brief.md`
- **写**：`data/writing/ch{N}_revise.md`
- **不做**：不改大纲/人设（要改 → `xl-write-outline`）、不新增章节、不改分镜

## 步骤
1. 贴反馈原话，逐条列要改段落，引原文定位。
2. 只动这些段落；没让动的保持原样（diff 证明）。
3. 改后仍 ≥2000 中文字；文风仍按 `xl-write-draft/references/style.md`。
4. 存改后全文 → 交 `xl-write-check` → 过后 `xl-write-sync` 写回；改前 `xl-write-backup`。

## 硬规则
- 一次只按一条反馈改；没说的设定、伏笔、结尾钩子不许动。
- 反馈实际要改剧情/时间线 → 停，转 `xl-write-outline` 出方案给用户确认。
- 细则见 `references/revise-spec.md`。

压缩前全文见 `references/full-original.md`（细节以此为准）。
