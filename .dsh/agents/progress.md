> 2026-12-26 token 优化：本条从 `AGENTS.md` 原样拆出（未删改）；常驻入口见 [`AGENTS.md`](../../AGENTS.md)。

## 当前进度（2026-12-25）

- **批量 ch7 06–18 + ch8 01–25 已完成（38 段）**：全 PASS、全部 verified；总花费 $1.197（首帧+视频，不含新定妆 $0.002）；余额 28.753 → 27.554。第八章按 `ch_8.json` 新拆 25 段（data/xl/ch8）。
- **第九章《风波骤起》ch9 01–35 已完成（35 段 / 105 units）**：全 PASS、全部 verified；workorder 合计 $1.115 + 程昱商务定妆 $0.001 = $1.116；余额 27.554 → 26.437（3 位显示取整差 $0.001）。全部成片 15.000s / 854×480 / 24fps / h264 + AAC 48k 立体声（2026-12-25 重拼：保留 HappyWan 原带人声／环境声，不另配乐；此前静音版留档 `data/xl/ch9/_backup_silent_v1/`；$0 重拼，`xl-stitch` v7）；4 条轻 warn（seg19 u2、seg34 u3、seg35 u1/u2）。返工：seg09 u2 手部特写 3 次 content_policy → 重设面部近景；seg23 u3 顾深服装不符 → 补 `gu_office` ref 双人近景重做。主画布 `proj-722ea1b9` 新增 09-01…09-35；证据 `data/xl/ch9/BATCH_REPORT.md`、`data/xl/ledger.csv`、`data/xl/PROGRESS.md`。新定妆 `assets/role/程昱_全身_商务.png`（商务）。

- 正文 1–39 章已写；旧分镜 1–7 章已完成并校验通过（`data/storyboard_ch*.md`）。
- ch7 片段 01 已有 H3 768P 15 秒试片：`assets/renders/ch7/ch7_seg01_15s.mp4`（旧路线，约 $1.20）。
- **ch7 片段 02 试点 PASS（2026-12-25）**：HappyWan Lite 480P 3×5s；成片 `assets/renders/ch7/ch7_seg02_15s.mp4`（15.000s / 854×480 / 24fps，ASS 字幕已烧）；实际花费 **$0.042**（首帧 4 张 $0.004 + 视频 4 条 $0.038，含 u2 同档重试 1 次；余额差核对一致）；工作单 `data/workorders/ch7_seg02.json`，验证 `data/xl/ch7/seg02/verify.md`。
- 试点暴露的 2 个低风险修订已落 v2（xl-video-gate / xl-unit-plan / xl-stitch）；见 `_evolution/CHANGELOG.md`。
- **ch7 片段 03 PASS**：$0.0325；成片 `assets/renders/ch7/ch7_seg03_15s.mp4`；`data/workorders/ch7_seg03.json`；主画布 node-333295db。
- **ch7 片段 04 PASS**：$0.0315；快速流水线 **7 分 06 秒**；成片 `assets/renders/ch7/ch7_seg04_15s.mp4`；`data/workorders/ch7_seg04.json`；主画布 node-17c2b930；u3 拍桌不明显（warn）。
- **ch7 片段 05 PASS**：$0.0315；成片 `assets/renders/ch7/ch7_seg05_15s.mp4`；`data/workorders/ch7_seg05.json`；主画布 node-6b44e0a8；u2 后靠幅度不大（warn）；05 起首次把 voice-cast 固定声线短语逐字写进 u2 prompt（软约束，subtitle-only）。
- **声线（2026-12-25 用户决定）**：不换视频模型、不重做旧片；05 起每段台词 prompt 在引号台词前**逐字复用** `data/xl/voice-cast.md` 里该角色的固定声线短语（林晚/苏漫/顾深/沈瑶/周明；ch9 起加程昱），减少 HappyWan Lite 原生音色漂移。这是提示词软约束；若仍漂得厉害，再考虑后期 TTS 统一配音。
- **ch9 v4 独白返工（2026-12-26 凌晨，`xl-narration-to-inner`，$0）**：用户点名 14 条独白音色偏离（sim_ref 0.365 vs 其余 0.596）→ Qwen3-TTS 6–14 候选 + CAM++（campplus）说话人相似度择优重录（0.365→0.665）；全章 86 条独白字幕（76 配音 + 10 未配音）加全角括号 `（…）`，对白/消息不加；35/35 从 concat.mp4 + 净底床重混重烧；备份 `_backup_v3/`；证据 `data/xl/ch9/BATCH_REPORT.md` §独白重录 14 条。
- **ch9 旁白→林晚内心独白 v2（2026-12-25 晚，`xl-narration-to-inner`，$0）**：全章 86 个「字幕」旁白 unit / 94 行 → 林晚第一人称内心独白；34 段重出 v2 成片（seg18 无旁白未动），76 条 Qwen3-TTS 克隆林晚音色后期补录（画外音），10 条（原音轨人声占满无空档）只改文本保留字幕不配音；原音轨 0 dB 保留、画面沿用 v1；成片仍 15.000s/854×480/24fps/h264+AAC，−17.8 LUFS、TP ≤ −1.5 dBTP；35/35 validate+verify PASS；v1 留档 `data/xl/ch9/segNN/_backup_v1/`，证据 `data/xl/ch9/BATCH_REPORT.md` §旁白改人物独白、各段 `voice.md`，脚本 `temp/ch9-batch-inner/`。
- 下一步：ch6 13–19（7 段 ≈ $0.2205 含首帧）仍未授权、未做；ch7 02–18、ch8 01–25、ch9 01–35 已成片并 verified（`data/xl/PROGRESS.md`、`data/xl/ledger.csv`）。
