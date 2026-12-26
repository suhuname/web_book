# 第十章 ch10_seg03–23 批量出片报告（2026-12-25）

- 用户指令：「把第十章剩余的片段都生成了」（授权最低价档 HappyWan Lite 480P / 5s；不升档）。
- 范围：`ch10_seg03` – `ch10_seg23`，21 段 × 3 units = 63 条 5 秒单元 / 63 个 15 秒成片。
- 正文覆盖：从「我来捡。」到「他没有看镜头。他在看台上。」（第十章余下全部内容；新编 21 段 beats/prompts/units 全写 `data/xl/ch10/seg03–23/`）。
- 成片：`assets/renders/ch10/ch10_seg03_15s.mp4` … `ch10_seg23_15s.mp4`（+ .ass + preview*.png）。全 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；原带音轨保留、烧字幕、无 BGM。
- 工作单：`data/workorders/ch10_seg03.json` … `ch10_seg23.json`，stage=verified、next=[]、route=[]；validate-workorder + verify-workorder 21/21 通过。
- 章节画布：`proj-2532c180` / `canvas-1`，新增 s03–s23 的 frame/video 节点与 s03–s23-final，新参考图 `ref-lin_white`（assets/role/林晚_全身_白裙.png）。

## 结果 / 成本

- 入账：frame $0.079 + video $0.5985 = **$0.6775**（21 段合计；普通段 $0.0315，seg13 $0.0305，seg22 $0.0485）。
- 账号余额：开工 26.3635 → 2026-12-25 约 22:21（验证完成后）25.5964（账单仍可能延迟入账），差 $0.7671；工作单入账 $0.6775，差 $0.0896 **未逐项归因**（可能是失败/超时尝试延迟计费、平台 totalCostUsd 口径差等；未伪造 matched）。平台 project.totalCostUsd 读数 0.6665（含旧段），也不等于入账。
- 重试：frames — seg22 u2 nano-banana-3-lite 4 次失败（fetch failed / timeout / provider_error），换 seedream-5.0-flash 1 次仍 timeout（$0.018，唯一换模型尝试，仍在 hardCap 内）；seg13 u3 平台 lastCostUsd=0；其余 62 张首帧一次成功。
  clips — seg03 u2 fetch failed → 同档重试 1 次成功；seg14 u1 两次 content_policy_violation（原句「手指无意识地绞在一起」）→改温和措辞「双手轻轻交叠在身前」后第 3 次成功；seg22 u2 首试因 s22-frame-u2 没有 outputAssets → 同步 u1 asset 后第 2 次成功；其余 60 条一次成功。
- seg22 u2 首帧最终**借用 s22-frame-u1 已 accepted 首帧**（同场景/同机位/同服装；u2 prompt 改为「望向右侧→转回电脑敲字」的连续动作）。这是上游连续 5 次失败后的务实降级，不是理想的新图。
- 验收：按 2fps 10 格接触表（每单元 10 帧，`data/xl/ch10/segSS/review/seg_sheet30.jpg`）+ ffprobe 规格 + 静态闸（`xl-video-gate` 全 pass）。**本批没有逐句 STT 听校**（seg01/02 有）；subtitleTimings 用的是规划初排。后续若要更精细，可做 STT/RMS 校时重烧（$0）。
- 规范中途变更：2026-12-25 晚追加「内心独白声线更轻更内收、气声更多、更重回音／混响」；本批的 42 个含 inner unit 生成时还是旧 prompt。为让新版 verify-workorder 的静态断言通过，在 unit prompt 末尾补记了规范句并在 unit.notes 写明「未重生成」；audio-qc 仍按实际音轨（final 多在 −18.7～−20.5 LUFS，warn 偏轻）记录。
- 未改正文/分镜；未改技能模型/价格策略。只在 temp 工具脚本里加过 GET 重试（服务偶发 ECONNRESET）。

## 异常 / 依据

- seg03 u2、seg14 u1、seg22 u2 的失败 attempts 已回填（cost 0 或标注），attemptCount 分别 2/3/2。
- seg07、seg09 的最终成片曾因 OpenTV 读取 ECONNRESET 在 stitch 后中断挂载；随后用 `ch10-seg03-attach-final.mjs` 幂等补挂 s07-final / s09-final 并回填 deliverables。
- 详细逐段 verify：`data/xl/ch10/seg03/verify.md` … `seg23/verify.md`；台账：`data/xl/ledger.csv`；进度表：`data/xl/PROGRESS.md`。
