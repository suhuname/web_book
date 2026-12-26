---
name: xl-stitch
description: 3条5秒拼成15秒，烧字幕核时长。
version: 11
---

# xl-stitch

> 只做：3 条已 pass 的 5 秒 clip → 裁到 5.000 → 拼 15.000 秒 → 烧 ASS 字幕 → 出成片。

## 接口卡
- **读**：`workorder.units[].subtitle`、`clips[]`（必须全 pass）、`params.aspectRatio`、`bridges[]`（有则必须全 `status="pass"`）
- **写**：`.ass`、`assets/renders/ch{N}/ch{N}_seg{SS}_15s.mp4`、`..._preview.png`；`workorder.deliverables{finalPath,subtitlePath,previewPath}`；`stage="stitched"`；`next=["xl-production-log","xl-verify-evolve"]`
- **不做**：不生成视频、不改字幕内容（只排版/时间）、不重新验收内容。

## 步骤
1. 前置：3 条 clip 全部 `pass`；缺一条回 `xl-clip-review`。有 `bridges[]` 时须全部 `status="pass"`，否则回 `xl-clip-bridge`（不偷偷加叠化）。
2. 每条裁到 **5.000 秒**（`-t 5`；原片通常 5.04s），按 u1→u2→u3 concat → 15.000s；统一分辨率 854×480（或当前画幅）与帧率。**默认保留每条 clip 原带音轨**（HappyWan 自带的台词人声、环境声／拟音）：有音轨就加 `-c:a aac -b:a 128k -ar 48000 -ac 2 -t 5`，**不要 `-an`**；无音轨才留空，不硬造。**不另配乐**。
3. 字幕：`assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass`，`PlayResX/Y` 跟成片走；480p 字号 28，白字黑描边，居中下方，安全区 30px；ASS 时间**必须两位厘秒**（`0:00:00.50`）；每 unit 按 `units[].subtitle` / `subtitleTimings` 排字幕（无字幕才不放字）。**字幕入点跟实际出声帧走（对白对开口、内心独白对画外音起点、手机消息对发送者画外音起点；抽帧 / 听校确认，不照 3 秒节拍起点硬套）**。**v2（2026-12-26）：`kind:"inner"` 字幕行原样带全角括号 `（…）`（`subtitle` / `subtitleTimings[].text` 已带，不剥掉）；对白、`kind:"message"` 手机消息字幕不加括号。**
4. ffmpeg 烧录：`-vf "ass=..."`，`-c:v libx264 -pix_fmt yuv420p -crf 20 -preset medium -r 24 -t 15`，同时 `-c:a aac -b:a 128k -ar 48000 -ac 2` 带上音轨。
5. ffprobe 核 duration=15.000 / width×height / fps / 音轨：clip 有音轨时成片必须有 AAC，否则算丢音轨重拼；原本无音轨才允许无音轨。抽字幕帧 → `_preview.png`。
5b. clip 带音轨或 `audioPolicy` 非 `subtitle-only` 时跑 `node .dsh/skills/xl-stitch/scripts/audio-qc.mjs <workorder>`：真峰值 > −1 dBFS 或没音轨 = fail（不写 stitched）；成片 integrated 不在 −18 ~ −14 LUFS、相邻 clip 响度差 > 3 LU = warn。结论写 `checks[]`（gate=`xl-stitch-audio`，warn 用 `status:"warn"`）。
6. `checks[]` 写 `gate="xl-stitch"` pass；`stage="stitched"`、`next=["xl-production-log","xl-verify-evolve"]`。
6b. **成片挂回同章章节画布**（`data/xl/ch{N}/canvas.json`）：加成片节点 `s{SS}-final`（只挂该成片 outputAsset，不再生成、不花钱）；不另建画布；`proj-722ea1b9` 旧主画布已删。

## 硬规则
- 只换字幕走 recipe `resubtitle-only.md`，不重新生成。
- 成片必须 15.000s（误差 ≤0.05s）；字幕完整可读不压脸；旧版先留档。
- **不加背景音乐**（2026-12-25 用户决定，同日纠偏）：不另配乐、不叠 BGM；**不要 `-an` 丢掉 HappyWan 原带音轨**——有人声、环境声／拟音，要保留。`subtitle-only` 只是不额外做 `native-*` 声音设计，不等于静音。对白 + 角色内心独白 + 手机消息都烧字幕：独白用（）包住，对白/消息不加。
- 一章一画布：所有段的成片节点 `s{SS}-final` 都在同一章节画布，段间不互相覆盖。
- 详细命令见 `references/stitch-sop.md`。
- `route` 非空时完成后跑 `node .dsh/skills/xl-skill-compose/scripts/route-step.mjs <workorder> --done xl-stitch --next xl-production-log,xl-verify-evolve`（阻塞加 `--stop "<原因>"`），不直接覆盖 `next`；`route` 为空才用默认 next。

压缩前全文见 `references/full-original.md`（细节以此为准）。
