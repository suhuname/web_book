# ch7_seg03 · 画布预检（xl-canvas-check）

- 时间：2026-12-25T02:06:28+08:00
- 项目：proj-0452ad7e / canvas-1
- canvasRevision：51d23aa1ddd59a5bcbda8e5522e5dde440115b3ba07cd70610715cab3fb0d765
- 预检节点：frame-u1 / frame-u2 / frame-u3（3 张首帧，image-to-image）

## opentv_validate_canvas 结果

- valid: true
- summary: totalNodes 3 / executableNodes 3 / totalEdges 9 / errorCount 0 / warningCount 0
- executionLevels: [["frame-u1","frame-u2","frame-u3"]]
- issues: []
- warnings: []

## 接线（回读自画布）

- ref-linwan -> frame-u1/u2/u3（targetHandle: ref_image，先连＝参考图1）
- ref-suman -> frame-u1/u2/u3（targetHandle: ref_image，后连＝参考图2）
- frame-u1 -> video-u1、frame-u2 -> video-u2、frame-u3 -> video-u3（targetHandle: first_frame）
- 参考图节点已 import：ref-linwan=assets/characters/linwan_caifeng-904ff8.png；ref-suman=assets/characters/suman_full-64df0d.png；两者 status=completed

## 模型（opentv_list_models available）

- 首帧：opendesign:nano-banana-3-lite（opendesign-account，available=true，1K，16:9，.001/张）
- 视频：opendesign:happywan-lite（opendesign-account，available=true，480p，5s，16:9，.0019/s → .0095/条）

## 视频节点预检（xl-video-gate pass 之后）

- 时间：2026-12-25T02:10:47+08:00
- 预检节点：video-u1 / video-u2 / video-u3
- canvasRevision：bfa53bbee1461a2719280bd03478ca918ded569c79f786fb00e4d82f3044664c
- valid: true；errorCount 0；warningCount 0；executionLevels: [["video-u1","video-u2","video-u3"]]
- issues: []；warnings: []
- 输入：三条首帧均 accepted（1344×756，16:9），first_frame 边就位；模型 opendesign:happywan-lite / 480p / 5s。
