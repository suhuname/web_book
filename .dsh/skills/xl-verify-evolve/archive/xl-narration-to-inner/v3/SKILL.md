---
name: xl-narration-to-inner
description: 把第三人称旁白改成角色第一人称内心独白并补录。
version: 3
---

# xl-narration-to-inner

> 只做：把已出片段的第三人称「字幕」旁白改成主视角角色（默认林晚）第一人称内心独白，本地 Qwen3-TTS 0.6B 克隆音色后期补录（$0，不重生成画面）。

## 接口卡
- **读**：`data/workorders/ch{N}_seg{SS}.json`（`units[].subtitleTimings` 中 `speaker:"字幕"` 的旁白、`prompt`、`negativePrompt`）；`data/xl/ch{N}/seg{SS}/concat.mp4`（无字幕基片）、`assets/renders/ch{N}/ch{N}_seg{SS}_15s.ass/.mp4`、参考音 `assets/renders/ch8/by_segment/12月25日 (1).mp3`。
- **写**：同段 workorder（`units[].dialogues[] kind:"inner"`、`subtitle`、`subtitleTimings`、`prompt`、`negativePrompt`、`rework`、`voicePatch`、`checks[]`、`deliverables`、`updatedAt`）；`data/xl/ch{N}/seg{SS}/voice.md` 与 beats/prompts/verify 的 v2 注；`assets/renders/ch{N}/seg{SS}/voice/u{K}_linwan_inner.wav`；覆盖 `_15s.ass/.mp4/_preview*.png`。v1 备份进 `.../seg{SS}/_backup_v1/`。
- **不做**：不重跑视频/首帧、不改正文/`raw/`、不碰别的段；不是新段默认流程，也不是 `xl-dialogue-voice` 的 native-* 路线。

## 步骤
1. **备份**：beats/prompts/compose/gate/review/verify + `_15s.ass/.mp4` + workorder → `data/xl/ch{N}/seg{SS}/_backup_v1/`（成片 `...v1.mp4`、工单 `...workorder.v1.json`）；记 v1 hash。
2. **改写**：每条旁白改成林晚第一人称「我……」独白，24–26 字内、保留原意；`dialogues` 填 `{speaker:"林晚",text,kind:"inner"}`；`subtitle` 同步为全角括号 `（…）`（`subtitleTimings[].text` 同带括号；`dialogues[].text` 与 prompt 原文不带）；`subtitleTimings` 改 `speaker:"林晚·内心独白"`；`prompt` 末追加固定声线+「画外内心独白，嘴唇闭合、不对口型」+引号原文；`negativePrompt` 压背景音乐/配乐/BGM 与说话口型；beats/prompts 加 v2 注。细则看 references。
3. **合成**：本地 Qwen3-TTS WebUI `http://127.0.0.1:7862` 的 `/_tts`，参考音 `12月25日 (1).mp3`、`ref_text:"没有，就是……不太擅长这种集体活动。"`；每句十几秒，输出存 `temp/ch{N}-seg{SS}-inner/voice/raw/`。参考文本必须准，否则不吐 EOS、很慢或乱说。
4. **修剪/对齐**：raw 去首尾静音（−45 dBFS、±25ms、10ms 淡入出）→ `assets/renders/ch{N}/seg{SS}/voice/u{K}_linwan_inner.wav`；逐条响度拉齐，按各自 5s unit 内放置；字幕起止=实际出声窗口。
5. **重烧**：用 `data/xl/ch{N}/seg{SS}/concat.mp4` + 新 ASS 重编码；原 v1 音轨 −4dB 留底，3 条干声 highpass 70Hz/逐条 volume/adelay → `amix normalize=0` → `alimiter 0.84` → `atrim 15` → AAC 192k/48k stereo；得 15.000s / 360 帧。
6. **验收**：ffprobe；`ebur128` integrated −18~−14 LUFS、TP ≤−1 dB；faster-whisper small 回读三句（同音字归一）；抽帧看新字幕；写 `voice.md`、`rework`、`voicePatch`、`checks[]`（`xl-dialogue-voice-post`、`xl-stitch`）与 verify v2 注；跑 `validate-workorder.mjs` + `verify-workorder.mjs`；覆盖原交付路径，留 `_backup_v1/`。$0。

## 硬规则
- 只改用户点名的旧段；旧 ch7–ch9 默认不回改。
- 独白必须第一人称，不是改称呼的旁白；不造对白、不补无声音。
- 画面沿用 v1，未重跑 HappyWan；口型仍是 v1 画面，不声称已重做闭唇。
- `audioPolicy` 保留 `subtitle-only`，不设 `generateAudio`；后期补录记 `voicePatch`。
- 字幕按实际出声起点，不套旧节拍；ASS 时间用两位厘秒；先备份、只改本段、刷新 `updatedAt`。
- 二次返工（v3）：音色偏离的独白用 CAM++ 对 6–14 条 Qwen3-TTS 候选择优重录；独白字幕（含未配音「字幕」行）加（），对白/消息不加；不给旧单补 `subtitleConvention`；重混底床用 `bed_clean.wav`；见§9。

细则（字段、命令、混音参数、实例）见 `references/narration-to-inner-sop.md`。
