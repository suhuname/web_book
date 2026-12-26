# ch9_seg27 片段验收（xl-clip-review）

- 时间：2026-12-24T22:52:55.882Z
- 结论：**3/3 PASS** → xl-stitch
- 默认 subtitle-only（画面 + 后期字幕）；三条原始 clip 均 854×480、24fps、约 5.04s、h264+aac；成片 -an 丢弃模型音轨（2026-12-25 起静音）。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 | PASS | 林晚站原地望向远处沈瑶背影，走廊纵深留白好。 |

### u1 — PASS
- 文件：`assets/renders/ch9/seg27/raw/u1.mp4`（854×480，5.041667s）
- 动作：林晚站在原地，看着沈瑶的背影越走越远，消失在走廊尽头；她的眼神安静下来，若有所思。
- 结论：林晚站原地望向远处沈瑶背影，走廊纵深留白好。
- 证据：`data/xl/ch9/seg27/review/u1_sheet10.jpg`、`u1_mouth25.jpg`、`u1_t0..t5.jpg`

| u2 | PASS | 林晚嘴角不自觉上扬、眼里有光，破冰的甜可读。 |

### u2 — PASS
- 文件：`assets/renders/ch9/seg27/raw/u2.mp4`（854×480，5.041667s）
- 动作：林晚的嘴角不自觉地弯了起来，眼里的光一点点亮起来。
- 结论：林晚嘴角不自觉上扬、眼里有光，破冰的甜可读。
- 证据：`data/xl/ch9/seg27/review/u2_sheet10.jpg`、`u2_mouth25.jpg`、`u2_t0..t5.jpg`

| u3 | PASS | 林晚低头轻笑又抬眼，笑意慢慢漾开，收束自然。 |

### u3 — PASS
- 文件：`assets/renders/ch9/seg27/raw/u3.mp4`（854×480，5.041667s）
- 动作：林晚低下头轻轻笑了一下，又抬起眼看向窗外；日光落在她脸上，那一点笑意慢慢漾开。
- 结论：林晚低头轻笑又抬眼，笑意慢慢漾开，收束自然。
- 证据：`data/xl/ch9/seg27/review/u3_sheet10.jpg`、`u3_mouth25.jpg`、`u3_t0..t5.jpg`

## 备注

- 音轨为模型自带 AAC（subtitle-only 不要求原声，未逐句听校；成片 -an 丢弃）。
- 字幕 / 对白逐字来自章节正文；声线短语仅 prompt 软约束。
