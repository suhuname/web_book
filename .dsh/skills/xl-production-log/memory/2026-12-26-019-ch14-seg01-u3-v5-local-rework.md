# 2026-12-26-019：ch14_seg01 u3 用户点名按 v5 局部返工（unit 级 subtitleConvention 覆盖）

## 需求
- 用户发 ch14_seg01 u3 预览：「这个片段重新生成，规则已经改了，手机消息不用念出来」。
- 只改 u3；u1/u2 沿用旧 v3 clip。

## 执行 / 结果
- u3 v5：prompt 去掉消息 / 旁白原文与声线朗读句，只留画面 + 音效；消息只字幕 `顾深：不急，慢慢来。`，旁白只字幕【…】；STT（VAD）0 段语音。
- 旧 v1 留档 `assets/renders/ch14/seg01/raw/u3.v1.mp4`；attempt2 系并发外部操作截断画布 prompt 的误生成（$0.0095，不采用，已记 failed）；attempt3 job `c71c5da6` 成功 $0.0095。
- 重拼成片 `assets/renders/ch14/ch14_seg01_15s.mp4`（15.000s / 854×480 / 24fps / h264+AAC 48k）；5 条 ASS，u3 消息带 `顾深：` 前缀（u2 仍旧 v3 无前缀）；audio-qc warn −18.8 LUFS / u2→u3 20.8 LU（u3 无对白只剩音效）。
- 工作单 `ch14_seg01`：stage=verified、costUsd $0.0505、hardCap $0.06、attempts 11、checks 18；validate + verify PASS。

## 踩坑 / 结论
- 同段混用 v3/v5：**不要改 params.subtitleConvention**；在 unit 写 `units[].subtitleConvention="v5"`（xl-verify-evolve v13 起支持，未写=继承 params）→ 证据 `.dsh/skills/_evolution/CHANGELOG.md` 顶部 + `data/xl/ch14/seg01/verify.md`。
- 并发多会话共用画布/账号：改 prompt 用带 expectedRevision 的 PUT+Reread；实际扣费要写进 attempts，即使 take 不采用；余额差不能单段归因时 `costAudit.matched=false` 并写清。
- schema 旧坑：失败 attempt 的 `jobId:null` 会让 validate 失败（schema 要 string）——删掉该可选字段即可（共 3 条，旧批留下）。
- 验证器负向回归：给 ch13_seg38 的 u1 单独加 v5 → 只报该 unit 的 v5 旁白 fail，证明 override 只作用于该 unit。

## 证据
- `data/xl/ch14/seg01/verify.md` / `review.md` / `stt-summary.txt`
- `temp/xl-ch14-seg01-v5-20261226/`（脚本、日志、take2 留档、validate/verify 输出）
- `xl-verify-evolve/cases/CASE-20261226-ch14-seg01-u3-v5-rework.md`
