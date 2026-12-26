# xl 小技能组合规范（xl-skill-compose）

## 1. route 与 compose.md

- `workorder.route`：从当前状态起的**剩余有序技能队列**，只放已登记的 active `xl-*` 名。允许同一技能出现多次（设计 → 验声 / 计划 → 验收）。
- `workorder.next`：`route` 非空时只放队首 `[route[0]]`；为空时 `[]`。
- `source.composeFile = "data/xl/ch{N}/seg{SS}/compose.md"`。
- 本技能只写 `route` / `next` / `source.composeFile` / `updatedAt` / `compose.md`；**不写** `stage`、`checks`、`costUsd`、prompt、params 等业务字段。
- 一次只加载 `next[0]` 那个技能。
- 还没有工作单的纯咨询：直接在回复里给组合顺序，不硬造工作单 / 文件。

### 1b. 谁推进、谁重排（唯一真源）

- **其他技能只推进队首，不重写整条 route**：做完自己那步后调用
  `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done <本技能> --next <本技能的默认下一步>`
  - 正常（`--next` 第一项 == 剩余队首）：只弹掉队首；队列其余不动。
  - 偏离（`--next` 第一项 != 剩余队首，如 reject、回炉改词）：`route` 改成 `--next`，后续交 compose 再算。
  - 阻塞：`--stop "<原因>"` → `route=[]`、`next=[]`、`stage="blocked"`、`blockedReason=<原因>`。
  - `route` 为空或没有 `route` 字段的旧工作单：脚本不动文件，技能照旧写默认 `next`。
- **本技能负责重排**：目标变了 / reject / blocked 解除 / 要插可选分支 / 用户改主意 → 重读现状后重写整个 `route`；每步之后也欢迎重跑本技能校正。
- 不变量：`route` 非空 ⇒ `next == [route[0]]`；`route` 为空 ⇒ `next == []`。

`compose.md` 模板：

```markdown
# ch{N}_seg{SS} 组合路线
- 目标：新段 / 继续 / 单条重做 / 只换字幕 / 加音频或接缝 / 解除阻塞
- 当前：stage=…；next=…；blockedReason=…
- route：[xl-…, xl-…]
- 跳过 / 不加：…（原因）
- 交接条件：…
```

## 2. 基础链

新段（默认字幕档；**prompts / unit-plan 的提示词照样写「人物说话声（对白 + 内心独白）+ 音效」、不写背景音乐；`subtitle-only` 不设 `generateAudio`；v4 手机消息只上字幕「发送者：原文」、不念、不写进 prompt；v5 旁白也只上字幕、不念、不写进 prompt**）：
`xl-storyboard-beats → xl-storyboard-prompts → xl-unit-plan → xl-firstframe → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`

从断点继续：按 `stage` / `next` / `checks` 判断，已完成且未改的步骤不重排；`next` 合法就从它接。`stage` 缺前置产物 → 回负责该产物的技能。

只重做单条 5 秒（recipe `redo-single-5s-unit.md`）：`xl-firstframe → xl-video-gate → xl-happywan → [音频验声] → xl-clip-review → [xl-clip-bridge] → xl-stitch → xl-production-log → xl-verify-evolve`，只动该 unit；若它被 `bridges[].handoff="tail_to_firstframe"` 接住，下一条也要重抽尾帧重做。

只换字幕（recipe `resubtitle-only.md`）：`xl-stitch → xl-production-log → xl-verify-evolve`，不调用 firstframe / happywan / clip-review。

新增竖屏（recipe `new-vertical-task.md`）：同新段基础链，新建独立 workorder，`aspectRatio="9:16"`，不新增技能。

## 3. 可选分支（只按任务加）

