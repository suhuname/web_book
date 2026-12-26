# 第十三章 ch13_seg06–10 批量出片报告（2026-12-26，v3 首批）

- 用户指令：「现在继续生成第十三章后五个片段，我看看效果」（授权最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch13_seg06` – `ch13_seg10`：5 段 × 3 units = 15 条 5 秒单元 / 5 个 15 秒成片。
- 段名：06《靠前的桌位》、07《紧张也没用》、08《明年再来》、09《铜奖》、10《他怎么这么淡定》。
- 正文覆盖：从「星澜文化的团队被安排在靠前的桌位」到「然后她看到顾深放在桌下的那只手」（对应正文 16–29 段的前半；下一段 seg11 从「指节微微泛白」起）。
- 成片：`assets/renders/ch13/ch13_seg06_15s.mp4` … `ch13_seg10_15s.mp4`（+ .ass + _preview*.png）。全 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、无 BGM。
- 工作单：`data/workorders/ch13_seg06.json` … `ch13_seg10.json`，全部 stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 5/5 通过。
- 章节画布：**proj-04fd4431 / canvas-1**（第十三章 · 全章），70 nodes / 78 edges（新增 ref-shen_gala / ref-zhou_gala + 15 frame + 15 video + 5 final）。
- 新定妆（前序准备，各 $0.001，已登记 manifest）：`assets/role/沈瑶_全身_黑色西装裙.png`、`assets/role/周明_全身_典礼西装.png`。
- **v3 声音新规（首批实拍）**：按归属四问分开——内心独白只写角色此刻知道的心里话 / 念头（第一人称，画外内心声、林晚固定声线 + 内心独白声线原句、嘴唇闭合不对口型、字幕全角圆括号（））；**人物当前状态 / 神态 / 生理反应 / 动作 / 处境的客观描述 → 旁白**（第三人称、独立旁白声线画外念出、字幕全角方头括号【】）；对白逐字照正文、干声无回音。不再把一切非对白叙事都硬改成「我……」的内心独白。
  - seg06 u1/u2：旁白（旧 v2 规划的「林晚第一人称状态描述」改旁白）；u3 沈瑶/林晚现场对白。
  - seg07 u2：旁白；u1/u3 现场对白。
  - seg08 u2：内心独白「但我知道…」；u3：现场对白「谢谢。」+ 旁白「沈瑶没有再说话…」+ 内心独白「我想…」。
  - seg09 全旁白（无内心独白、无对白）。
  - seg10 u1/u3：旁白；u2：内心独白「他怎么这么淡定？我心里满是疑惑。」。
- 旁白声线：`旁白，沉稳清晰的叙述声，音高中等，标准普通话，语速平稳，音量中等。` + `画外旁白，叙述者声音，不是任何角色；画面中人物嘴唇闭合、不对口型：“原文”`；不贴角色声线、不套内心独白声线、无回音。声音 = 人物说话声（对白 / 内心独白）+ 旁白 + 音效，不写 BGM，negative 不压「旁白」「回音／混响」。

## 结果 / 成本

- 入账：frame $0.016 + video $0.1425 = **$0.1585**（5 段合计；含 seg10 u3 首帧返工 $0.001，含 content_policy 后成功重做：seg07 u1 第3次、seg08 u2 第3次、seg10 u3 第2次）。另有前序新定妆 2 张 $0.002（沈瑶黑色西装裙 / 周明典礼西装）。
- 余额：开工前 $23.6625（2026-12-26T09:20:56Z）→ 完成后 $23.504（2026-12-26T09:52:10Z），差 **$0.1585**，与 workorder 合计 $0.1585 **完全一致**。
- 逐段：seg06 $0.0315（frame .003 + video .0285）；seg07 $0.0315；seg08 $0.0315；seg09 $0.0315；seg10 $0.0325（frame .004 + video .0285）。
- 失败 attempts（$0 或已计）：ch13_seg07 u1 clip attempt 1: content_policy_violation；ch13_seg07 u1 clip attempt 2: content_policy_violation；ch13_seg08 u2 clip attempt 1: content_policy_violation；ch13_seg08 u2 clip attempt 2: content_policy_violation；ch13_seg10 u3 frame attempt 1: 首帧 QC 不通过（归因 frame）：画面出现顾深蹲在桌旁的脸和上半身，不是「桌下只拍握杯底的那只手」；与 seg10 u1 坐姿不接、提前泄露表情。旧候选 temp/xl-ch13-rest/rejected/ch13_seg10_u3_frame_v1.jpg。；ch13_seg10 u3 clip attempt 1: content_policy_violation。
- 画面：3/3 逐段 2fps 10 格接触表 + t0..t4 抽帧已看（`data/xl/ch13/seg06..10/review/seg_sheet30.jpg`）；全 1344×756 16:9 首帧 accepted；成片 15.000s / 854×480 / 24fps / h264+AAC 48k。

## 偏差与处置

1. **content_policy 5 次（$0）→ 简化中性版 prompt**：首轮 3（seg07 u1 / seg08 u2 / seg10 u3）→ 简化中性版成功后 seg10 u3 第 2 次成功；seg07 u1 / seg08 u2 第 2 次仍被拒（$0）→ 第 3 次前极简中性版 prompt（只留必要场景 / 人物 / 原文 / 声线与音效标记，删「红唇 / 妆容精致 / 固定镜头」等铺陈）→ 第 3 次成功。同步 canvas 节点 prompt + 存 `_backup_v1/{uid}-prompt-v{1,2}.txt` + prompts.md/gate.md 注记；首帧复用。
2. **seg10 u3 首帧 v1 QC 被拒**：生成画面是顾深蹲在桌旁、露出脸和上半身，不是「桌下只拍握杯底的手」→ 记 frame attempt 1（$0.001 已花）→ framePrompt 改为「只有手和袖口，不出现脸 / 头部 / 全身」+ negative 加人脸 / 全身等 → 新首帧 accepted（手部特写，无脸）；旧候选 `temp/xl-ch13-rest/rejected/ch13_seg10_u3_frame_v1.jpg`。video 使用新首帧。
3. **STT 词级校时**：faster-whisper small 复听 15 条 raw clip，15/15 全有对应人声（含旁白 / 内心独白 / 对白），无缺声、无顺序反转；subtitleTimings 按词级时间戳校正（全局秒）。同音误识不计（星澜→新兰、林晚→凌晚/林婉、沈瑶→沈爻/沈阳、顾深→顾身、铜奖→同奖、邻桌→临桌）。seg09 u2 STT 开头多「你」字、seg10 u3 开头重复「然后」属误识。
4. **audio-qc**：5/5 通过（仅 warn）：final −19.7 / −19.6 / −19.1 / −18.5 / −18.4 LUFS 偏轻；seg06 u2→u3 3.8 LU、seg10 u1→u2 5.4 LU 响度差 warn；真峰值 ≤ −4 dBFS；未二次归一化。
5. 未改正文 / 大纲 / 角色设定；未改模型 / 价格（仍 HappyWan Lite 480P 5s；首帧 nano-banana-3-lite 1K）；未改 seg01–05 旧段与旧工作单。

## 逐段

| 段 | 标题 | 字幕条数 | costUsd | 失败 attempts | 证据 |
|---|---|---|---|---|---|
| ch13_seg06 | 《靠前的桌位》 | 4 | $0.0315 | 0 | data/xl/ch13/seg06/review.md、verify.md |
| ch13_seg07 | 《紧张也没用》 | 4 | $0.0315 | 2 | data/xl/ch13/seg07/review.md、verify.md |
| ch13_seg08 | 《明年再来》 | 5 | $0.0315 | 2 | data/xl/ch13/seg08/review.md、verify.md |
| ch13_seg09 | 《铜奖》 | 3 | $0.0315 | 0 | data/xl/ch13/seg09/review.md、verify.md |
| ch13_seg10 | 《他怎么这么淡定》 | 3 | $0.0325 | 2 | data/xl/ch13/seg10/review.md、verify.md |

- 详细 verify：`data/xl/ch13/seg06/verify.md` … `seg10/verify.md`；台账 `data/xl/ledger.csv`；进度 `data/xl/PROGRESS.md`。
- 过程脚本：`temp/xl-ch13-rest/`；STT 结果 `temp/xl-ch13-rest/stt/stt.json`、对照 `stt-summary.txt`；帧接触表 `frame-contact.jpg`；clip 接触表 `data/xl/ch13/seg06..10/review/seg_sheet30.jpg`；备份 `temp/xl-ch13-rest/backup/`（改技能前）和 `_backup_v1/`（prompt 回炉）。


## 字幕过长换行返工（2026-12-26，$0，只换字幕）

- 用户反馈：字幕过长超出屏幕 → 「可以换行处理，不用重新生成视频，用脚本改下字幕就行」。
- 处理：直接改 5 段 ASS 显示层——7 行长字幕按标点用 ASS \N 硬换行（seg06×2, seg07×1, seg08×1, seg09×2, seg10×1），单行实测 ≤760px（Microsoft YaHei 28；854 屏宽，安全宽 794）；不动 dialogues.text / subtitleTimings.text / 时间码 / 台词，不重生成视频、不花钱。
- 重烧：从既有 data/xl/ch13/segXX/concat.mp4 + 旧成片音轨 `-c:a copy` → 15.000s / 854×480 / 24fps；音轨 MD5 同旧；preview 重出；原 ASS/成片留档 data/xl/ch13/segXX/_backup_subtitle_v1/。
- **seg06 原成片被 PotPlayer 占用**：新版先落 `assets/renders/ch13/ch13_seg06_15s_wrap.mp4`（deliverables.finalPath 已指向），原文件结束占用后可再替换回 ch13_seg06_15s.mp4；其余 4 段原地覆盖。
- 校验：verify-workorder 的 ASS 比对先去掉 ASS 显示层 \N 再比原文（xl-verify-evolve v10）；5/5 再次 verify 通过，0 warn；成本仍 $0.1585（无新增 attempts）。
- 换行脚本：`temp/xl-ch13-rest/wrap-subtitles.py`；量宽方案 `wrap-plan.txt`、`wrap-report.json`。

- 后续（2026-12-26T10:48:26.206Z）：用户关闭 PotPlayer 后，`ch13_seg06_15s_wrap.mp4` 已复制回规范路径 `assets/renders/ch13/ch13_seg06_15s.mp4`（hash 相同，后删除 wrap），deliverables.finalPath 恢复规范名。$0，未再重生成。
