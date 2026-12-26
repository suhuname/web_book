# ch8_seg10 片段验收（xl-clip-review）

- 时间：2026-12-24T20:20:11.351Z
- 结论：**3/3 PASS** → xl-stitch
- 默认 subtitle-only（画面 + 后期字幕）；三条均 854×480、24fps、约 5.04s、h264+aac。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 | PASS | 林晚盯着屏幕眉头越皱越紧，情绪沉重；屏幕微光连续。 |

### u1 — PASS
- 文件：`assets/renders/ch8/seg10/raw/u1.mp4`（854×480，5.041667s）
- 动作：她继续读文章，眉头越皱越紧，眼神越来越沉。
- 结论：林晚盯着屏幕眉头越皱越紧，情绪沉重；屏幕微光连续。
- 证据：`data/xl/ch8/seg10/review/u1_sheet10.jpg`、`u1_mouth25.jpg`、`u1_t0..t5.jpg`

| u2 | PASS | 她读到关键句时瞳孔微缩、手指收紧，紧张与愤怒的层次到位。 |

### u2 — PASS
- 文件：`assets/renders/ch8/seg10/raw/u2.mp4`（854×480，5.041667s）
- 动作：文章下一句映入眼帘，她盯着屏幕，瞳孔微微收紧。
- 结论：她读到关键句时瞳孔微缩、手指收紧，紧张与愤怒的层次到位。
- 证据：`data/xl/ch8/seg10/review/u2_sheet10.jpg`、`u2_mouth25.jpg`、`u2_t0..t5.jpg`

| u3 | PASS | 她缓缓靠回椅背，抬手按住太阳穴，混乱疲惫的神态准确；与首帧一致。 |

### u3 — PASS
- 文件：`assets/renders/ch8/seg10/raw/u3.mp4`（854×480，5.041667s）
- 动作：她向后靠在椅背上一点，盯着屏幕，脑子里一片混乱。
- 结论：她缓缓靠回椅背，抬手按住太阳穴，混乱疲惫的神态准确；与首帧一致。
- 证据：`data/xl/ch8/seg10/review/u3_sheet10.jpg`、`u3_mouth25.jpg`、`u3_t0..t5.jpg`

## 备注

- 音轨为模型自带 AAC（subtitle-only 不要求原声，未逐句听校）。
- 字幕 / 对白逐字来自章节正文；声线短语仅 prompt 软约束。
