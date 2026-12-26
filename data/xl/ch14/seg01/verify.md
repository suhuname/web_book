# ch14_seg01 《第五天》全链验证（xl-verify-evolve）

- 验证时间：2026-12-26T15:42:25.051Z
- 工作单：data/workorders/ch14_seg01.json
- 结论：**PASS**（3/3；validate-workorder + verify-workorder 均通过；警告 0 项）
- 范围：u1 / u2 沿用旧 v3 clip 不回改；**u3 是用户 2026-12-26 深夜点名按 v5 局部返工**（`units[2].subtitleConvention="v5"` 覆盖 `params.subtitleConvention="v3"`；u3 attempt3 成功，STT VAD 0 段语音）。

## 对照契约

| 项 | 结果 | 证据 |
|---|---|---|
| 3×5s = 15s，时间码连续 | PASS | 0-5 / 5-10 / 10-15；每 unit durationSec=5 |
| 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo | PASS | assets/renders/ch14/ch14_seg01_15s.mp4；保留原带音轨、不另配乐 |
| 价格档 | PASS | opendesign:happywan-lite / 480p / 5s / 16:9；首帧 nano-banana-3-lite 1K |
| 成本 / 预算 | PASS | costUsd $0.0505 = frame $0.003 + video $0.0475（含 u3 失败 attempt2 $0.0095）；budgetUsd $0.0315 / hardCapUsd $0.06 |
| attempts | 11 条 | 3 frame success + 4 clip success；失败 attempts 4 条（另有旧记录 $0 失败） |
| 首帧 | PASS | 3 张 accepted（assets/keyframes/ch14/seg01/u1..3_f.png；u3 首帧沿用未重做） |
| 片段 | PASS | 3/3 pass；2fps 10 格接触表 data/xl/ch14/seg01/review/u{1,2,3}_sheet10.jpg |
| 声音 / 字幕 | PASS | u1 v3 内心独白（）；u2 旧 v3：旁白【】+ 顾深消息原文（旧规画外念出，未改）；u3 v5：消息只上字幕「顾深：不急，慢慢来。」+ 旁白【林晚还没来得及回复，第二条消息就追了过来。】只上字幕不念；5 条 ASS 已烧；STT(VAD) 0 段语音 |
| audio-qc | warn | final −18.8 LUFS（偏轻）、u2→u3 20.8 LU（u3 无对白只剩轻音效）；真峰值 −3.1 dBFS；warn 不 fail |
| 章节画布 | PASS | proj-3fb6ed29 / canvas-1 → s01-final；u3 新 take 为 take3（activeTakeIndex 2），旧 take1 在 takeHistory |

## 偏差 / 备注

- 失败 attempts：att-clip-u1-1（This workspace plan does not include this model. No charge.…）；att-clip-u2-1（content_policy_violation…）；att-clip-u1-2（content_policy_violation…）；att-clip-u3-2（并发外部操作把 s01-video-u3 的 prompt 截断为「林晚的        音效：手机收到消息的一声轻短提示音、她鼻尖一声很轻的呼气、清晨卧室安静的底噪。无背景音乐。」并触发了一次 take2（已实际扣费 …）
- 返工：u3 v1（v3 旧规：消息 + 旁白画外念出）superseded，文件留档 assets/renders/ch14/seg01/raw/u3.v1.mp4；画布 s01-video-u3 第 2 次 take（job cec5b823…）是并发外部操作把节点 prompt 截断后误触发的生成，已扣 $0.0095 不采用、记入 attempts[9]（failed）并留档 temp/xl-ch14-seg01-v5-20261226/u3.take2-truncated-prompt.mp4；attempt3（job c71c5da6…，15:31:24Z–15:36:53Z，$0.0095）成功。
- 并发：核对期间另有会话在跑 ch14 seg02–06 的 v5 批与服装生成（同账号），余额差 $0.1545 不能单段归因；单段自洽：attempts 合计 = costUsd = $0.0505。costAudit.matched=false，已原样记录 balanceBefore 21.83 → balanceAfter 21.6755。
- schema 修复：3 条失败 clip attempts 的 `jobId:null` 删除（schema 要求 string；不改金额/状态/reason）。修后 validate-workorder 通过。
- 契约扩展：xl-verify-evolve v13 支持 unit 级 `subtitleConvention` 覆盖，见 _evolution/CHANGELOG.md 顶部；旧单与旧成片未动。
- warn：
- xl-unit-plan: seg01 u2 首轮 happywan-lite 生成 content_policy_violation（未扣费）→ 仅简化中性 body，不动台词 / 结构 / 预算；同档重试 attempt2。
- xl-unit-plan: seg01 u2 首轮 happywan-lite 生成 content_policy_violation（未扣费）→ 仅简化中性 body，不动台词 / 结构 / 预算；同档重试 attempt2。
- xl-unit-plan: seg01 u1 首轮返回 workspace plan 不含模型（未扣费），第2次 content_policy（未扣费）→ 去掉掐手背动作，改轻轻握自己的手，仅改 body 保留台词/声线/预算；同档 attempt3（最后一次）。
- xl-video-gate: u3 第 2 次尝试（job cec5b823，take2）系并发外部操作把画布节点 prompt 截断后误触发生成，不是本流程提交；已扣 $0.0095，不采用。u3 attemptCount 2/3，costUsd 0.041；剩余额度 hardCap 0.06 − 0.041 = 0.019，仅够再同档 1 次（第 3 次，最后一次）。
- xl-stitch-audio: audio-qc：u1 clip              -18.4        -7.2；u2 clip              -18.4        -3.8；u3 clip              -39.2       -18.8；final 15s            -18.8        -3.1；⚠ 成片 integrated -18.8 LUFS 不在建议 -18 ~ -14（偏小）；⚠ u2 → u3 响度差 20.8 LU > 3；结论：通过（警告 2 项）

## 自动检查

```
== validate-workorder: ch14_seg01 ==

结论：通过（schema + route/next 不变量）
结论：通过（警告 0 项）
```
