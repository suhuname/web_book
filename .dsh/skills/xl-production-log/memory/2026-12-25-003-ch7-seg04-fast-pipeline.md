# 2026-12-25-003：ch7 片段 04《他在追你啊》——快速流水线首次实测

## 需求
- 用户嫌 ch7_seg03 全流程 19.5 分钟太久；确认按“快速流水线”跑 04，若如约就后续沿用。

## 结果（证据：data/workorders/ch7_seg04.json）
- 成片 `assets/renders/ch7/ch7_seg04_15s.mp4`（15.000s / 854×480 / 24fps / h264+aac）；5 条 ASS 字幕；主画布 node-17c2b930（07-04）。
- 花费 $0.0315 = 3 张首帧 ×$0.001 + 3 条视频 ×$0.0095；余额 28.816 → 28.7845 差 $0.0315 一致；视频 retries 0。
- **耗时：02:24:23 → 02:31:30，7 分 06 秒挂上主画布**（上段 19 分半）。3/3 PASS；u3 拍桌不明显（warn）。

## 快速流水线（可复用）
1. 一个 node 脚本：workorder-init → 写 beats/prompts/units/checks（$0.0315 / $0.06）。
2. 克隆上一段 seg03 canvas 的 8 节点 9 边（HTTP PUT，替换 prompt），导 2 张定妆参考（2 次 import_asset 带 expectedRevision）。
3. 3 张首帧并发 → 哪个 frame accepted 就马上按单元过闸 + 立刻提交该 unit 的 video（逐单元流水，不等全齐；这一条省约 2.5 分钟）。
4. 视频并发（~2.5–3 分钟）；等待时写 gate / canvas-check。
5. 视频结束 → 一条脚本：fps=2 联系表、抽 25 格口型表 → 目视判 PASS → 记录 clips/attempts → 裁 5s/拼 15s/烧 ASS → 3–4 张 preview。
6. 成片挂主画布（x=946.4 同列，y 每段 +296：80/376/672/968）；落 verify/ledger/PROGRESS/STATUS/memory。

## 坑
- 首帧 u1 第一次 job 4 秒后 “fetch failed”，$0；同 prompt 重发成功（记 failed attempt）。
- PowerShell Set-Content 会给 json 加 BOM → node JSON.parse 报错；一律用 node 写 json。
- `opentv.cmd status` 的 data.account.balanceUsd 开跑前 28.816，跑完 28.7845。
- 第三段曾因首帧多一只咖啡杯重做；这段沿用“只有一只咖啡杯”的写死提示词后 3 张首帧一次过。
