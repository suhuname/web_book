# 第十三章 ch13_seg11–38 收尾报告（2026-12-26）

## 结果

- 用户指令：第十三章所有切片已经生成，把剩下没做完的做完。
- 处理范围：ch13_seg11–38（28 段 ×3 units = 84 条 5s clip）→ xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve。
- **27 段已出 15.000s 成片**（`assets/renders/ch13/ch13_seg{11..38,30除外}_15s.mp4` + .ass + _preview），**26 段 stage=verified**（validation + verify-workorder 通过）；**2 段 blocked**：
  - **ch13_seg30**：《拥抱》 u1 旁白三次真实尝试均无完整人声（STT 最终只出「好」，带 expected prompt 复听仍「好﹑」，nsp 0.49），attemptCount=3 到重试上限 → 停手；u2/u3 已生成未终审，整段未 stitch。详见 `data/xl/ch13/seg30/review.md`、workorder.blockedReason。
  - **ch13_seg37**：《还有一张》 3/3 clip pass、成片已出，但 workorder 的 u2 实际由 `opendesign:happywan-prime` 生成（take.modelId/order.inputKey/job totalCostUsd 三处均为证），计费 **$0.325**，workorder 总成本 $0.348 > hardCapUsd $0.06 → verify-workorder FAIL（唯一失败项「已花 $0.348 超 hardCapUsd $0.06」）→ blocked，未标 verified、未改成本/上限。等待用户决定。
- 全章（01–38）：**36 verified / 2 blocked**；全章 workorder 成本合计 **$1.6860**，等于 project.totalCostUsd。seg11–38 合计 **$1.3415**。
- 成本核对（本轮重生成）：重试窗口余额 $21.9440 → 收尾 $21.8300，差 **$0.1140 = 12 次成功 × $0.0095**，精确一致（9 条修复重生成 + 3 条旁白最终重试；其中有 3 条先是失败一次后才成功，但只付成功生成）。
- 全批共享账号余额口径：开工前快照 $23.504（2026-12-26T11:22:19Z）→ 收尾 $21.830，差 $1.674；比本批 workorder $1.3415 多 $0.3325，为同账号并行 ch14 等消耗，无法逐项归因；单段 costAudit 因此 `matched=false`，但单段 attempts 合计 = costUsd。
- 成片规格：15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、无 BGM；V3 字幕（旁白【】、内心独白（）、现场对白无括号）；章节画布 proj-04fd4431 / canvas-1，新增 27 个 s{SS}-final 节点 → 270 nodes / 286 edges，finals 共 37（s11–s38 除 s30）。
- 字幕：27 个成片共 96 条（V3）；STT 本地 faster-whisper small 词级时间戳；seg19u3「顾深——」→同音「顾生」（nsp 0.007）与 seg31u2 短句「你看。」0.32s 属可接受情形，人工按词级校正并记 warn。

## 本轮发现并修正的关键问题

1. **假成功入账（collector 复用旧 clip）**：前序 retry 的 11 个任务多数失败（workspace plan no charge / cancelled），但 `collect-canvas-completed-rem.mjs` 把画布上仍为旧 take 的节点（lastJobId 变了、outputAssets 还是旧 clip）当成功写 clips-result；`record-clips` 因此给 9 个 unit 记了假 success + $0.0095（seg11u2, 13u3, 20u1, 23u1, 23u2, 24u1, 24u2, 26u2, 30u1）。对账后用 `repair-collection-error.mjs` 撤销假 clips/成本/attempt（旧 reject clip 留证），再从真实 order/take 证据重跑。
2. **9 条真实重生成**：全部 success，且验证输出资产 == 画布新 take == workorder 记录。其中 4 条旧版仍是问题 clip（服装：20u1/23u1/u2/24u1/u2；旁白：11u2/13u3/26u2/30u1），逐条处理。
3. **服装返工**：林晚深蓝礼服+低马尾（补 lin_gala 参考重出首帧后）→ seg21u1/22u1 成功；20u1、23u1、23u2、24u1、24u2 第 2 次真实生成成功（23u1 第 2 次 content_policy $0 → 简化中性版第 3 次成功）。
4. **旁白缺声返工**：seg11u2 第 2 次真实生成即成功（STT 命中整句）；13u3、26u2、30u1 第 2 次仍缺声 → 第 3 次声音优先极简版（缩短画面、去掉竞争掌声/笑声）→ 13u3、26u2 成功（STT 命中整段）；**30u1 仍只出「好」→ blocked**。
5. **u1 seg38 节点状态**：job 9bb2 succeeded，但节点因 project.json EPERM 停在 error（outputAssets 存在且与 raw hash 相同）→ 修回 completed；不影响 clip 有效性。
6. **验证器顺序**：verify-workorder 必须在最终状态（stage=verified、route=[]、next=[]）上跑；首次误在清路由前跑导致 27 段假 blocked → 已恢复并重跑，最终与官方验证输出一致。

## 证据文件

- Workorders：`data/workorders/ch13_seg11.json` … `ch13_seg38.json`（26 verified、1 blocked@verify seg37、1 blocked@review seg30）。
- 审核：`data/xl/ch13/seg{11..38}/review.md`、`review/u{1,2,3}_sheet10.jpg`（2fps 10 格接触表）、`u*_t0..t4.jpg`；seg30 review.md 记录 reject 与 blocked。
- 验证：`data/xl/ch13/seg{11..38}/verify.md`（seg30 无 verify，blocked 在 review 前）。
- 台账/PROGRESS：`data/xl/ledger.csv`、`data/xl/PROGRESS.md`（seg11–38：26 条 verified，seg37 已出片但 blocked，seg30 blocked）。
- 脚本/日志：`temp/xl-ch13-finish-20261226/`（repair-collection-error、run-reopened、rework-23u1-final、rework-audio3-final、verify-rem、finalize-docs 等以及最终日志）。
- 快照：`temp/xl-ch13-rem/redo32u2-backup/`、`redo37u3-backup/`、`data/xl/_canvas-snapshots/`。

## 未完成 / 待用户决定

- **seg30 u1**：已到同条重试上限（3 次）。是否破例再给 1 次同档重试（仍 HappyWan Lite $0.0095），或采用其他处理？未擅自继续花钱。
- **seg37 u2 成本/模型异常**：$0.325 已花、已出可用的 480p clip。是否认可这笔超支（把 hardCap 改到足以覆盖并标 verified），或用 Lite 重做（再 $0.0095，仍无法抹掉 $0.325 超支），或把该段保持 blocked？未擅自改 hardCap/成本/模型。