| 需要 | 插哪些 / 次数 | 位置 / 约束 |
|---|---|---|
| 走 `native-*` 的人物原声（含内心独白） | `xl-dialogue-voice`（设计 + 验声两次） | 只在要 native 开关 / 独立验声时加：设计在 `unit-plan` 后、`firstframe` 前；验声在 `happywan` 后、`clip-review` 前。默认 `subtitle-only` 已在 prompt 写声音，不排；v5 旁白只上字幕、不排本技能（旧 v3/v4 单的旁白仍按旧规） |
| 走 `native-*` 的环境音 / 拟音设计 | `xl-ambient-sound`（设计 + 验声两次） | 同上；与对白同时 → `audioPolicy="native-audio"`，两个技能共用 `generateAudio=true`、一次生成；只环境 → `native-soundscape`。默认 prompt 写音效，不排 |
| 更自然的 5 秒接缝 | `xl-clip-bridge`（计划 + 验收两次） | 计划在有音频设计后、`firstframe` 前；验收在 `clip-review` 后、`stitch` 前。`continuous-handoff` 要按 `bridges.md` 串行：上一 clip 过检才抽尾帧当前首帧 |
| 验产出 / 追偏差 | `xl-verify-evolve` | 横向按需插；新段 / 重做链尾仍可带上最终验证 |

默认不加可选技能：`subtitle-only` 基础链也已经**在 prompt 写人物说话声 + 音效**（无背景音乐）；音频两个技能只服务 `native-*` 独立设计 / 验声，接缝按需才加。

## 4. 典型队列

- 新段 + 对白 + 环境音 + 接缝（三个可选都开）：
  `xl-storyboard-beats → xl-storyboard-prompts → xl-unit-plan → xl-dialogue-voice → xl-ambient-sound → xl-clip-bridge → xl-firstframe → xl-video-gate → xl-happywan → xl-dialogue-voice → xl-ambient-sound → xl-clip-review → xl-clip-bridge → xl-stitch → xl-production-log → xl-verify-evolve`
- 仅字幕：`xl-storyboard-beats → xl-storyboard-prompts → xl-unit-plan → xl-firstframe → xl-video-gate → xl-happywan → xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`
- 单条重做 + 对白原声：`xl-firstframe → xl-video-gate → xl-happywan → xl-dialogue-voice（验声）→ xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve`
- 只换字幕：`xl-stitch → xl-production-log → xl-verify-evolve`

## 5. 选择 / 阻塞规则

- 只排能带来当前目标所需产物的技能；不因为索引里有就都排。用户没说要 `native-*`，就保持 `subtitle-only`——但 prompt 仍必须写声音（人物说话声 + 音效，无背景音乐）。
- 花钱步只在 `xl-video-gate` 通过（或已在当前阶段 pass）且预算在 `hardCapUsd` 内时排；同条 `attemptCount >= 3` 不排重试。编排不授权花费。
- `blockedReason` 存在（如 OpenTV descriptor `supportsAudioOutput:false`、预算未确认、重试耗尽、缺素材）→ `route=[]`、`next=[]`，在 `compose.md` 写阻塞点和等谁；不排绕过它的技能。
- 需要从用户处确认的换模型 / 升档 / 新价格：只在路线里写「等确认」，未确认前不排花钱步。
- 路由无法判断（目标或当前状态缺关键信息）→ 不猜；在回复里列 1–2 个候选路线并问用户。
- 不把 `xl-canvas-*` 机械步骤排进主路线：它们由 firstframe / happywan 等 owner 在步骤内调用；只有用户单独要求画布操作时才作为独立任务编排。

## 6. 反例

- 全量加载：只是一句「换字幕」却排 beats / happywan / stitch 全链 → 浪费。
- 跳 gate：队列里 `xl-happywan` 前没有 `xl-video-gate` → 禁止。
- 让 compose 替别人干活：直接改 prompt / `costUsd` / `stage` / `checks` → 越界。
- 技能名自造 / 未登记、或 `next` 指向不在队首的技能 → 下游找不到；回 `AGENTS.md` 索引。
- 同一技能在需要设计+验声时只排一次，导致没有验声 → 允许两次。
- 普通技能直接覆盖 `next` 而不管 `route` → 队首与队列打架；一律用 `route-step.mjs` 或重跑 compose。
