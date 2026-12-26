# ch8_seg09 片段验收（xl-clip-review）

- 时间：2026-12-24T20:20:11.275Z
- 结论：**3/3 PASS** → xl-stitch
- 默认 subtitle-only（画面 + 后期字幕）；三条均 854×480、24fps、约 5.04s、h264+aac。

| 单元 | 结论 | 关键点 |
|---|---|---|
| u1 | PASS | 林晚在电脑前看到行业新闻摘要，目光停住；屏幕微光与神情变化自然。 |

### u1 — PASS
- 文件：`assets/renders/ch8/seg09/raw/u1.mp4`（854×480，5.041667s）
- 动作：她在网页上看到一条行业新闻的摘要标题，目光停住。
- 结论：林晚在电脑前看到行业新闻摘要，目光停住；屏幕微光与神情变化自然。
- 证据：`data/xl/ch8/seg09/review/u1_sheet10.jpg`、`u1_mouth25.jpg`、`u1_t0..t5.jpg`

| u2 | PASS | 她按下鼠标左键点开文章，指针与手部动作清晰，屏幕虚化无字。 |

### u2 — PASS
- 文件：`assets/renders/ch8/seg09/raw/u2.mp4`（854×480，5.041667s）
- 动作：她的手指按下鼠标，点了进去；页面加载出来。
- 结论：她按下鼠标左键点开文章，指针与手部动作清晰，屏幕虚化无字。
- 证据：`data/xl/ch8/seg09/review/u2_sheet10.jpg`、`u2_mouth25.jpg`、`u2_t0..t5.jpg`

| u3 | PASS | 她逐行读文章，眉头收紧、眼神沉下来；字幕为原文文章首句。 |

### u3 — PASS
- 文件：`assets/renders/ch8/seg09/raw/u3.mp4`（854×480，5.041667s）
- 动作：文章页面加载出来，她一行一行地读，眼神慢慢沉了下来。
- 结论：她逐行读文章，眉头收紧、眼神沉下来；字幕为原文文章首句。
- 证据：`data/xl/ch8/seg09/review/u3_sheet10.jpg`、`u3_mouth25.jpg`、`u3_t0..t5.jpg`

## 备注

- 音轨为模型自带 AAC（subtitle-only 不要求原声，未逐句听校）。
- 字幕 / 对白逐字来自章节正文；声线短语仅 prompt 软约束。
