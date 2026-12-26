# AGENTS.md — 星落之城 · 写作与出片工作区

> **常驻入口（≤5,000 字符，2026-12-26 token 优化分家）**。细则按需读，不要整包回灌。

**影视化新任务（xl-video 预设）第 0 步**：
单件 `node .dsh/skills/xl-context-pack/scripts/build-pack.mjs --workorder <id> --stage <stage>`；多件同批 `--workorders a,b,c`、`--chapter 14 --from 07 --count 5` 或 `--chapter 14 --pending 5`。只读 `temp/xl-context/<id|ch14_seg07-11>/<stage>.md`，按包里的 next 加载 1 个阶段技能。
`node .dsh/skills/xl-flow-run/scripts/flow.mjs run --workorders a,b,c --stage <阶段>`（同一组选择器；单件 `--workorder <id>`）；`flow status --qc --chapter 14 --from 07 --count 5` 看逐单 next + 一张 QC 表。
常规：`gate → videos →` **`flow finish`**（同选择器）一条命令串 `subtitles → audio-qc → report → 视觉判决 → stitch → verify → finalize`。`finish` 回 `pending` 时只 `read_image` 看 `pendingItems[].sheet`（每 unit 1 张 4 帧），再一次 `--verdicts '{"ch14_seg12/u1":"pass"}'`（或硬失败码@1-4）提交；`done:true` 即终点——直接按回执答复，不再补记/改措辞/补经验/重验；`blockers[]` 带 action；`locked`/`stateChangedByOther`/`stop:true` 停手。模型只判 4 类硬失败（`.dsh/skills/xl-flow-run/references/acceptance-rubric.json`），其余不拒绝。`reject --unit --reason-code` 只回退该 unit 同档重试；`migrate-v5 --dry-run` 转旧 v3 单。每阶段回执自带 budget。

