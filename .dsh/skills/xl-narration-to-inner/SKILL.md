---
name: xl-narration-to-inner
description: 把第三人称旁白改成角色第一人称内心独白并补录。
version: 4
---

# xl-narration-to-inner

> 只做：把已出片段中、主视角角色（默认林晚）此刻已经知道的第三人称「字幕」旁白，改成第一人称内心独白并本地 Qwen3-TTS 后期补录（$0，不重生成画面）。

## 接口卡
- **读**：workorder（`subtitleTimings[].speaker=="字幕"` 的旁白、`prompt`、`negativePrompt`）；`data/xl/ch{N}/seg{SS}/concat.mp4`（无字幕基片）；`assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass/.mp4`；参考音 `assets/renders/ch8/by_segment/12月25日 (1).mp3`。
- **写**：workorder（`dialogues[] kind:"inner"`、`subtitle`、`subtitleTimings`、`prompt`、`negativePrompt`、`rework`、`voicePatch`、`checks[]`、`deliverables`、`updatedAt`）；`voice.md`、beats/prompts/verify 的 v2 注；`assets/renders/ch{N}/seg{SS}/voice/u{K}_linwan_inner.wav`；重烧 `_15s.ass/.mp4/_preview*.png`；v1 备份 `.../seg{SS}/_backup_v1/`。
- **不做**：不重跑视频/首帧、不改正文/`raw/`、不碰别的段；不是新段默认流程，也不是 native-* 路线。

## 步骤
1. **备份**：beats/prompts/compose/gate/review/verify + `_15s.ass/.mp4` + workorder → `_backup_v1/`（成片 `...v1.mp4`、工单 `...workorder.v1.json`）；记 v1 hash。
2. **判边界再改写**：先过归属四问（`_shared/workorder.md`「旁白 vs 内心独白」）：**只改该角色此刻已经知道的心里话 / 念头**；未发生 / 预知 / 剧透 / 角色不知道或不在场 / 别人的内心 / **人物当前状态描述** → **保留旁白，不改 kind，不加括号**（拿不准写存疑、问用户）。可通过的每条旁白改林晚第一人称「我……」独白（24–26 字内、保留原意）；`dialogues` 填 `{speaker:"林晚",text,kind:"inner"}`；`subtitle` 全角括号 `（…）`；`subtitleTimings` speaker `林晚·内心独白`；`prompt` 末追加固定声线+「画外内心独白，嘴唇闭合、不对口型」+引号原文；`negativePrompt` 压背景音乐/配乐/BGM 与说话口型；beats/prompts 加 v2 注。
3. **合成**：本地 Qwen3-TTS WebUI（`http://127.0.0.1:7862/_tts`，参考音 `12月25日 (1).mp3`、`ref_text` 必须准 → 否则不吐 EOS）逐句合成 → `temp/ch{N}-seg{SS}-inner/voice/raw/`（参数见 SOP）。
4. **修剪/对齐**：去首尾静音、响度拉齐 → `assets/renders/ch{N}/seg{SS}/voice/u{K}_linwan_inner.wav`；按各自 5s unit 放置；字幕起止=实际出声窗口（参数见 SOP）。
5. **重烧**：`concat.mp4` + 新 ASS 重编码；原 v1 音轨 −4dB 留底，干声混入；得 15.000s / 360 帧 AAC 192k/48k（混音命令见 SOP）。
6. **验收**：ffprobe、`ebur128`（−18~−14 LUFS、TP ≤−1 dB）、ASR 回读、抽帧；写 `voice.md` / `rework` / `voicePatch` / `checks[]` / verify 注；跑 `validate-workorder.mjs` + `verify-workorder.mjs`；覆盖原交付路径、留 `_backup_v1/`。$0。

## 硬规则
- 只改用户点名的旧段；旧 ch7–ch9 默认不回改。
- 独白必须第一人称，不是改称呼的旁白；不造对白、不补无声音。**归属（v3）**：未发生 / 预知 / 别人内心 / 角色不知道 / 人物当前状态描述的旁白保留旁白，不许硬转；用户点名是授权改写，不是豁免。
- 画面沿用 v1，未重跑 HappyWan；口型仍是 v1 画面，不声称已重做闭唇。
- `audioPolicy` 保留 `subtitle-only`，不设 `generateAudio`；后期补录记 `voicePatch`。
- 字幕按实际出声起点，不套旧节拍；ASS 时间用两位厘秒；先备份、只改本段、刷新 `updatedAt`。
- 二次返工（v3）：音色偏离的独白用 CAM++ 对 6–14 条 Qwen3-TTS 候选择优重录；独白字幕（含未配音「字幕」行）加（），对白/消息不加；不给旧单补 `subtitleConvention`；重混底床用 `bed_clean.wav`；见§9。

细则（字段、命令、混音参数、实例）见 `references/narration-to-inner-sop.md`。
