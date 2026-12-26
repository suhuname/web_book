# ch13_seg30 《拥抱》片段验收（xl-clip-review）

- 结论：**u1 REJECT → blocked（attemptCount=3，到重试上限）**；u2/u3 已生成未终审；本段暂不成片。
- u1（顾深拥抱林晚，旁白「而顾深——那个从来都稳重克制的顾深——在所有人的注视下，伸出手臂，把林晚拥进了怀里。」）：第 1 次 STT 仅「好」；第 2 次强化声音版 STT 仅「而顾神」；第 3 次极简声音优先版 + 去掉掌声笑声后，STT 仍只出「好」，带 expected prompt 复听同样「好﹑」（lp-1.08，nsp 0.49），无整句旁白。RMS 仅短峰，归因 prompt（声音缺失/不可辨）。attemptCount=3 到上限 → 停手，blockedReason 见工作单。
- 证据：`data/xl/ch13/seg30/review/u1_sheet10.jpg`、`temp/xl-ch13-finish-20261226/stt-final-audio3.log`、`stt-recheck-audio3.out`、workorder.attempts/checks。旧候选保留于 `assets/renders/ch13/seg30/raw/u1.v1.mp4` 等；最终 raw/u1.mp4 为第 3 次候选，仍未过审。
- 用户决定后再继续：可选 (a) 破例再给一次同档重试并接受审批，(b) 接受无旁白版成片（当前不建议 / 需改字幕），(c) 其他。
