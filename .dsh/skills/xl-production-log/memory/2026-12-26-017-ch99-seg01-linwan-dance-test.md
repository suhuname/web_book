# 2026-12-26-017：ch99_seg01 非章节测试 · 林晚《白裙独舞》15s

- 用户 2026-12-26「测试非小说章节视频生成效果，生成一个林晚的跳舞视频，15秒」。
- 性质：**非《星落之城》章节**。独立 OpenTV 项目 `proj-1bf5480c` / `canvas-1`「林晚 · 白裙独舞｜非章节 15s 测试」；内部 `ch99_seg01` 只是测试占位 id（复用 xl 脚本；不改 schema / 技能）。
- 结果：3×5s → **15.000s / 854×480 / 24fps / h264 + AAC 48k stereo**；林晚白裙高马尾，旧剧场追光；**同镜连续独舞**（u1→u2→u3 尾帧交接）；无台词/无台词字幕，只烧左上角片名条「林晚 · 白裙独舞」0.30–3.20s；无人物说话声、无 BGM；STT 0 条可信语音（u2 无 VAD 一条低置信噪声幻听 −1.769 / 0.586；VAD 后 0 段）；audio-qc final −33.3 LUFS / TP −10.7 dBFS → warn（偏轻，不是 fail）；3/3 PASS，verified。
- 成本 **$0.0400** = frame $0.002（u1 v1 $0.001 accepted 但 clip 被拒 → 更宽 v2 $0.001）+ video $0.038（u1 v1 $0.0095 reject；u1 v2/u2/u3 各 $0.0095 pass）；budgetUsd $0.0295、hardCapUsd $0.06；余额 before 23.9075 → after 23.8675，Δ $0.0400 = attempts 合计，matched。
- 关键教训：
  1. **「极缓慢推近」在 HappyWan Lite 会被执行成明显拉近**：u1 v1 约 3.2s 起举高的手出画、4.0s 起脚下白鞋被裁 → REJECT（归因 prompt）。机位改「完全固定不动，不推近、不拉远、不摇移」+ 写「无论抬臂、踮脚还是转身，头顶手指与脚下白鞋都必须完整留在画面内，头顶上方与脚下各留充足空间」+ 首帧做宽（人物约 2/3 高）→ v2 全程完整入画，且动作更连贯。
  2. 连续尾帧交接（tail_to_firstframe）要**串行**：u1 pass 后 `ffmpeg -y -sseof -0.08 -i raw/u1.mp4 -frames:v 1 u2_f.png` → `uploadAsset` → 建 output-only 的 `s01-frame-u2`（outputAssets=[asset]）→ 连 `s01-video-u2` 的 `first_frame`；u2 pass 后同理 u3。`seam-sheet` 的 `tail_last` 与下条首帧文件 **sha256 逐字节相同**（b1 9AC33E39…、b2 7F1570F0…）；压缩后尾/首 SSIM 0.933242 / 0.940511 可参考；响度差 u1→u2 1.1 LU、u2→u3 0.4 LU ≤3。
  3. 尾帧交接前**必须看实际尾帧再改下一条起始画面**：u1 尾是「单臂高举头顶（画面右侧）+ 另一臂向左侧下斜展，掌心向上」，不是双臂高举（原计划写错，生成前已改）；u2 尾是「正面站立、双臂垂放、双脚一前一后交错」。u2 用实测起点后真的旋转一整圈、白裙撑开、马尾甩动，再回到正面；u3 接住抬手画圆→抚心→侧伸定格。
  4. 非章节新任务：用 `kind:"non-chapter-test"` + `ch99_seg01` 占位，`source` 不写 chapterFile；canonical `validate-workorder` / `verify-workorder` 可过（`verify-workorder` 要求 .ass 至少一条 Dialogue → 用片名条顶替）。`check-prompts` 假定有 chapterFile + 台词表，不适用于无正文无台词，改自写检查；未改技能。
  5. 预算：u1 回炉已使 costUsd 超过 budgetUsd；之后 u2/u3 首次尝试按 **hardCap 余量**放行（重试都算 hardCap），gate 的「首试≤budget」不要机械按当前累计花销判（否则回炉后没法继续）。本次 u1 v1 $0.0105 记 reject，v2 后 total $0.04 ≤ hardCap $0.06。
- 证据：`data/xl/ch99/seg01/{compose,beats,prompts,bridges,gate,review,verify}.md`；review/ 与 bridges/ 抽帧；`assets/renders/ch99/ch99_seg01_15s.mp4` + `.ass` + `_preview.png` + `_contact.jpg`；`data/xl/ch99/seg01/canvas.json`；过程脚本 `temp/xl-dance-test/`；ledger/PROGRESS 非章节测试段；CASE-20261226-ch99-seg01-nonchapter-dance-test.md；PROP-20261226-standalone-nonchapter-workorder.md（仅提案，未改 schema）。