## 影视化价格铁律（2026-12-25 起）
- 视频默认且只用最低价档：**HappyWan Lite（`opendesign:happywan-lite`）480P，5 秒/条**。
- `$0.0019/秒` → 一条 5 秒 `$0.0095` → 15 秒 = 3 条 = **`$0.0285`**（不含首帧、重试）；ch7 全章 18 段约 `$0.51`。
- **不静默升级**：H3 / 768P / 2K / 官方 MiniMax / 其他模型，先报预算并等用户确认。
- 同一条最多重试 **2 次**（总尝试 ≤3）；失败停手报告，不硬刷。
- HappyWan Lite 边界：只支持 text-to-video / image-to-video；480P；5 秒；最多 1 张图；无多图参考。本机 OpenTV descriptor 仍报 `supportsAudioOutput:false` 且无 `generateAudio` 参数，但 ch9 raw 105/105 都自带 AAC 音轨。2026-12-25 晚起新段仍用 `audioPolicy="subtitle-only"`（不设 `generateAudio`），**提示词必须写声音**（见下）；`xl-dialogue-voice` / `xl-ambient-sound` 只在要走 `native-*` 独立设计 / 验声时加载（未过闸不花钱）；相邻 5 秒接缝交 `xl-clip-bridge`。
- **旁白 vs 内心独白（用户 2026-12-26 v3 定，新段起；旧段不回改）**：**内心独白只写该角色此刻知道 / 已经知道 / 正在发生 / 已经发生的事**（当前感知、回忆、当下情绪、猜测、愿望），**且只能是人物心里的话 / 念头**，用该角色自己的固定声线画外念（第一人称「我……」、嘴唇闭合不对口型）；**人物当前状态 / 神态 / 生理反应 / 动作的描述 → 也是旁白**（如「我的眼眶红了，声音颤抖得厉害。」，即使写成第一人称、角色本人知道也算旁白）。**未发生的事、预知 / 剧透、角色不知道或不在场的事 → 写 `kind:"narration"` 旁白**（speaker=`旁白`、第三人称、字幕 `【…】`；**v5 起只上字幕、不念，不写进 prompt，旁白不进 delivery / voiceCast / 验声**；旧 v3/v4 单仍按旧规独立「旁白声线」画外念出），不得硬改成「我」的内心独白。四问（是心里的话吗？谁的视角？此刻知道吗？已发生还是全知？）见 `.dsh/skills/_shared/workorder.md`「旁白 vs 内心独白」。旁白字幕 `【…】`、内心独白字幕 `（…）`、对白与消息不加括号。**声音 = 人物说话声（现场对白 + 内心独白）+ 音效**（手机消息 v4、旁白 v5 只上字幕、不念）；不写背景音乐／配乐／BGM，`negativePrompt` 加「背景音乐、配乐、BGM」，不压「回音／混响／回声」（旧 v3/v4 单的 negative 不压「旁白」）。**内心独白声线**：固定声线短语后接 `data/xl/voice-cast.md` 的「内心独白声线」原句——同一个人的音色底子，更轻、更内收、气声更多、更慢更小，**回音／混响明显更重**；现场对白干声无回音；回音属人物声线描述，不是环境音效。**不另配乐、不叠 BGM，也绝不能 `-an` 丢掉 HappyWan 原带音轨**（`-c:a aac -b:a 128k -ar 48000 -ac 2`；clip 有音轨而成片没音轨 = fail）。
- **字幕括号 + 手机消息/旁白只上字幕（用户 2026-12-26 v4/v5 定，新段起；旧段不回改）**：内心独白字幕用全角圆括号（`（我……）`），旁白字幕用全角方头括号 `【…】` 区分；对白与手机消息不加括号。括号只进 `subtitle` / `subtitleTimings[].text` / ASS，不进 `dialogues[].text` 与 prompt 引号原文。角色手机消息（`kind:"message"`，`speaker` = 发送者本人名，`text` = 原文）**不念，只上字幕，字幕前加发送者名**：`顾深：到了说一声。`（全角冒号；`subtitle` 带前缀，`subtitleTimings` 消息条 `kind:"message", sender, text=原文, displayText="顾深：原文"`，可沿用 ch11 消息卡样式 `style:"Message"`、名字加粗）。15 秒提示词不写「手机消息语音 / 本人念出 / 画外音」，也不写消息原文；画面只拍手机亮屏、不要屏幕可读文字；消息不进 delivery / 不验声。新工作单默认 `params.subtitleConvention="v5"`（xl-workorder-init 写入；v5 = v4 的括号 + 手机消息只字幕 + 内心独白归属规则，**旁白也改为只上字幕、不念**）。**旁白也只上字幕（用户 2026-12-26 v5 定，新单起；旧 v3/v4 单不回改）**：`kind:"narration"` 不念——15 秒 / 5 秒 prompt 不写旁白原文、也不写「旁白声线 / 画外旁白 / 叙述者 / 不对口型」朗读句；旁白不进 delivery / voiceCast / 验声；`【…】` 字幕仍由 `xl-stitch` 按 `subtitleTimings` 显示时段后期烧。验证器只对带标记的新单强检；旧 v2/v3/v4 单与无字段旧单按各自旧规、不回改。
- **一章一张 OpenTV 画布（用户 2026-12-25 晚决定）**：同一章所有片段（参考图 / 首帧 / 5 秒 clip / 15 秒成片）都放**同一个 OpenTV project 的同一张 canvas（章节画布）**，不再一个片段建一个 project/canvas。章节画布登记在 `data/xl/ch{N}/canvas.json`（`openTvProjectId` / `openTvCanvasId`）；新段节点 id 加段前缀 `s{SS}-frame-u{K}` / `s{SS}-video-u{K}`，参考图 `ref-{key}` 全章共用；布局按段块往下接（每段 1100 高），不覆盖旧段。**ch7–ch9 也已合并完**：第七章 `proj-e9b3000a`（130 nodes）/ 第八章 `proj-456ac12a`（181）/ 第九章 `proj-be9c3c20`（251）/ 第十章 `proj-2532c180`（8）。旧 74 个分段项目与 `proj-722ea1b9` 旧主画布已删除；离线备份 `temp/xl-canvas-migration-20261225/backup/`。现在 OpenTV 只剩 4 张章节画布 + 2 个定妆项目 + 2 个无关项目 = 8 个 project。
- 花钱前必过 `xl-video-gate`（未绿不花钱）；实际花费写工作单 `costUsd`。


## 按需文件（只读你要的那一页）

| 要什么 | 读哪个 |
|---|---|
| 55 个 xl-* 技能索引 / 分组 / 主线 | `.dsh/agents/skill-index.md` |
| 工作单总线 / 字段 / route 规则 | `.dsh/agents/workorder-bus.md` |
| 目录约定 | `.dsh/agents/directory.md` |
| 谁还管什么（写作线 / 主站线 / 旧版 / 画布线） | `.dsh/agents/who-does-what.md` |
| 验证与自我进化 | `.dsh/agents/verify-evolve.md` |
| 当前进度 / 历史 | `.dsh/agents/progress.md` |
| 上下文协议 / 预算 / 推理档 / 子代理预算 | `.dsh/agents/context-protocol.md` |

## xl-video 预设怎么开（省 token）

- 新会话在界面选 agent 预设 **xl-video**：只暴露 I/O、作业、skill/todo、OpenTV、memory 工具；
  技能目录只留影视线；自动压缩阈值已放宽到 0.45（约 472k，maxTokens 32000）避免反复失败压缩；标准预设仍可用，不破坏其他任务。
- 推理等级（deepseek-flash 可选 low / high / max，没有 medium）：规划 / 新规则 / 连续异常才 max；常规改写 high；按既定命令机械执行 low（新会话模型选择器手选）。
- 不带入：旧推理、旧工具原始输出、其他章、写作线 / 主站线、旧版规则。阶段边界一律重新打包 / 开新会话。
