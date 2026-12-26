---
name: xl-tool-scope
description: 切换到视频任务的最小工具指令范围。
version: 1
---

# xl-tool-scope

> 只管「这一轮看到哪些工具 / 指令 / 技能」：视频任务用 `xl-video` 预设；标准预设保持原样。

## 接口卡
- **读**：`.dsh/xl-video-preset/cordis.patch.yml`（allow 白名单唯一真源）、`.dsh/video-skills/` 外链、`AGENTS.md`、DSH 会话日志首条 `request/header` + 首轮消息
- **写**：无（只读检查）；`--json` 输出一行报告
- **不做**：不改 profile、不改预设、不动标准预设、不改业务规则

## 步骤
1. **开新会话时在界面选 agent 预设 `xl-video`**（新建会话 → 预设选择器；想改默认去 General settings，别改标准预设）。
   老会话继续用 standard 也可以，但省不了固定前缀。
2. 确认范围：`node .dsh/skills/xl-tool-scope/scripts/check-scope.mjs [--session <id|current>]`
   - 输出：`allowCount / videoSkillsCount / unlistedTools[] / missingAllowed[] / preset / toolsCount / instructionChars / skillCatalog`。
   - `--session` 默认 `$DSH_SESSION_ID`；不传则只做静态检查。
3. 验收线：`preset=session.agentPreset === 'xl-video'`、`unlistedTools.length === 0`、技能目录 ⊆ `.dsh/video-skills` 白名单、AGENTS.md ≤5,000 字符。
4. 要加 / 减工具或技能：改 `.dsh/xl-video-preset/cordis.patch.yml` 的 `allow` + `node .dsh/xl-video-preset/sync-video-skills.mjs`；重装 `plugin_manager install_bundle` 同目录；**新会话**才生效。

## 硬规则
- 白名单只保留：I/O（read/write/edit/apply_patch/glob/grep/read_image）、shell（pwsh）、作业（job_*）、skill / todo_write、subagent、memory 4 个、OpenTV 读/改/跑/素材/预检常用工具。
- 不开 scrapling / windows-mcp / mijia / pricelab / model-video / gequhai / impeccable / web / cua / workflow / schedule / goal。
- 技能目录只留影视线（film + canvas + 2 维护 + 6 上下文），写书 / 主站 / 旧版三类外链不进。
- xl-video 已配 DSH 原生 compaction（阈值 90k、保留 12k、结果修剪 4000 字符）作兜底；检查口径见 `references/tool-scope-spec.md`。
