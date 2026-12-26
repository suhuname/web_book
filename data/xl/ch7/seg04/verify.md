# ch7_seg04 全链验证（xl-verify-evolve）

- 验证时间：2026-12-24T18:32:31.158Z
- 工作单：`data/workorders/ch7_seg04.json`
- 结论：**PASS**（3/3；u3 带 warn；视频重试 0；首帧 1 次 fetch failed 未扣费，同 prompt 重试成功 1 次）
- 自动检查：validate-workorder.mjs → 通过；verify-workorder.mjs → 通过

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s=15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15 |
| 成片 15.000s / 854×480 / 24fps / h264+aac | PASS | `assets/renders/ch7/ch7_seg04_15s.mp4`（1,721,869 B，sha256 d0a0d795d3cca8ac…） |
| 价格档（最低） | PASS | opendesign:happywan-lite / 480p / 5s / 16:9 |
| 成本 / 预算 | PASS | costUsd $0.0315 = 3 张成功首帧 ×$0.001 + 3 视频 ×$0.0095；≤ budgetUsd $0.0315 ≤ hardCapUsd $0.06；余额 28.816 → 28.7845，差 $0.0315 一致 |
| attempts | PASS | 7 条 = 4 frame（u1 1 次 failed $0 + success）+ 3 clip；video retries 0 |
| 首帧 | PASS | 3 张 accepted 1344×756 16:9（u1 一次 fetch failed $0 后重试成功） |
| 片段 | PASS | u1 PASS；u2 PASS；u3 PASS（warn：拍桌不明显） |
| 字幕 | PASS | 5 条 ASS：0.30–4.75 顺路… / 5.25–7.80 林晚，你是不是… / 7.85–9.85 这哪是顺路，这是—— / 10.25–11.70 是什么？ / 12.05–14.80 他在追你啊，笨蛋！ |
| 主画布 | PASS | 已挂 `proj-722ea1b9` → node-17c2b930「07-04 他在追你啊 · 15s 成片」x=946.4 y=968（接 07-03 下方） |

## 快速流水线实测

- t0 = 2026-12-24T18:24:23.342Z（开始写工作单），成片挂主画布 18:31:29.951Z → **7 分 06 秒**；验证收尾约 18:32Z。
- 比上段 19 分半缩短约 12 分钟：文档一步写完；画布克隆 8 节点 9 边重写 prompt；首帧谁 accepted 谁立刻过闸提交视频（u1 18:26:52Z，u2/u3 18:27:07Z）；视频并发到 18:29:57Z；联系表/字幕/拼接/记账批处理。
- 首帧：18:24:56Z 起 3 张并发；u1 第一次 4 秒后 fetch failed（未扣费），同 prompt 重试成功。u2/u3 一次成功。

## 肉眼复核

- `assets/renders/ch7/ch7_seg04_15s_preview_u1.png`（2.0s）「顺路到连你喝什么口味都记着？」单行完整不压脸。
- `assets/renders/ch7/ch7_seg04_15s_preview_u2b.png`（8.8s）「这哪是顺路，这是——」完整。
- `assets/renders/ch7/ch7_seg04_15s_preview_u3.png`（12.8s）「他在追你啊，笨蛋！」完整；`preview.png`（13.6s）同。
- 逐条抽帧：`data/xl/ch7/seg04/review/`（u1/u2/u3 sheet10、t2、mouth25、u3 t0/t1/t3/t5）。

## warn / 偏差

- u1 首帧第 1 次 job: `fetch failed`，4 秒结束、$0；同 prompt 重试成功。已记 att-frame-u1-1 failed + att-frame-u1-2 success。
- u3「拍桌」动作不明显（手没有明显抬起/拍落），靠前倾凑近 + 加重语气表达；其余节拍（林晚“是什么？”→苏漫“他在追你啊，笨蛋！”）成立。PASS with warn。
- 3 条带 AAC 音轨（subtitle-only，不要求原声，未逐句听校）。
- 本轮未改任何技能/模型/价格；流水线只改执行顺序与批处理（按用户确认）。

## 结论

ch7 片段 04《他在追你啊》15 秒 **PASS**，已挂主画布。后续可按此快速流水线执行。
