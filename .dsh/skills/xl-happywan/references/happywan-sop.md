# HappyWan Lite 480P 提交 SOP（OpenTV 本地 HTTP，2026-12-25 实测）

> 2026-12-25：画布机械步骤（建 / 改节点、连线、跑、轮询）统一走 `xl-canvas-*`（`xl-canvas-edit` → `xl-canvas-wire` → `xl-canvas-run`）。本文件保留模型参数、节点数据与 HTTP 兜底实测。

## 能力边界（实测模型表）

- id：`opendesign:happywan-lite`，providerId：`opendesign-account`
- 价格：**$0.0019/秒** → 5 秒 = **$0.0095**/条
- 支持模式：`text-to-video`、`image-to-video`；**仅 480p**；**仅 5 秒**；画幅 16:9 / 9:16 / 1:1；**最多 1 张输入图**；无首尾帧、无多图参考
- 默认 `subtitle-only`：不传 `generateAudio`，但提示词已按新规写人物说话声（对白 + 内心独白）+ 音效、无背景音乐（归 prompts / unit-plan）；原带音轨保留。v4 手机消息与 v5 旁白只上字幕、不写进 prompt、不念（旧 v3/v4 单的旁白仍念）。要走 `native-*` 独立设计 / 验声才用 `xl-dialogue-voice` / `xl-ambient-sound`，不要在本技能里临场加台词或声景。

## 节点数据（固定）

```json
{
  "id": "s02-video-u1", "type": "video",
  "data": {
    "label": "ch10_seg02 u1 · HappyWan Lite",
    "nodeType": "video", "status": "idle",
    "prompt": "<units[0].prompt>",
    "negativePrompt": "<units[0].negativePrompt>",
    "model": "opendesign:happywan-lite", "providerId": "opendesign-account",
    "mode": "image-to-video", "resolution": "480p", "durationSec": 5, "aspectRatio": "16:9"
  }
}
```

连线：首帧图片节点 `s{SS}-frame-u1`（首帧生成后的那个 image 节点）→ `s{SS}-video-u1`，**`targetHandle:"first_frame"`**。
- `subtitle-only`：`data.generateAudio` 不传（保持默认）。
- `native-dialogue` / `native-soundscape` / `native-audio`：有该音频的 unit `data.generateAudio=true`（与 `workorder.units[k].generateAudio` 一致），前提是 `xl-dialogue-voice`（对白）/ `xl-ambient-sound`（环境音）的闸已 pass；同 unit 两个音频技能共用同一次生成，不要提交两次。OpenTV descriptor 仍为 false 时写 blocked，不提交。官方支持证据与已知断点见 `.dsh/skills/xl-dialogue-voice/references/voice-spec.md`。

## 提交与轮询

```text
POST /api/projects/{pid}/canvases/{cid}/nodes/s02-video-u1/run   body {}
  → 202；响应里拿 jobId（没有就 GET canvas 看 node.data.lastJobId）
GET  /api/jobs/{jobId}?projectId={pid}
  → job.status: completed | failed | cancelled
GET  /api/projects/{pid}/canvases/{cid}
  → node.data.outputAssets[0].relativePath（多为 assets/videos/video-u1-1-xxxx.mp4）
```

复制成片到项目：`assets/renders/ch7/seg02/raw/u1.mp4`。

**坑**：MCP `opentv_run_node` / `run_workflow` 实测会 canvas revision conflict；走 HTTP 单节点 run + 轮询，别传 `expectedRevision`。

**一章一画布（2026-12-25 起）**：`projectId` / `canvasId` 只认 `data/xl/ch{N}/canvas.json` 的章节画布；同一章所有段共用这一张，**不再按片段新建项目 / 画布**。节点 id `s{SS}-video-u{K}`（ch10_seg01 与合并的种子段旧脚本建的 `video-u{K}` 保留），参考图 `ref-{key}` 全章共用。四张章节画布：七 `proj-e9b3000a`、八 `proj-456ac12a`、九 `proj-be9c3c20`、十 `proj-2532c180`（旧 ch7–ch9 分段项目与 `proj-722ea1b9` 已删，备份 `temp/xl-canvas-migration-20261225/backup/`）。

## 记录字段

`attempts[] += {id, kind:"clip", unit:"u1", attempt:<n>, model:"opendesign:happywan-lite", jobId, taskId?, status:"success", costUsd:0.0095, startedAt, finishedAt, durationMs}`
`clips[] += {unit:"u1", path:"assets/renders/ch7/seg02/raw/u1.mp4", width:854, height:480, durationSec:<ffprobe>, costUsd:0.0095, jobId, status:"generated"}`
`units[K].clipPath=...`、`status="generated"`、`attemptCount += 1`、`workorder.costUsd += 0.0095`

## 失败处理

- 任务 failed / cancelled：attempt 记 `failed`，`reason` 写错误消息（截断），`costUsd` 按实际退费/扣费记。
- 同一条 `attemptCount < 3`（首次 + 最多 2 次重试）才允许再跑；每次重跑前重过 `xl-video-gate`。
- 达 3 次仍不成功：`stage="blocked"`、`next=[]`、`blockedReason` 写清原因 + 已花费用 + 等用户决定。
- 余额：`opentv status` → `data.account.balanceUsd`；开跑前后各记一次，用差额复核模型 cost。
