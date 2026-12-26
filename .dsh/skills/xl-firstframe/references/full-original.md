---
name: xl-firstframe
description: 给5秒单元做首帧，锁脸和服装。
version: 4
---

# xl-firstframe

> 只做一件事：给每个 5 秒单元做一张能起的首帧，锁脸、锁服装、接住下一段。

## 接口卡
- **读**：`workorder.units[]`（shot / camera / action / prompt）、`workorder.bridges[]`（可选，`tail_to_firstframe` 交接）、`assets/role/` 定妆图、`assets/manifest.json`、上一段尾帧（可选）
- **写**：`assets/keyframes/ch{N}/seg{SS}/u{K}_f.png`；`frames[]` 追加；`units[K].framePath`、`status="frame_ready"`；`stage="frames"`；`next=["xl-video-gate"]`
- **不做**：不生成视频、不烧字幕、不改 `units[].action` / `prompt`（归 `xl-unit-plan`；退回重做时只写 `notes`）。

## 步骤
1. 读工作单与 `assets/manifest.json`，为每个 unit 找出场人物的**正确服装版**定妆图。ch7 片段 02 用：林晚通勤 → `assets/role/林晚_全身_采风.png`（白 T + 米色亚麻衬衫，低马尾）；顾深通勤 → `assets/role/顾深_全身_夜间办公.png`（深蓝衬衫，文件名沿用旧名）。
2. 首帧用**参考图生图**（默认 `opendesign:nano-banana-3-lite`，1K，16:9，$0.001/张；锁不住脸再报备换 `opendesign:seedream-5.0-flash` $0.018/张）。每张首帧把该 unit 出现的所有角色定妆图作为参考图输入；必要时加同一场景的上一张首帧 / 上一段尾帧保机位和光色。**不要文生图裸写**。
2b. **接缝交接**：若 `bridges[]` 里到本 unit 的边界是 `method:"continuous-handoff"` / `handoff:"tail_to_firstframe"`，**不要调生图模型**：等上一条 clip 通过后，从它的 `clips[].path` 抽最后一帧存 `assets/keyframes/ch{N}/seg{SS}/u{K}_f.png`；`frames[]` 记 `{unit,path,model:"tail_from_clip",costUsd:0,sourceClip,status:"accepted"}`，`units[K].framePath` 指该图、`status="frame_ready"`。生成顺序按 `bridges.md` 串行；上一条重做后要重抽尾帧重做本 unit。
3. 提示词写：画风 / 场景 / 时间 / 光；每个出镜角色的姓名、年龄、外形、**服装逐字写**、位置朝向；`shot` 的景别与构图；该 unit **起点一瞬**的状态（手里拿什么、看哪、表情）；「画面无文字、无字幕、无水印」。u2 要写「顾深背对镜头、头也不回、深蓝衬衫、端着美式站在两步外」。
4. 生成：用同章的**章节画布**（先读 `data/xl/ch{N}/canvas.json` 的 `openTvProjectId / openTvCanvasId`；**不再为每个片段新建 project / canvas**）。机械操作交 `xl-canvas-*`：读画布 → 建 / 改首帧节点 `s{SS}-frame-u{K}`（参考图 `ref-{key}` 全章共用、连 `targetHandle:"ref_image"`）→ 跑 → 取图。生成后看图：脸对、衣服对、位置朝向对、光色对、没有字 → 接受并存到 `assets/keyframes/ch{N}/seg{SS}/u{K}_f.png`。旧版改名 `u1_f.v1.png` 保留。
5. 记 `frames[]` 一条（unit/path/model/costUsd/jobId/status=accepted）与 `attempts[]`（kind=frame）；`costUsd += 0.001`；unit.framePath + `status="frame_ready"`。
6. 全部 unit 完成 → `stage="frames"`、`next=["xl-video-gate"]`。

## 硬规则
- 一 unit 一图；人物、服装、场景与上一 unit 连续。
- 一章一张章节画布；首帧节点 id `s{SS}-frame-u{K}`，在这张画布加节点，不新建分段项目、不覆盖旧段节点（ch10_seg01 及种子段已建 `frame-u{K}` 保留）。
- 每张首帧最多重做 2 次（每次记 attempts）；失败 → blocked 报告。
- 画面不能含文字 / 字幕 / 招牌 / 杯套字；文字后期。
- 每张图必须写明用了哪几张参考图（文件路径）与模型。
- 路由：`route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-firstframe --next xl-video-gate`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才照上面的默认 next 写。
- OpenTV 参数 / 提示词要点 / HTTP 兜底见 `references/firstframe-sop.md`；节点、连线、跑、轮询的机械步骤走 `xl-canvas-*`。
