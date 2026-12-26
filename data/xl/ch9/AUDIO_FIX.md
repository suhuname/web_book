# 第九章音频修复报告（2026-12-25）

## 触发

- 用户：「我只是说不要环境背景音乐，现在视频都没有声音了」。
- 试听确认：先重拼 `ch9_seg03`（有台词）与 `ch9_seg04`（无台词）→ 用户「当前这段可以」「可以」→ 授权整章修。
- 根因：2026-12-25 上午的 `xl-stitch` v6 把「不加背景音乐」误读成「`subtitle-only` 成片一律 `-an` 静音」，ch9 35/35 成片无音频流。用户只是不要另配 BGM，不是要消掉原带人声／环境声。

## 检查（修复前）

- ch9 成片：35/35 只有 h264 视频流，无音轨（ch7/ch8 成片有音轨，未受影响）。
- ch9 raw：105/105 带 AAC 48k 双声道，**无静音**（−37.7 ~ −17.7 LUFS）。
- 39 个有台词 unit 响度中位 −19.9 LUFS；66 个无台词 unit 中位 −26.7 LUFS（与台词 unit 带人声一致）。
- trim 文件也只有视频流（`-an` 发生在 trim 与成片两步）。

## 处理（$0，不重新生成）

- 备份：静音版 35 条 + 原 workorder → `data/xl/ch9/_backup_silent_v1/`（`workorders/` 子目录）。
- 重拼脚本：`temp/xl-batch/audio-fix-ch9.mjs`（全 35 段）+ `temp/xl-batch/audio-fix-ch9-metadata.mjs`（写 checks）。
- 步骤：原 3 条 raw 各 `-t 5`、`scale=854:480,fps=24`、libx264 crf20 medium、`-c:a aac -b:a 128k -ar 48000 -ac 2` → concat → 用现有 ASS 烧字幕（`-c:a aac -b:a 128k -ar 48000 -ac 2`，无 `-an`）。
- 未改：字幕内容/时间、画面、15.000s 时长、854×480、24fps；未重新调用模型；不另配乐；未做 loudnorm。
- 试听版 `ch9_seg03_15s_audio_test.mp4` / `ch9_seg04_15s_audio_test.mp4` 与正式重拼输出 sha256 相同，已清理。

## 复验

- 35× `validate-workorder.mjs` PASS + 35× `verify-workorder.mjs` PASS（v4：clip 有音轨 ⇒ 成片必须有 AAC，缺了 fail）。
- 35/35 成片：15.000s / 854×480 / 24fps / h264 + AAC 48k stereo，音频时长 15.000s。
- `check-skills.mjs` PASS（46 个技能；版本对账）。
- `audio-qc.mjs` 35/35 exit 0，写 `workorder.checks[] gate="xl-stitch-audio"` status=`warn`：
  - 成片 integrated −27.9 ~ −18.9 LUFS，35 条均低于建议 −18 ~ −14（原带模型音轨本来就偏轻）；
  - 21 段存在相邻 clip 响度差 >3 LU；
  - 真峰值：clip 最高 −1.4 dBFS、成片最高 −1.9 dBFS，安全。
  - 未做归一化/混音（保留用户试听确认的原带电平）。
- 成本：$0；`workorder.costUsd` 合计仍 $1.115，attempts 未变。
- 规则：`xl-stitch` v7、`xl-verify-evolve` v4、`_shared/workorder.md`、`AGENTS.md`、`STATUS.md`、`CHANGELOG.md` 已纠偏「subtitle-only ≠ 静音」；旧版归档 `xl-verify-evolve/archive/xl-stitch/v6/`、`archive/xl-verify-evolve/v3/`。
- 逐段数字见 `data/workorders/ch9_segNN.json` 的 `xl-stitch-audio` check 与 `temp/xl-audio-fix-qc.json`。
