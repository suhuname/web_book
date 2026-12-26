# CASE-20261226 · ch14_seg01 u3 用户点名按 v5 局部返工（unit 级 subtitleConvention 覆盖）

## 触发
- 用户发来 ch14_seg01 u3 预览：「这个片段重新生成，规则已经改了，手机消息不用念出来」。
- 原单 `ch14_seg01` 是 v3：u3 的 prompt 让顾深第二条消息「不急，慢慢来。」与旁白都画外念出；新规（v5）要求手机消息、旁白都只上字幕、不念。

## 口径 / 范围
- 只重做被点名的 **u3**；u1/u2 不回改（仍旧 v3）。
- `params.subtitleConvention` 保留 `v3`；仅在 u3 写 `units[2].subtitleConvention="v5"` → 同段并存两套约定。
- u3：prompt 去掉消息原文 / 旁白原文 / 声线朗读句，只留画面 + 音效（全程无人物对白与人声）；`subtitle` 消息行改为 `顾深：不急，慢慢来。`；`subtitleTimings` 消息条带 `kind:"message"`、`sender:"顾深"`、`displayText`、`render:true`；旁白只上字幕 `【林晚还没来得及回复，第二条消息就追了过来。】`。
- 首帧沿用 `u3_f.png`（不重做）；旧 v1 clip 留 `assets/renders/ch14/seg01/raw/u3.v1.mp4`（clips[] 旧条 superseded）。

## 执行 / 结果
- 复闸（u3 v5，$0.0095，attempt 2 的闸）后由 HappyWan Lite 生成成功被并发外部操作抢先：画布 `s01-video-u3` 的 prompt 被截断为「林晚的        音效：…」并触发 take2（job `cec5b823…`，已扣 $0.0095）。该 take 不合规、不采用；记 attempts[9] failed、costUsd 0.041，并留档 `temp/xl-ch14-seg01-v5-20261226/u3.take2-truncated-prompt.mp4`。
- 恢复合规 v5 prompt 后复闸，再提交 u3 attempt3（job `c71c5da6…`，15:31:24Z–15:36:53Z，$0.0095）→ 成功；`takeHistory` take3 / activeTakeIndex 2。总 costUsd $0.0505 = frame $0.003 + video $0.0475；attemptCount u1=3 / u2=2 / u3=3；总尝试未超 3 次/条；≤ hardCap $0.06。
- 验收：`raw/u3.mp4` 5.042s 854×480 24fps h264+AAC 48k stereo，mean −42.3dB（纯音效非静音）。faster-whisper small：旧 v1 有 3 段语音（旁白 + 消息），新 u3 加 VAD 后 0 段语音（裸转写 1 条低置信「对了」nsp 0.51，判噪声幻觉）。新 u3 视觉：低头看手机 → 嘴角慢慢弯起、闭唇不开口；无换装 / 无多余人物 / 无可读文字。
- 重拼 15s：`assets/renders/ch14/ch14_seg01_15s.mp4`（15.000s / 854×480 / 24fps / h264 + AAC 48k stereo）；ASS 5 条：u1（）；u2 旧 v3；u3 `顾深：不急，慢慢来。` + `【林晚还没来得及回复，第二条消息就追了过来。】`。抽帧 `ch14_seg01_15s_preview_u4.png` / `_u5.png` 已核前缀 / 全角冒号 / 【】正常无裁切。audio-qc warn：final −18.8 LUFS（偏轻）、u2→u3 20.8 LU（u3 按新规无对白只剩轻音效）；真峰值 −3.1 dBFS。
- 收尾：`validate-workorder` + `verify-workorder` 通过（0 警告）；`stage=verified`、`route=[]`、`next=[]`；章节画布 `s01-final` 已挂新成片。

## 技能修订（xl-verify-evolve v12→v13）/ 回归
- `verify-workorder.mjs`：`flagsOfUnit(u)` = `convFlags(u.subtitleConvention || params.subtitleConvention)`；unit 循环与 ASS 检查按 unit 约定；voiceCast 旁白检查看 anyV5。schema units.items 加可选 `subtitleConvention`；workorder.md / verify-spec.md / SKILL.md 同步；v12 旧版存档 `archive/xl-verify-evolve/v12/`（字节数与改前一致）。详见 `_evolution/CHANGELOG.md` 顶部。
- 正向：ch13_seg38（v3 verified）仍通过；ch14_seg01（v3 + u3 override v5）通过。负向：复制 ch13_seg38 只给 u1 加 `subtitleConvention:"v5"` → validate 通过、verify 只报 u1 的两条 v5 旁白 fail（其余 unit 仍按 v3 不误报）。`check-skills.mjs` 通过。

## 证据
- `data/xl/ch14/seg01/verify.md`、`review.md`、`stt-summary.txt`、`review/stt-u3*.log`、`review/u3_v5*.jpg`
- `temp/xl-ch14-seg01-v5-20261226/`（脚本 / 日志 / 旧 v1 与误生成 take2 留档 / preview verify）
- 工作单 `data/workorders/ch14_seg01.json`（attempts 11 条、checks 18 条、costAudit）

## 遗留
- 同段 u2 仍是 v3：它的顾深第一条消息「到楼下了，顺路，载你。」与旁白仍是画外念出（用户只点名 u3，未动）。若要把整段升 v5，需另点名重做 u2。
- 本段 `costAudit.matched=false`：核验期间有其他会话同账号并发花费（ch14 seg02–06、服装），余额差 $0.1545 不可单段归因；单段自洽 = attempts 合计 = costUsd $0.0505。
