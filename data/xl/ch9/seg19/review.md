# ch9_seg19 片段验收（xl-clip-review）

- 时间：2026-12-24T22:52:55.353Z
- 结论：**3/3 PASS** → xl-stitch
- 默认 subtitle-only（画面 + 后期字幕）；三条原始 clip 均 854×480、24fps、约 5.04s、h264+aac；成片 -an 丢弃模型音轨（2026-12-25 起静音）。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 | PASS | 沈瑶收回目光、抬眼扫向角落，冷静锋利成立。 |

### u1 — PASS
- 文件：`assets/renders/ch9/seg19/raw/u1.mp4`（854×480，5.041667s）
- 动作：沈瑶顿了顿，目光缓缓扫向会议桌角落，刚才说话的男设计师方向；她的嘴角没有一丝笑意。
- 结论：沈瑶收回目光、抬眼扫向角落，冷静锋利成立。
- 证据：`data/xl/ch9/seg19/review/u1_sheet10.jpg`、`u1_mouth25.jpg`、`u1_t0..t5.jpg`

| u2 | PASS（warn） | 沈瑶双臂交抱抬下巴反问，语气带刺；与 u1 坐姿衔接改为站姿，跨单元姿态略跳（warn）。 |

### u2 — PASS（warn）
- 文件：`assets/renders/ch9/seg19/raw/u2.mp4`（854×480，5.041667s）
- 动作：沈瑶下巴微抬，不紧不慢地开口，语气里带着一丝淡淡的讥诮：“而且，你要是真的看过 Liquid City 的作品，”
- 结论：沈瑶双臂交抱抬下巴反问，语气带刺；与 u1 坐姿衔接改为站姿，跨单元姿态略跳（warn）。
- warn：沈瑶由坐姿变站姿，跨单元姿态略跳，台词/语气不受影响
- 证据：`data/xl/ch9/seg19/review/u2_sheet10.jpg`、`u2_mouth25.jpg`、`u2_t0..t5.jpg`

| u3 | PASS | 特写里“冷蓝和银灰”段目光如刀，特写稳。 |

### u3 — PASS
- 文件：`assets/renders/ch9/seg19/raw/u3.mp4`（854×480，5.041667s）
- 动作：沈瑶的目光稳稳钉在角落，一字一句地说出答案：“就应该知道它的主色调是冷蓝和银灰。”
- 结论：特写里“冷蓝和银灰”段目光如刀，特写稳。
- 证据：`data/xl/ch9/seg19/review/u3_sheet10.jpg`、`u3_mouth25.jpg`、`u3_t0..t5.jpg`

## 备注

- 音轨为模型自带 AAC（subtitle-only 不要求原声，未逐句听校；成片 -an 丢弃）。
- 字幕 / 对白逐字来自章节正文；声线短语仅 prompt 软约束。
