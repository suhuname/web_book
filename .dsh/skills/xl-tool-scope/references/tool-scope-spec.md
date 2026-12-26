# xl-tool-scope 规格（参考）

## 预设真源
`.dsh/xl-video-preset/`（`@local/dsh-xl-video-preset` 配置文件 bundle，`plugin_manager install_bundle` 安装后 profile 里有 `preset-xl-video`）。
- `cordis.patch.yml` → `preset-xl-video` 的 `plugins`：persona / agent-instructions / time-context / tool-pwsh / tool-fs / tool-fs-search / tool-jobs / tool-todo / skill-filesystem / tool-skill / compaction / tool-subagent / tool-registry-native(allow)。
- `tool-registry-native.allow` 是**唯一工具白名单**（标准预设的 host 工具被它挡掉，包括全部 MCP）。
- `skill-filesystem.includeDefaultRoots:false` + `customSkillDirs:[.dsh/video-skills]` + `tool-skill.excludedSkills:[office]` → 只看到影视线技能。
- `compaction-basic`: `thresholdRatio 0.09`（1M 窗口 → 90k 触发）`headroomTokens 8000` `maxTokens 8000` `retainTokens 12000` auto:true；`tool-result-pruner`: thresholdChars 4000 / head 1800 / tail 600。
- `tool-subagent`: provider spawn、toolName subagent、maxDepth 1（只有干净 subagent，无 fork / workflow / list_subagent_models）。

## 白名单（与 preset 同步，脚本读 preset 不硬抄）
I/O：read write edit apply_patch glob grep read_image
Shell：pwsh（非 Windows 用 bash，二选一）
作业：job_output job_list job_kill
技能/计划：skill todo_write subagent
memory：memory_search memory_add memory_context memory_reload
OpenTV（23）：get_canvas get_node add_node update_node delete_node connect_nodes disconnect_nodes
batch_build_workflow run_node run_workflow get_job list_jobs cancel_job list_models list_assets
import_asset inspect_media validate_canvas create_project create_canvas doctor list_projects list_canvases

## 技能目录
`.dsh/video-skills/` = `.dsh/skills/xl-*` 去掉三类（`xl-write-*` 9、`xl-web-*` 7、`xl-old-*` 5）后的全部目录 junction；
`node .dsh/xl-video-preset/sync-video-skills.mjs` 每次新增 xl 技能自动补链（不复制）。当前期望 34 个（18 film + 8 canvas + 2 meta + 6 上下文）。
`office` 由 host 的 `dsh-skill-office` 注入，用 `excludedSkills: [office]` 挡掉。

## check-scope.mjs
```
node .dsh/skills/xl-tool-scope/scripts/check-scope.mjs [--session <id|current>]
```
无 --session：静态检查（allow 数量 / video-skills 数量 / AGENTS.md 字符）。
有 --session：读 `~/.dsh/sessions/*/session-*/session.v*.jsonl.zstd`：
- 首行 `session.agentPreset` → preset
- 首条 `request/header.data.header.tools[].name` → toolsCount / unlistedTools（不在 allow 的真实工具）/ missingAllowed（允许但平台没有，如 bash 在 Windows）
- 首条 `assistant/message.usage` 的 input+cacheRead+cacheWrite → `firstStepContext`（=首轮上下文大小）
- system/message + 首条 assistant 之前 user/message 的字符，按 `workspace instructions` / `<available_skills>` / other 归类 → instructionChars / skillCatalogChars
- `<available_skills>` 里的技能名 → skills[]，应与 video-skills 白名单一致

验收：`ok === true`（preset=xl-video、unlistedTools=0、技能都是 video-skills 成员）。
