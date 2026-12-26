# 第十一章 ch11_seg04–23 批量出片报告（2026-12-25）

- 用户指令：「生成第十一章剩下的片段」（授权最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch11_seg04` – `ch11_seg23`，20 段 × 3 units = 60 条 5 秒单元 / 20 个 15 秒成片。
- 正文覆盖：从「方案下午要过一遍。」到「光标在屏幕上转了两圈，然后整块画面定在那里，一动不动。」（第十一章余下全部内容）；20 段 beats/prompts/units 新写 `data/xl/ch11/seg04–23/`。
- 成片：`assets/renders/ch11/ch11_seg04_15s.mp4` … `ch11_seg23_15s.mp4`（+ .ass + preview*.png）。全 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、烧字幕、无 BGM。
- 工作单：`data/workorders/ch11_seg04.json` … `ch11_seg23.json`，stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 20/20 通过。
- 章节画布：`proj-e2eaf005` / `canvas-1`，新增 s04–s23 的 frame/video 节点与 s04–s23-final，新增长章共用参考图 `ref-lin_home`（assets/role/林晚_全身_居家.png）。

## 结果 / 成本

- 入账：frame $0.062 + video $0.57 = **$0.632**（20 段合计）。
- 余额：开工前 $25.402 → 完成后 $24.765（差 $0.637，全批入账 $0.632，余额差比入账多 $0.005，未逐项归因）；同一账号跨会话共用，余额差含并行段与失败尝试的可能延迟入账，不逐项归因。
- 失败尝试：ch11_seg04 u2 clip attempt 1: content_policy_violation；ch11_seg04 u3 clip attempt 1: content_policy_violation；ch11_seg04 u2 clip attempt 2: content_policy_violation；ch11_seg04 u3 clip attempt 2: content_policy_violation；ch11_seg11 u1 clip attempt 1: content_policy_violation；ch11_seg11 u2 clip attempt 1: content_policy_violation；ch11_seg11 u1 clip attempt 2: content_policy_violation；ch11_seg11 u2 clip attempt 2: content_policy_violation；ch11_seg13 u2 frame attempt 1: fetch failed；ch11_seg13 u3 frame attempt 1: The operation was aborted due to timeout；ch11_seg13 u3 clip attempt 1: content_policy_violation；ch11_seg13 u3 clip attempt 2: content_policy_violation；ch11_seg13 u3 clip attempt 3: content_policy_violation；ch11_seg13 u3 clip attempt 1: content_policy_violation；ch11_seg13 u3 clip attempt 2: content_policy_violation；ch11_seg14 u3 frame attempt 1: The operation was aborted due to timeout；ch11_seg14 u1 clip attempt 1: fetch failed；ch11_seg14 u1 clip attempt 2: content_policy_violation；ch11_seg15 u1 frame attempt 1: The operation was aborted due to timeout；ch11_seg15 u1 clip attempt 1: content_policy_violation；ch11_seg15 u3 clip attempt 1: content_policy_violation；ch11_seg15 u1 clip attempt 2: content_policy_violation；ch11_seg15 u3 clip attempt 2: content_policy_violation；ch11_seg15 u1 clip attempt 3: content_policy_violation；ch11_seg15 u1 clip attempt 1: content_policy_violation；ch11_seg19 u3 frame attempt 1: OpenDesign media generation timed out；ch11_seg19 u3 frame attempt 2: fetch failed；ch11_seg19 u3 clip attempt 1: content_policy_violation；ch11_seg19 u3 clip attempt 2: content_policy_violation；ch11_seg20 u3 frame attempt 1: fetch failed；ch11_seg21 u1 clip attempt 1: content_policy_violation；ch11_seg21 u3 clip attempt 1: content_policy_violation；ch11_seg21 u1 clip attempt 2: content_policy_violation；ch11_seg21 u3 clip attempt 2: content_policy_violation；ch11_seg22 u1 frame attempt 1: The operation was aborted due to timeout；ch11_seg22 u2 clip attempt 1: api_wallet_admission_unavailable。
- 最终 attemptCount>1：ch11_seg04 u2 attemptCount=3；ch11_seg04 u3 attemptCount=3；ch11_seg11 u1 attemptCount=3；ch11_seg11 u2 attemptCount=3；ch11_seg13 u3 attemptCount=3；ch11_seg14 u1 attemptCount=3；ch11_seg15 u1 attemptCount=2；ch11_seg15 u3 attemptCount=3；ch11_seg19 u3 attemptCount=3；ch11_seg21 u1 attemptCount=3；ch11_seg21 u3 attemptCount=3；ch11_seg22 u2 attemptCount=2。
- 验收：按 2fps 10 格接触表（每单元 10 帧，`data/xl/ch11/segSS/review/seg_sheet30.jpg`）+ ffprobe 规格 + 静态闸（xl-video-gate 全 pass）。**本批没有逐句 STT 听校**；subtitleTimings 用规划初排（**未按实际出声校正**）。后续可按需要做 STT/RMS 校时重烧（$0）。
- 声音：首轮按 2026-12-25 晚新规写 prompt —— 林晚第一人称内心独白（画外音、嘴唇闭合不对口型、固定声线 + voice-cast「内心独白声线」原句：更轻更内收、气声更多、更重回音／混响）；现场对白干声无回音；短信/微信为消息字幕、无语音；只写人物说话声+音效，不写 BGM；保留 HappyWan 原带 AAC。
- 未改正文/分镜；未改技能模型/价格策略。

## 逐段

| 段 | 标题 | 台词+独白字数 | costUsd | 失败尝试 |
|---|---|---|---|---|
| ch11_seg04 | 《你还好吗》 | 64 | $0.0315 | 4 |
| ch11_seg05 | 《不是害怕》 | 68 | $0.0315 | 0 |
| ch11_seg06 | 《见了，说了，尴尬》 | 65 | $0.0315 | 0 |
| ch11_seg07 | 《你到底是什么感觉》 | 65 | $0.0315 | 0 |
| ch11_seg08 | 《我有什么资格生气》 | 64 | $0.0315 | 0 |
| ch11_seg09 | 《你喜欢他》 | 66 | $0.0315 | 0 |
| ch11_seg10 | 《像两个演员》 | 67 | $0.0315 | 0 |
| ch11_seg11 | 《加油》 | 70 | $0.0315 | 4 |
| ch11_seg12 | 《一起走？》 | 59 | $0.0315 | 0 |
| ch11_seg13 | 《你晚上吃东西了吗》 | 36 | $0.0325 | 7 |
| ch11_seg14 | 《你等一下》 | 61 | $0.0315 | 3 |
| ch11_seg15 | 《……谢谢》 | 61 | $0.0325 | 7 |
| ch11_seg16 | 《你常去那里吗》 | 40 | $0.0315 | 0 |
| ch11_seg17 | 《我几乎每天都去》 | 63 | $0.0315 | 0 |
| ch11_seg18 | 《你以后不用这样》 | 63 | $0.0315 | 0 |
| ch11_seg19 | 《我不会跑》 | 69 | $0.0315 | 4 |
| ch11_seg20 | 《到了》 | 51 | $0.0315 | 1 |
| ch11_seg21 | 《要》 | 47 | $0.0315 | 4 |
| ch11_seg22 | 《早点休息，明天见》 | 54 | $0.0315 | 2 |
| ch11_seg23 | 《一动不动》 | 65 | $0.0315 | 0 |

- 详细逐段 verify：`data/xl/ch11/seg04/verify.md` … `seg23/verify.md`；台账：`data/xl/ledger.csv`；进度表：`data/xl/PROGRESS.md`。


## 异常 / 回炉（2026-12-26 凌晨收尾）

- 首轮视频 60 条：成功 48，失败 12（content_policy 10、fetch failed 1、HTTP 503 api_wallet_admission_unavailable 1；失败均未扣费）。
- 重试处理：首次失败后（除 503 的 seg22 u2 直接重试成功外）把 11 个 content_policy 单元改为「温和版」长声线句（去「气声更多/牙齿不外露」等），仍 **全部被 content_policy 拒绝**（+1 次尝试）。随后改用「简化中性版」prompt（无长段口型/声线复述，含固定声线短语、原文、画外+闭着嘴+更轻更内收+更重回音混响），9/11 通过；**seg13 u3、seg15 u1 仍被拒**（累计 3 次同档尝试）。
- 按 ch9_seg09 先例「停用该镜头方案，回 xl-unit-plan 重设镜头」：seg13 u3 改为电梯双人中景（新首帧），seg15 u1 改为雨夜路边斜侧机位中景（新首帧）；旧首帧留档 `_backup_v1`（资产 *.v1.png / 备份文本）、旧 attempts 改名保留、unit 重新计次。**这条重设后的第一个新提示词仍被拒**（当时 replan 后忘记把新 prompt 同步回 canvas，实际跑的还是旧提示词；发现后同步并重试）。
- 最后一次减负：seg15 u1 在重设镜头（雨夜路边斜侧机位中景、新首帧）＋同步后的简化中性 prompt（两条内心独白改为中性同义句）下成功；seg13 u3 再改为纯画面版（无对白/独白，只留电梯环境声、林晚轻轻点头）成功。
- **成片偏差（如实记录）**：seg13 u3 最终无「……嗯。」台词/无内心独白（纯画面减负版，dialogues=[], subtitleTimings=[]）；seg15 u1 保留两条**改写为中性同义句**的内心独白（「他撑着伞跑回来，肩头湿了一片，伞却稳稳举在我头顶。」「我想说点什么，话到嘴边却变成了另外三个字。」），未缺失。最终 106 条字幕（初版规划 108 条；只少 seg13 u3 两条）；其余 unit 按规划，正文未改。
- 首帧：60 张首帧首轮成功 53、失败 7（fetch failed/timeout/OpenDesign timed out，均 $0），同档重试成功 6，seg19 u3 第 2 次重试成功；共 3 张新首帧（seg13 u3、seg15 u1 重设；各 $0.001）。首帧总 $0.062。
- 最终：20/20 段 3 个 unit 齐全、validate + verify 20/20 通过；总入账 **$0.632**（frame $0.062 = 60 张常规首帧 + 2 张重设新首帧，各 $0.001；video $0.57 = 60 条成功视频 × $0.0095（每段 3 条）；失败尝试 cost $0）。
