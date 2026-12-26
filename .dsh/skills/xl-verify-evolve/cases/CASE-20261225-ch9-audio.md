# CASE-20261225：ch9 全章被误消音（「不要背景音乐」≠ 静音）

- 触发：用户反馈「我只是说不要环境背景音乐，现在视频都没有声音了」；试听重拼的 seg03 / seg04 后用户确认并授权整章。
- 影响：ch9 35/35 成片无音频流（v6 的 `subtitle-only → -an`）；ch7／ch8 成片有音轨，未受影响；raw 105/105 带 AAC 48k 双声道、非静音（−37.7 ~ −17.7 LUFS；有台词 39 unit 中位 −19.9，无台词 66 unit −26.7）。
- 根因：把「不加 BGM」写成「subtitle-only 一律 `-an` 静音」，丢掉了 HappyWan 原带的台词人声与环境声／拟音。
- 修复（$0，不重新生成）：用原 raw 逐段重拼 35 条；trim／成片 `-c:a aac -b:a 128k -ar 48000 -ac 2`，不传 `-an`；字幕／画面／时长不动；静音版留档 `data/xl/ch9/_backup_silent_v1/`；脚本 `temp/xl-batch/audio-fix-ch9.mjs` + `audio-fix-ch9-metadata.mjs`；证据 `data/xl/ch9/AUDIO_FIX.md`。
- 验证：35× validate + verify PASS；35/35 成片 15.000s / 854×480 / 24fps / h264 + AAC 48k stereo；`check-skills.mjs` PASS；audio-qc 35/35 exit 0（35 条 loudness 偏轻、21 段相邻差 >3 LU，warn 入 checks，未改电平）。
- `xl-stitch` v6→v7：默认保留原带音轨，不另配乐；audio-qc 对 clip 带音轨也跑。
- `xl-verify-evolve` v3→v4：subtitle-only 下 clip 有音轨 ⇒ 成片必须有音轨，缺了 fail；有音轨不再 warn。
- 同步：`_shared/workorder.md`、`AGENTS.md`、`STATUS.md`、`CHANGELOG.md`、35 张 workorder 的 checks；旧版归档 `archive/xl-stitch/v6/`、`archive/xl-verify-evolve/v3/`。
- 教训：以后遇到「不要背景音乐 / 不要配乐」，只能**不另加 BGM**，不能删原带音轨；音频策略的措辞改动必须同时回放实际成品音轨验证（本轮只看了看「已静音」的 ffprobe 结果，没有拿用户原话对齐）。
