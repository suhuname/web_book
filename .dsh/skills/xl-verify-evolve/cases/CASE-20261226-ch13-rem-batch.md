# CASE-20261226 · ch13 seg11–38 收尾（26 verified / 2 blocked）

- 触发：用户「第十三章所有切片已经生成，把剩下没做完的做完」。
- 范围：seg11–38 共 28 段 84 units：xl-clip-review → xl-stitch → xl-production-log → xl-verify-evolve。
- 结果：27 段出 15.000s 成片（854×480/24fps/h264+AAC48k/V3 字幕/27 final 节点挂回同章画布 270 nodes 286 edges）；**26 verified**（官方 validate-workorder + verify-workorder 通过）。**2 blocked**：seg30 u1 旁白三次真实尝试均缺失（STT 最终只出「好」，带 expected prompt 仍「好﹑」），到总尝试上限 3；seg37 已出片但 verify 唯一 fail「已花 $0.348 超 hardCapUsd $0.06」——u2 实际是 opendesign:happywan-prime，take.modelId/order.inputKey/job.totalCostUsd 三处一致，计费 $0.325。
- 成本：全章 38 段 workorder $1.6860 = project.totalCostUsd；seg11–38 $1.3415。本轮重生成 12 条成功 = $0.114，余额 21.9440→21.8300 精确对上。共享账号开工快照 23.504→21.83 差 1.674，比 workorder 本批多 $0.3325 为并行 ch14 等消耗，单段 costAudit matched=false。
- **关键偏差（collector 假成功）**：前序 retry 失败者（workspace plan no charge/cancelled）但画布节点 lastJobId 已换、outputAssets 仍是旧 take；`collect-canvas-completed-rem.mjs` 只看 completed+lastJobId 错误把旧 clip 当成功写入 clips-result；`record-clips` 给 9 units（seg11u2、13u3、20u1、23u1/u2、24u1/u2、26u2、30u1）记了假 success/$0.0095。已撤销假 clips、假成本与无效 attempt，修正 attemptCount；再按真实新订单重生成。10 个 clip 的 jobId 无 saved videoOrder 是红线；seg38u1 例外是 order=succeeded 且输出文件 hash=raw 的有效结果（节点因 EPERM 状态 error→手动改回 completed）。
- 真实返工：服装（林晚深蓝方领裙+低马尾）先补 lin_gala 参考重出首帧；21u1/22u1/20u1/23u1/23u2/24u1/24u2 成功；23u1 第 2 次真实尝试 content_policy $0 → 简化中性版第 3 次过。旁白缺声：11u2 第 2 次真实尝试过；13u3/26u2 第 3 次声音优先极简版后 STT 命中整段；30u1 同法仍失败→blocked。
- 其他：verify 必须在最终状态(stage=verified/route=[]/next=[])上跑，首次误在清路由前跑导致 27 段假 blocked，已恢复重跑并全部（除 seg37 cost）通过。STT：seg19u3「顾深——」→同音「顾生」(nsp .007)、seg31u2「你看。」0.32s 短句按词级人工接受并记 warn。
- 证据：data/xl/ch13/BATCH_REPORT_11-38.md；workorder/verify.md/review.md；ledger/PROGRESS；temp/xl-ch13-finish-20261226/（repair、run-reopened、verify-rem、日志）；data/xl/_canvas-snapshots。未改正文/分镜/模型价格策略；未擅自改 hardCap/成本，未破 3 次上限。
