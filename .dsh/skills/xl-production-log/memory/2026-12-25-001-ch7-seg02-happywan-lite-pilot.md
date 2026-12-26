# 2026-12-25-001：ch7 片段 02 HappyWan Lite 480P 试点（首个 xl-* 全链）

## 需求
- 按《星落之城影视化技能拆分计划》落 10 个 `xl-*` 小技能 + 工作单总线，并用 ch7 片段 02 跑 3×5 秒的真实试点。

## 结果（证据：data/workorders/ch7_seg02.json）
- 3 条 HappyWan Lite `image-to-video` / 480P / 5 秒：854×480，5.042s，24fps，h264+aac。
- 成片：`assets/renders/ch7/ch7_seg02_15s.mp4` — 15.000s / 854×480 / 24fps / h264+aac，ASS 烧录 2 条字幕（u1 2.80–4.80s；u2 5.40–9.80s；u3 无字幕）。
- 实际花费 **$0.042**：首帧 4×$0.001（u2 首帧重做 1 次）+ 视频 4×$0.0095（u2 重试 1 次）；`opentv status` 余额 28.8905 → 28.8485，差 $0.042 一致。
- 首帧：`opendesign:nano-banana-3-lite` 1K，1344×756（16:9），$0.001/张、约 50–135s/张。
- 视频：`opendesign:happywan-lite` 约 168–192s/条；OpenTV 项目 `proj-e9b3000a` / canvas-1。
- 重试：u2 v1 中顾深开口时把头转向左后看、露侧脸（约 0–2.5s），违反「头也没回」→ reject；重做首帧 + 强化 prompt 后 v2 pass（总尝试 2/3，重试 1/2）。

## 可复用经验 / 坑
1. **「头也不回」要写死成背面约束**：v1 prompt 只写「头也不回」模型仍会转头开口；v2 改成「后脑勺始终正对镜头、头一动不动、绝不扭头也不露侧脸」，negative 加「转头、回头、侧脸、正脸、面对面」，并且首帧重生成（严格正背面）才过。
2. **字幕按实际开口时间对齐**：u1 视频里 0–2.8s 是低头犹豫，约 3.0s 才开口；ASS 不能按 3 秒节拍从 0.4s 就上字。改到 2.80–4.80s。ASS 用两位厘秒。
3. **OpenTV 走本机 HTTP**：`POST /api/projects/:pid/canvases/:cid/nodes/:nid/run` body `{}` → 202 jobId → 轮询 `GET /api/jobs/:jid?projectId=:pid`；MCP run_node 有 revision conflict 历史坑。canvas 更新走 PUT 带 `expectedRevision`。
4. **首帧参考连线**：ref 图 → image 节点 `targetHandle="ref_image"`；首帧 image 节点 → video 节点 `targetHandle="first_frame"`。HappyWan Lite 最多 1 张图。
5. **成本以余额差复核**：模型 take 的 `costUsd` 与 attempts 汇总一致；每次开跑前后 `opentv status` 记 `account.balanceUsd`。
6. **预算口径**：`budgetUsd=0.0315` 是计划（3 首帧+3 视频）；`hardCapUsd=0.06` 才含同档重试。重试会超 planned 但不算违铁律；建议 gate 文案明确（待 xl-verify-evolve 提案）。

## 待办
- `xl-verify-evolve` 全链验证并存 case；按实测偏差提 gate 预算文案 + HappyWan「不转头」checklist 提案。
- 试点通过后再批量 ch6 13–19、ch7 其余段；批量前重新报预算、经用户确认。
